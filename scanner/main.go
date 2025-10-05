package main

import (
	"bytes"
	"context"
	"encoding/json"
	"encoding/xml"
	"flag"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"os/signal"
	"strings"
	"sync"
	"syscall"
	"time"

	"github.com/gorilla/websocket"
	"github.com/pelletier/go-toml/v2"
)

/*
NMAP OUTPUTS TO XML VIA -oX BY DEFAULT MAKING EASY TO PARSE

	STRUCT TO AID IN THE CONVERSION TO JSON
*/
type NmapRun struct {
	XMLName xml.Name `xml:"nmaprun"`
	Hosts   []Host   `xml:"host"`
}

type Host struct {
	Status    HostStatus `xml:"status"`
	Addresses []Address  `xml:"address"`
	Hostnames []Hostname `xml:"hostnames>hostname"`
	Ports     []PortInfo `xml:"ports>port"`
	OS        OS         `xml:"os"`
}

type HostStatus struct {
	State string `xml:"state,attr"`
}

type Address struct {
	Addr string `xml:"addr,attr"`
	Type string `xml:"addrtype,attr"`
}

type Hostname struct {
	Name string `xml:"name,attr"`
	Type string `xml:"type,attr"`
}

type PortInfo struct {
	PortID  string  `xml:"portid,attr"`
	Proto   string  `xml:"protocol,attr"`
	State   State   `xml:"state"`
	Service Service `xml:"service"`
}

type State struct {
	State string `xml:"state,attr"`
}

type Service struct {
	Name string   `xml:"name,attr"`
	CPE  []string `xml:"cpe"`
}

type OS struct {
	Matches []OSMatch `xml:"osmatch"`
}

type OSMatch struct {
	Name     string   `xml:"name,attr"`
	Accuracy string   `xml:"accuracy,attr"`
	CPE      []string `xml:"cpe"`
}

type AuthResponse struct {
	Success bool   `json:"success"`
	Token   string `json:"token,omitempty"`
	Error   string `json:"error,omitempty"`
}

// CVE Data Structures
type CVE struct {
	ID            string   `json:"id"`
	Description   string   `json:"description"`
	BaseScore     float64  `json:"base_score"`
	BaseSeverity  string   `json:"base_severity"`
	VectorString  string   `json:"vector_string"`
	CPEMatches    []string `json:"cpe_matches"`
	PublishedDate string   `json:"published_date"`
	ModifiedDate  string   `json:"modified_date"`
}

type CVEAPIResponse struct {
	Vulnerabilities []Vulnerability `json:"vulnerabilities"`
	TotalResults    int             `json:"totalResults"`
}

type Vulnerability struct {
	CVE struct {
		ID           string `json:"id"`
		Descriptions []struct {
			Lang  string `json:"lang"`
			Value string `json:"value"`
		} `json:"descriptions"`
		Published    string `json:"published"`
		LastModified string `json:"lastModified"`
	} `json:"cve"`
	Metrics struct {
		CvssMetricV31 []struct {
			CvssData struct {
				BaseScore    float64 `json:"baseScore"`
				BaseSeverity string  `json:"baseSeverity"`
				VectorString string  `json:"vectorString"`
			} `json:"cvssData"`
		} `json:"cvssMetricV31"`
		CvssMetricV2 []struct {
			CvssData struct {
				BaseScore    float64 `json:"baseScore"`
				VectorString string  `json:"vectorString"`
			} `json:"cvssData"`
		} `json:"cvssMetricV2"`
	} `json:"metrics"`
	Configurations []struct {
		Nodes []struct {
			CpeMatch []struct {
				Criteria   string `json:"criteria"`
				Vulnerable bool   `json:"vulnerable"`
			} `json:"cpeMatch"`
		} `json:"nodes"`
	} `json:"configurations"`
}

// EXPECTED JSON OUTPUT
type APIHost struct {
	Hostname string `json:"hostname"`
	IPv4     string `json:"ipv4"`
	IPv6     string `json:"ipv6,omitempty"`
	MAC      string `json:"mac,omitempty"`
	OS       string `json:"os,omitempty"`
	Vendor   string `json:"vendor,omitempty"`
	CVEs     []CVE  `json:"cves,omitempty"` // Associated CVEs
}

type APIScan struct {
	Hosts      []APIHost              `json:"hosts"`
	ScanName   string                 `json:"scan_name,omitempty"`
	Source     string                 `json:"source,omitempty"`
	Metadata   map[string]interface{} `json:"metadata,omitempty"`
}

// Job-related structs for headless mode
type ScanJob struct {
	ID       int64  `json:"id"`
	IPRange  string `json:"ip_range"`
	ScanType string `json:"scan_type"`
	Status   string `json:"status"`
}

// WebSocket message types (matching backend)
type MessageType string

const (
	MessageTypeJobAssigned  MessageType = "job_assigned"
	MessageTypeStatusUpdate MessageType = "status_update"
	MessageTypeHeartbeat    MessageType = "heartbeat"
	MessageTypeShutdown     MessageType = "shutdown"
)

// WebSocket message structure
type WebSocketMessage struct {
	Type    MessageType     `json:"type"`
	AgentID int64           `json:"agent_id,omitempty"`
	Data    json.RawMessage `json:"data,omitempty"`
}

// WebSocket client for real-time communication
type WebSocketClient struct {
	conn         *websocket.Conn
	config       Config
	jobChan      chan ScanJob
	shutdown     chan bool
	mu           sync.Mutex
	connected    bool
	reconnectCh  chan bool
}

func NewWebSocketClient(config Config) *WebSocketClient {
	return &WebSocketClient{
		config:      config,
		jobChan:     make(chan ScanJob, 10),
		shutdown:    make(chan bool),
		reconnectCh: make(chan bool, 1),
	}
}

// Connect to WebSocket server
func (ws *WebSocketClient) Connect() error {
	ws.mu.Lock()
	defer ws.mu.Unlock()

	// Parse hostname to get WebSocket URL
	wsURL := strings.Replace(ws.config.Hostname, "http://", "ws://", 1)
	wsURL = strings.Replace(wsURL, "https://", "wss://", 1)
	wsURL += "/ws/agent?agent_name=" + url.QueryEscape(ws.config.APINickname)

	dialer := websocket.Dialer{
		HandshakeTimeout: 10 * time.Second,
	}

	// Set WebSocket headers
	headers := http.Header{}
	headers.Set("Origin", ws.config.Hostname)

	conn, _, err := dialer.Dial(wsURL, headers)
	if err != nil {
		return fmt.Errorf("failed to connect to WebSocket: %v", err)
	}

	ws.conn = conn
	ws.connected = true
	log.Printf("Connected to WebSocket at %s", wsURL)

	// Start read and write pumps
	go ws.readPump()
	go ws.writePump()

	return nil
}

// Disconnect from WebSocket server
func (ws *WebSocketClient) Disconnect() {
	ws.mu.Lock()
	defer ws.mu.Unlock()

	if ws.conn != nil && ws.connected {
		// Send shutdown message
		shutdownMsg := WebSocketMessage{
			Type: MessageTypeShutdown,
		}
		msgBytes, _ := json.Marshal(shutdownMsg)
		_ = ws.conn.WriteMessage(websocket.TextMessage, msgBytes)

		ws.conn.Close()
		ws.connected = false
		log.Println("Disconnected from WebSocket")
	}
}

// Read pump handles incoming messages
func (ws *WebSocketClient) readPump() {
	defer func() {
		ws.mu.Lock()
		ws.connected = false
		ws.mu.Unlock()

		// Trigger reconnection if not shutting down
		select {
		case ws.reconnectCh <- true:
		default:
		}
	}()

	for {
		var msg WebSocketMessage
		err := ws.conn.ReadJSON(&msg)
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("WebSocket read error: %v", err)
			}
			break
		}

		switch msg.Type {
		case MessageTypeJobAssigned:
			var job ScanJob
			if err := json.Unmarshal(msg.Data, &job); err != nil {
				log.Printf("Failed to parse job data: %v", err)
				continue
			}

			// Send job to processing channel
			select {
			case ws.jobChan <- job:
				log.Printf("Received job %d via WebSocket: %s", job.ID, job.IPRange)
			default:
				log.Printf("Job channel full, dropping job %d", job.ID)
			}
		}
	}
}

// Write pump handles outgoing messages and heartbeats
func (ws *WebSocketClient) writePump() {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-ticker.C:
			// Send heartbeat
			ws.SendHeartbeat()
		case <-ws.shutdown:
			return
		}
	}
}

// Send heartbeat message
func (ws *WebSocketClient) SendHeartbeat() {
	ws.mu.Lock()
	defer ws.mu.Unlock()

	if !ws.connected || ws.conn == nil {
		return
	}

	heartbeatMsg := WebSocketMessage{
		Type: MessageTypeHeartbeat,
	}

	msgBytes, _ := json.Marshal(heartbeatMsg)
	if err := ws.conn.WriteMessage(websocket.TextMessage, msgBytes); err != nil {
		log.Printf("Failed to send heartbeat: %v", err)
		ws.connected = false
	}
}

// Send status update
func (ws *WebSocketClient) SendStatusUpdate(status string, jobID int64) {
	ws.mu.Lock()
	defer ws.mu.Unlock()

	if !ws.connected || ws.conn == nil {
		return
	}

	statusData := struct {
		Status    string `json:"status"`
		JobID     int64  `json:"job_id,omitempty"`
		Timestamp string `json:"timestamp"`
		Details   string `json:"details,omitempty"`
	}{
		Status:    status,
		JobID:     jobID,
		Timestamp: time.Now().Format(time.RFC3339),
		Details:   fmt.Sprintf("Scanner %s status: %s", ws.config.APINickname, status),
	}

	statusBytes, _ := json.Marshal(statusData)
	statusMsg := WebSocketMessage{
		Type: MessageTypeStatusUpdate,
		Data: statusBytes,
	}

	msgBytes, _ := json.Marshal(statusMsg)
	if err := ws.conn.WriteMessage(websocket.TextMessage, msgBytes); err != nil {
		log.Printf("Failed to send status update: %v", err)
		ws.connected = false
	}
}

// Start reconnection loop
func (ws *WebSocketClient) StartReconnectionLoop(ctx context.Context) {
	go func() {
		for {
			select {
			case <-ctx.Done():
				return
			case <-ws.reconnectCh:
				if ws.connected {
					continue
				}

				log.Println("Attempting to reconnect to WebSocket...")
				for i := 0; i < 5; i++ {
					if err := ws.Connect(); err != nil {
						log.Printf("Reconnection attempt %d failed: %v", i+1, err)
						time.Sleep(time.Duration(5*(i+1)) * time.Second)
					} else {
						log.Println("Successfully reconnected to WebSocket")
						break
					}
				}
			}
		}
	}()
}

// Global status tracking
var (
	statusMutex sync.RWMutex
)

// Helper functions for status management
func setStatus(status string, jobID int64, wsClient *WebSocketClient) {
	statusMutex.Lock()
	defer statusMutex.Unlock()

	// Send real-time status update via WebSocket
	if wsClient != nil {
		wsClient.SendStatusUpdate(status, jobID)
	}
}


type Agent struct {
	ID        int64  `json:"id"`
	AgentName string `json:"agent_name"`
	Hostname  string `json:"hostname"`
	IPAddress string `json:"ip_address"`
	Status    string `json:"status"`
}

// Potential fix for windows ip mapping issues
func maskToCIDR(mask net.IPMask) int {
	ones, _ := mask.Size()
	return ones
}

// Convert IP range format (192.168.0.1-192.168.0.255) to CIDR format (192.168.0.0/24)
// Windows nmap doesn't properly handle the range format
func convertRangeToCIDR(ipRange string) string {
	// Check if it's already in CIDR format
	if strings.Contains(ipRange, "/") {
		return ipRange
	}

	// Check if it's in range format (x.x.x.x-x.x.x.x)
	if strings.Contains(ipRange, "-") {
		parts := strings.Split(ipRange, "-")
		if len(parts) == 2 {
			startIP := strings.TrimSpace(parts[0])
			endIP := strings.TrimSpace(parts[1])

			// Parse the IPs
			start := net.ParseIP(startIP)
			end := net.ParseIP(endIP)

			if start != nil && end != nil {
				// For common patterns like 192.168.0.1-192.168.0.255, convert to 192.168.0.0/24
				if start.To4() != nil && end.To4() != nil {
					startBytes := start.To4()
					endBytes := end.To4()

					// Check if it's a full /24 range (x.x.x.1 to x.x.x.255)
					if startBytes[3] == 1 && endBytes[3] == 255 &&
						startBytes[0] == endBytes[0] && startBytes[1] == endBytes[1] && startBytes[2] == endBytes[2] {
						return fmt.Sprintf("%d.%d.%d.0/24", startBytes[0], startBytes[1], startBytes[2])
					}

					// Check if it's a full /16 range (x.x.0.1 to x.x.255.255)
					if startBytes[2] == 0 && startBytes[3] == 1 && endBytes[2] == 255 && endBytes[3] == 255 &&
						startBytes[0] == endBytes[0] && startBytes[1] == endBytes[1] {
						return fmt.Sprintf("%d.%d.0.0/16", startBytes[0], startBytes[1])
					}
				}
			}
		}
	}

	// If we can't convert it, return the original
	return ipRange
}

func verifyCIDR(input string) bool {
	_, _, err := net.ParseCIDR(input)
	return err == nil
}

func authenticate(hostname, nickname, key string) (string, error) {
	data := fmt.Sprintf("nickname=%s&key=%s", nickname, key)
	req, err := http.NewRequest("POST", hostname+"/auth/apilogin", strings.NewReader(data))
	if err != nil {
		return "", err
	}

	req.Header.Add("Content-Type", "application/x-www-form-urlencoded")

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", err
	}

	var authResp AuthResponse
	err = json.Unmarshal(body, &authResp)
	if err != nil {
		return "", err
	}

	if !authResp.Success {
		return "", fmt.Errorf("authentication failed: %s", authResp.Error)
	}

	return authResp.Token, nil
}

// Extract CPE string from nmap output format

// Convert CPE to CPE 2.3 format for NIST NVD API
func normalizeCPE(cpe string) string {
	// Handle CPE 2.2 format (cpe:/part:vendor:product:version) and convert to CPE 2.3
	if strings.HasPrefix(cpe, "cpe:/") {
		// Convert CPE 2.2 to CPE 2.3 format
		// CPE 2.2: cpe:/part:vendor:product:version
		// CPE 2.3: cpe:2.3:part:vendor:product:version:*:*:*:*:*:*:*

		// Remove cpe:/ prefix and split
		withoutPrefix := strings.TrimPrefix(cpe, "cpe:/")
		parts := strings.Split(withoutPrefix, ":")

		if len(parts) >= 3 {
			part := parts[0]      // a, o, h (application, operating system, hardware)
			vendor := parts[1]
			product := parts[2]
			version := "*"
			if len(parts) >= 4 && parts[3] != "" {
				version = parts[3]
			}

			// Convert to CPE 2.3 format: cpe:2.3:part:vendor:product:version:*:*:*:*:*:*:*
			return fmt.Sprintf("cpe:2.3:%s:%s:%s:%s:*:*:*:*:*:*:*", part, vendor, product, version)
		}
	}

	// If already CPE 2.3 format, return as-is
	if strings.HasPrefix(cpe, "cpe:2.3:") {
		return cpe
	}

	// Fallback: assume it's a partial CPE and try to make it work
	return cpe
}

// Query CVEs for a given CPE using NIST NVD API (simplified)
func getCVEsForCPE(cpe string) ([]CVE, error) {
	// For production, you would want to use a proper CVE database
	// This is a simplified example using NIST NVD API

	normalizedCPE := normalizeCPE(cpe)

	// Use NIST NVD API 2.0
	apiURL := fmt.Sprintf("https://services.nvd.nist.gov/rest/json/cves/2.0?cpeName=%s&resultsPerPage=50", url.QueryEscape(normalizedCPE))

	client := &http.Client{Timeout: 30 * time.Second}

	// Base delay before making request to respect rate limits
	time.Sleep(2 * time.Second)

	// Retry logic for rate limiting
	maxRetries := 5
	for attempt := 0; attempt < maxRetries; attempt++ {
		resp, err := client.Get(apiURL)
		if err != nil {
			return nil, fmt.Errorf("failed to query CVE API: %v", err)
		}

		if resp.StatusCode == 429 || resp.StatusCode == 503 {
			resp.Body.Close()
			if attempt < maxRetries-1 {
				// Exponential backoff: 10s, 20s, 40s, 80s
				backoff := time.Duration(10*(1<<attempt)) * time.Second
				log.Printf("Rate limited (HTTP %d), retrying in %v (attempt %d/%d)", resp.StatusCode, backoff, attempt+1, maxRetries)
				time.Sleep(backoff)
				continue
			}
			return nil, fmt.Errorf("CVE API rate limited (HTTP %d) after %d attempts", resp.StatusCode, maxRetries)
		}
		
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusOK {
			return nil, fmt.Errorf("CVE API returned status %d", resp.StatusCode)
		}

		body, err := io.ReadAll(resp.Body)
		if err != nil {
			return nil, fmt.Errorf("failed to read CVE API response: %v", err)
		}

		var cveResponse CVEAPIResponse
		err = json.Unmarshal(body, &cveResponse)
		if err != nil {
			return nil, fmt.Errorf("failed to parse CVE API response: %v", err)
		}

		var cves []CVE
		for _, vuln := range cveResponse.Vulnerabilities {
		cve := CVE{
			ID:            vuln.CVE.ID,
			PublishedDate: vuln.CVE.Published,
			ModifiedDate:  vuln.CVE.LastModified,
		}

		// Get description (prefer English)
		for _, desc := range vuln.CVE.Descriptions {
			if desc.Lang == "en" {
				cve.Description = desc.Value
				break
			}
		}
		if cve.Description == "" && len(vuln.CVE.Descriptions) > 0 {
			cve.Description = vuln.CVE.Descriptions[0].Value
		}

		// Get CVSS scores - prefer V3.1 over V2
		if len(vuln.Metrics.CvssMetricV31) > 0 {
			cvss := vuln.Metrics.CvssMetricV31[0].CvssData
			cve.BaseScore = cvss.BaseScore
			cve.BaseSeverity = cvss.BaseSeverity
			cve.VectorString = cvss.VectorString
		} else if len(vuln.Metrics.CvssMetricV2) > 0 {
			cvss := vuln.Metrics.CvssMetricV2[0].CvssData
			cve.BaseScore = cvss.BaseScore
			cve.VectorString = cvss.VectorString
			// Convert CVSS v2 score to severity
			if cve.BaseScore >= 7.0 {
				cve.BaseSeverity = "HIGH"
			} else if cve.BaseScore >= 4.0 {
				cve.BaseSeverity = "MEDIUM"
			} else {
				cve.BaseSeverity = "LOW"
			}
		}

		// Extract CPE matches
		for _, config := range vuln.Configurations {
			for _, node := range config.Nodes {
				for _, match := range node.CpeMatch {
					if match.Vulnerable {
						cve.CPEMatches = append(cve.CPEMatches, match.Criteria)
					}
				}
			}
		}

		cves = append(cves, cve)
		}

		return cves, nil
	}
	
	// Should never reach here
	return nil, fmt.Errorf("unexpected error in CVE API retry loop")
}

// processHost converts an nmap Host to APIHost and performs CVE lookup
func processHost(h Host) APIHost {
	var host APIHost
	var cpes []string

	// Extract addresses
	for _, a := range h.Addresses {
		switch a.Type {
		case "ipv4":
			host.IPv4 = a.Addr
		case "ipv6":
			host.IPv6 = a.Addr
		case "mac":
			host.MAC = a.Addr
		}
	}

	// Extract hostnames
	for _, hostname := range h.Hostnames {
		host.Hostname = hostname.Name
		break // Use first hostname
	}

	// Extract OS info
	if len(h.OS.Matches) > 0 {
		host.OS = h.OS.Matches[0].Name
		// Extract vendor from OS name (e.g., "Linux 3.2 - 4.9" -> "Linux", "Microsoft Windows 10" -> "Microsoft")
		if osName := h.OS.Matches[0].Name; osName != "" {
			parts := strings.Fields(osName)
			if len(parts) > 0 {
				// Common vendor patterns
				if strings.Contains(strings.ToLower(osName), "microsoft") || strings.Contains(strings.ToLower(osName), "windows") {
					host.Vendor = "Microsoft"
				} else if strings.Contains(strings.ToLower(osName), "linux") {
					host.Vendor = "Linux"
				} else if strings.Contains(strings.ToLower(osName), "apple") || strings.Contains(strings.ToLower(osName), "mac os") || strings.Contains(strings.ToLower(osName), "macos") {
					host.Vendor = "Apple"
				} else if strings.Contains(strings.ToLower(osName), "cisco") {
					host.Vendor = "Cisco"
				} else if strings.Contains(strings.ToLower(osName), "juniper") {
					host.Vendor = "Juniper"
				} else {
					// Default to first word as vendor
					host.Vendor = parts[0]
				}
			}
		}
		// Add OS-level CPEs
		cpes = append(cpes, h.OS.Matches[0].CPE...)
	}

	// Extract service CPEs from ports
	for _, p := range h.Ports {
		if p.State.State == "open" {
			// service-level CPEs
			cpes = append(cpes, p.Service.CPE...)
		}
	}

	// Lookup CVEs if we have CPEs
	if len(cpes) > 0 {
		log.Printf("Processing host %s with %d CPEs", host.IPv4, len(cpes))
		lookupCVEsForHost(&host, cpes)

		// Add delay between processing hosts to prevent API rate limiting
		// Only add delay if we found CVEs
		if len(host.CVEs) > 0 {
			log.Printf("Host %s processed, waiting 3 seconds before next host", host.IPv4)
			time.Sleep(3 * time.Second)
		}
	} else {
		log.Printf("Host %s has no CPEs to check for CVEs", host.IPv4)
	}

	log.Printf("Adding host to submission: IPv4=%s, MAC=%s, CVE count=%d", host.IPv4, host.MAC, len(host.CVEs))
	return host
}

// Lookup CVEs for all CPEs found in a host
func lookupCVEsForHost(host *APIHost, cpes []string) {
	var allCVEs []CVE

	for _, cpe := range cpes {
		log.Printf("Looking up CVEs for CPE: %s", cpe)

		cves, err := getCVEsForCPE(cpe)
		if err != nil {
			log.Printf("Error looking up CVEs for CPE %s: %v", cpe, err)
			continue
		}

		log.Printf("Found %d CVEs for CPE: %s", len(cves), cpe)

		// Ensure each CVE includes the CPE that was used to find it
		for i := range cves {
			// Add the query CPE to CPEMatches if not already present
			found := false
			for _, existingCpe := range cves[i].CPEMatches {
				if existingCpe == cpe {
					found = true
					break
				}
			}
			if !found {
				cves[i].CPEMatches = append(cves[i].CPEMatches, cpe)
			}
		}

		allCVEs = append(allCVEs, cves...)

		// Rate limit to be respectful to NIST API - increased to 8 seconds between requests
		// NIST recommends no more than 5 requests per 30 seconds, so 6+ seconds between requests
		time.Sleep(8 * time.Second)
	}

	// Remove duplicates
	cveMap := make(map[string]CVE)
	for _, cve := range allCVEs {
		cveMap[cve.ID] = cve
	}

	var uniqueCVEs []CVE
	for _, cve := range cveMap {
		uniqueCVEs = append(uniqueCVEs, cve)
	}

	host.CVEs = uniqueCVEs
	log.Printf("Host %s has %d unique CVEs", host.IPv4, len(uniqueCVEs))
}

// We can add things like scan type and how often to scan etc...
type Config struct {
	Version     int
	Hostname    string
	IPRange     string
	Timeout     string //in seconds
	Retries     string
	Scantype    string
	APINickname string
	APIKey      string
	Headless    bool // New field for headless mode
}

/*
	 Determine the network range to be scanned if one is not provided by an argument
		NOTE: THIS WILL FAIL AND CHOOSE THE WRONG ADAPTER IN CASES SUCH AS VPN OR
		MULTI ADAPTER SETUPS
*/
func getNetworkRange() (string, error) {
	ifaces, err := net.Interfaces()
	if err != nil {
		return "", err
	}

	for _, iface := range ifaces {
		// skip down or loopback interfaces
		if iface.Flags&net.FlagUp == 0 || iface.Flags&net.FlagLoopback != 0 {
			continue
		}

		addrs, err := iface.Addrs()
		if err != nil {
			continue
		}

		for _, addr := range addrs {
			ipnet, ok := addr.(*net.IPNet)
			if !ok || ipnet.IP.To4() == nil {
				continue
			}

			// Attempt pinging google.com to test adapter activity
			localAddr := &net.TCPAddr{IP: ipnet.IP}
			dialer := net.Dialer{
				LocalAddr: localAddr,
				Timeout:   2 * time.Second,
			}

			conn, err := dialer.Dial("tcp", "google.com:80")
			if err == nil {
				conn.Close()
				networkIP := ipnet.IP.Mask(ipnet.Mask)
				return fmt.Sprintf("%s/%d", networkIP.String(), maskToCIDR(ipnet.Mask)), nil
			}
		}
	}

	return "", fmt.Errorf("PINGTEST failed: no active network adapter could reach google.com")
}

// Register agent with the backend server
func registerAgent(hostname, nickname, key string) error {
	agentData := map[string]interface{}{
		"agent_name": nickname,
		"hostname":   getHostname(),
		"ip_address": getLocalIP(),
	}

	jsonData, _ := json.Marshal(agentData)
	req, err := http.NewRequest("POST", hostname+"/agent/register", bytes.NewReader(jsonData))
	if err != nil {
		return err
	}

	req.Header.Add("Content-Type", "application/json")

	// Get auth token first
	token, err := authenticate(hostname, nickname, key)
	if err != nil {
		return err
	}

	req.AddCookie(&http.Cookie{
		Name:  "auth",
		Value: token,
	})

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != 200 {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("failed to register agent: %s", string(body))
	}

	return nil
}



// Update job status
func updateJobStatus(hostname, nickname, key string, jobID int64, status string) error {
	token, err := authenticate(hostname, nickname, key)
	if err != nil {
		return err
	}

	statusData := map[string]string{"status": status}
	jsonData, _ := json.Marshal(statusData)

	req, err := http.NewRequest("PUT", fmt.Sprintf("%s/agent/job/%d/status", hostname, jobID), bytes.NewReader(jsonData))
	if err != nil {
		return err
	}

	req.Header.Add("Content-Type", "application/json")
	req.AddCookie(&http.Cookie{
		Name:  "auth",
		Value: token,
	})

	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	return nil
}

// Helper functions
func getHostname() string {
	hostname, err := os.Hostname()
	if err != nil {
		return "unknown"
	}
	return hostname
}

func getLocalIP() string {
	addrs, err := net.InterfaceAddrs()
	if err != nil {
		return ""
	}

	for _, addr := range addrs {
		if ipnet, ok := addr.(*net.IPNet); ok && !ipnet.IP.IsLoopback() {
			if ipnet.IP.To4() != nil {
				return ipnet.IP.String()
			}
		}
	}
	return ""
}

// executeScanJob performs a scan for a specific job
func executeScanJob(config Config, job ScanJob, token string, wsClient *WebSocketClient) error {
	fmt.Printf("Executing scan job %d on range %s\n", job.ID, job.IPRange)

	// Set status to scanning
	setStatus("scanning", job.ID, wsClient)
	wsClient.SendStatusUpdate("starting_scan", job.ID)

	// Convert range format to CIDR format for Windows compatibility
	cidrRange := convertRangeToCIDR(job.IPRange)
	if cidrRange != job.IPRange {
		log.Printf("Converted IP range %s to CIDR format %s", job.IPRange, cidrRange)
	}

	// Execute nmap scan
	// Split scan type into separate arguments
	scanArgs := strings.Fields(job.ScanType)
	nmapArgs := append(scanArgs, "-oX", "-", cidrRange)
	cmd := exec.Command("nmap", nmapArgs...)

	log.Printf("Executing nmap command: %v", cmd.Args)
	wsClient.SendStatusUpdate("executing_nmap", job.ID)

	start := time.Now()
	xmlOut, err := cmd.CombinedOutput()
	duration := time.Since(start)
	log.Printf("Nmap completed in %v, output length: %d bytes", duration, len(xmlOut))
	wsClient.SendStatusUpdate("nmap_completed", job.ID)
	if err != nil && strings.Contains(strings.ToLower(string(xmlOut)), "unprivileged") {
		fmt.Println("Lacking privileges, retrying with --unprivileged")
		nmapArgs = append([]string{"--unprivileged"}, nmapArgs...)
		cmd := exec.Command("nmap", nmapArgs...)
		xmlOut, err = cmd.CombinedOutput()
	}

	if err != nil {
		log.Printf("Nmap error: %v", err)
		log.Printf("Nmap output: %s", string(xmlOut))
		return fmt.Errorf("nmap scan failed: %s", err)
	}

	previewLen := len(xmlOut)
	if previewLen > 500 {
		previewLen = 500
	}
	log.Printf("Nmap XML output preview (first %d chars): %s", previewLen, string(xmlOut[:previewLen]))

	// Parse XML results
	var scan NmapRun
	if err := xml.Unmarshal(xmlOut, &scan); err != nil {
		return fmt.Errorf("failed to parse XML: %s", err)
	}

	log.Printf("Parsed %d hosts from nmap output", len(scan.Hosts))
	wsClient.SendStatusUpdate("processing_results", job.ID)

	// Convert to API format
	var apiScan APIScan
	apiScan.ScanName = fmt.Sprintf("Agent Job %d - %s", job.ID, time.Now().Format("2006-01-02 15:04:05"))
	apiScan.Source = fmt.Sprintf("Agent %s", config.APINickname)
	apiScan.Metadata = map[string]interface{}{
		"job_id":          job.ID,
		"scan_start_time": time.Now().Format(time.RFC3339),
		"ip_range":        job.IPRange,
		"scan_type":       job.ScanType,
	}

	// Process hosts - only include hosts that are "up" and have at least one address
	for _, h := range scan.Hosts {
		if h.Status.State != "up" {
			log.Printf("Skipping host with status: %s", h.Status.State)
			continue
		}

		// Additional validation: skip hosts without valid addresses
		hasValidAddress := false
		for _, addr := range h.Addresses {
			if addr.Type == "ipv4" || addr.Type == "ipv6" || addr.Type == "mac" {
				hasValidAddress = true
				break
			}
		}
		if !hasValidAddress {
			log.Printf("Skipping host with no valid addresses")
			continue
		}

		host := processHost(h)
		apiScan.Hosts = append(apiScan.Hosts, host)
	}

	// Submit scan results
	jsonOut, err := json.MarshalIndent(apiScan, "", "  ")
	if err != nil {
		return fmt.Errorf("failed to marshal JSON: %s", err)
	}

	request, err := http.NewRequest("POST", config.Hostname+"/scan/submitscan", bytes.NewReader(jsonOut))
	if err != nil {
		return fmt.Errorf("failed to create request: %s", err)
	}

	request.Header.Add("Content-Type", "application/json")
	request.AddCookie(&http.Cookie{
		Name:  "auth",
		Value: token,
	})

	httpClient := &http.Client{}
	response, err := httpClient.Do(request)
	if err != nil {
		return fmt.Errorf("failed to submit scan: %s", err)
	}
	defer response.Body.Close()

	if response.StatusCode != 200 {
		body, _ := io.ReadAll(response.Body)
		return fmt.Errorf("server rejected scan: %s - %s", response.Status, string(body))
	}

	fmt.Printf("Job %d scan results submitted successfully\n", job.ID)
	wsClient.SendStatusUpdate("scan_completed", job.ID)

	return nil
}

/*
MAIN: CALLS NETWORK RANGE OR ACCEPTS IP RANGE AS AN ARGUMENT

TO REFRACTOR: ADD SETTINGS SCAN AND CREATION TO SEPERATE FUNCTION
CURRENT FORM LOOKS TERRIBLE
*/
func main() {
	// Parse command line flags
	var headless = flag.Bool("headless", false, "Run in headless agent mode")
	flag.Parse()

	var networkRange string
	var err error
	var config Config

	// Try config/settings.toml first, then fall back to settings.toml
	configPath := "config/settings.toml"
	if _, err := os.Stat(configPath); os.IsNotExist(err) {
		configPath = "settings.toml"
		if _, err := os.Stat(configPath); os.IsNotExist(err) {
			// Create in config if it exists, otherwise in current directory
			if _, err := os.Stat("config"); err == nil {
				configPath = "config/settings.toml"
			}
			file, err := os.Create(configPath)
			if err == nil {
				file.Close()
			}
		}
	}
	if err != nil {
		log.Fatalf("Error creating settings.toml: %s", err.Error())
	}
	configFile, err := os.Open(configPath)
	if err != nil {
		log.Fatalf("Error opening %s: %s", configPath, err.Error())
	}
	defer configFile.Close()

	configData, err := io.ReadAll(configFile)
	if err != nil {
		log.Fatalf("Error reading settings.toml %s", err.Error())
	}
	if err := toml.Unmarshal(configData, &config); err != nil {
		log.Fatalf("Error parsing settings.toml %s", err.Error())
	}

	//Change this as we change versions (at least in production, for now we can break things)
	if config.Version == 0 {
		config.Version = 1
	}
	if config.Hostname == "" {
		fmt.Print("Enter hostname/url of backend server (with http/s://): ")
		_, _ = fmt.Scanln(&config.Hostname)
	}
	if config.APINickname == "" {
		fmt.Print("Enter API nickname: ")
		_, _ = fmt.Scanln(&config.APINickname)
	}
	if config.APIKey == "" {
		fmt.Print("Enter API key: ")
		_, _ = fmt.Scanln(&config.APIKey)
	}
	if len(os.Args) > 1 {
		networkRange = os.Args[1]
		if verifyCIDR(networkRange) {
			config.IPRange = networkRange
		} else {
			fmt.Printf("%s IP Range is not valid, checking settings.toml...\n", networkRange)
			if config.IPRange == "" {
				fmt.Println("No IP Range found in settings.toml, checking adapters...")
				networkRange, err = getNetworkRange()
				if err != nil {
					fmt.Println("Error detecting subnet:", err)
					os.Exit(1)
				} else {
					fmt.Printf("IP Range found at %s, saving to settings.toml...\n", networkRange)
					config.IPRange = networkRange
				}
			} else {
				networkRange = config.IPRange
			}
		}
	} else {
		fmt.Println("IP Range not provided as an argument, checking settings.toml...")
		if config.IPRange == "" {
			fmt.Println("No IP Range found in settings.toml, checking adapters...")
			networkRange, err = getNetworkRange()
			if err != nil {
				fmt.Println("Error detecting subnet:", err)
				os.Exit(1)
			} else {
				fmt.Printf("IP Range found at %s, saving to settings.toml...\n", networkRange)
				config.IPRange = networkRange
			}
		} else {
			networkRange = config.IPRange
		}
	}
	if config.Timeout == "" {
		config.Timeout = "300s"
	}
	if config.Retries == "" {
		config.Retries = "1"
	}
	if config.Scantype == "" {
		config.Scantype = "-F -sV --version-intensity 0 --host-timeout 2m"
	}
	configOut, err := toml.Marshal(config)
	if err != nil {
		log.Fatalf("Error saving settings: %s", err.Error())
	}
	if err := os.WriteFile(configPath, configOut, 0644); err != nil {
		log.Fatalf("Error writing settings to file: %s", err.Error())
	} else {
		fmt.Printf("Configuration saved to %s\n", configPath)
	}

	// AUTHENTICATE
	fmt.Printf("Authenticating with server as '%s'...\n", config.APINickname)
	token, err := authenticate(config.Hostname, config.APINickname, config.APIKey)
	if err != nil {
		log.Fatalf("Authentication failed: %s", err.Error())
	}
	fmt.Println("Authentication successful")

	// Check if running in headless mode
	if *headless {
		fmt.Println("Running in headless agent mode...")

		// Register agent with server
		err := registerAgent(config.Hostname, config.APINickname, config.APIKey)
		if err != nil {
			log.Fatalf("Failed to register agent: %s", err.Error())
		}
		fmt.Println("Agent registered successfully")

		// Initialize WebSocket client
		wsClient := NewWebSocketClient(config)

		// Setup graceful shutdown
		ctx, cancel := context.WithCancel(context.Background())
		defer cancel()

		// Handle shutdown signals
		sigChan := make(chan os.Signal, 1)
		signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)
		go func() {
			<-sigChan
			log.Println("Received shutdown signal, cleaning up...")
			wsClient.Disconnect()
			cancel()
		}()

		// Connect to WebSocket
		if err := wsClient.Connect(); err != nil {
			log.Fatalf("Failed to connect to WebSocket: %v", err)
		}

		// Send initial status update to indicate agent is online and ready
		wsClient.SendStatusUpdate("online", 0)
		log.Println("Sent initial online status update")

		// Start reconnection loop
		wsClient.StartReconnectionLoop(ctx)

		// Process jobs from WebSocket
		for {
			select {
			case <-ctx.Done():
				log.Println("Shutting down...")
				wsClient.Disconnect()
				return

			case job := <-wsClient.jobChan:
				fmt.Printf("Processing job %d: %s\n", job.ID, job.IPRange)

				// Update job status to running
				if err := updateJobStatus(config.Hostname, config.APINickname, config.APIKey, job.ID, "running"); err != nil {
					log.Printf("Failed to update job status: %s", err.Error())
					continue
				}

				// Execute scan for this job
				if err := executeScanJob(config, job, token, wsClient); err != nil {
					log.Printf("Job %d failed: %s", job.ID, err.Error())
					_ = updateJobStatus(config.Hostname, config.APINickname, config.APIKey, job.ID, "failed")
					// Reset status to online on error
					setStatus("online", 0, wsClient)
				} else {
					fmt.Printf("Job %d completed successfully\n", job.ID)
					_ = updateJobStatus(config.Hostname, config.APINickname, config.APIKey, job.ID, "completed")
					// Reset status to online after job is fully completed
					setStatus("online", 0, wsClient)
				}
			}
		}
	}

	// BEGIN SCAN WITH TIMESTAMP, SOME SCANS CAN BE LONG
	scanStartTime := time.Now()
	fmt.Printf("Commencing scan of range %s at %s\n", networkRange, scanStartTime.Format(time.RFC1123))

	// Split scan type into separate arguments
	scanArgs := strings.Fields(config.Scantype)
	nmapArgs := append(scanArgs, "-oX", "-", "--host-timeout", config.Timeout, "--max-retries", config.Retries, config.IPRange)
	cmd := exec.Command("nmap", nmapArgs...)
	xmlOut, err := cmd.CombinedOutput()

	/* If the scan is performed on a device lacking permissions
	or non eth interfaces, --unpriveleged may be required */
	if err != nil && strings.Contains(strings.ToLower(string(xmlOut)), "unprivileged") {
		fmt.Println("Lacking privileges or scanning on a non-eth port. Retrying with --unprivileged")
		nmapArgs = append([]string{"--unprivileged"}, nmapArgs...)
		cmd := exec.Command("nmap", nmapArgs...)
		xmlOut, err = cmd.CombinedOutput()
	}

	if err != nil {
		fmt.Println("Nmap scan error:", err)
		return
	}

	// PARSE XML INTO STRUCTS
	var scan NmapRun
	err = xml.Unmarshal(xmlOut, &scan)
	if err != nil {
		fmt.Println("Error parsing XML:", err)
		return
	}

	// EXPECTED FORMAT WITH DATE-BASED SCAN NAME
	var apiScan APIScan
	apiScan.ScanName = fmt.Sprintf("Network Scan %s", scanStartTime.Format("2006-01-02 15:04:05"))
	apiScan.Source = fmt.Sprintf("Scanner %s", config.APINickname)
	apiScan.Metadata = map[string]interface{}{
		"scan_start_time": scanStartTime.Format(time.RFC3339),
		"ip_range":        config.IPRange,
		"scan_type":       config.Scantype,
		"timeout":         config.Timeout,
		"retries":         config.Retries,
	}

	// Process hosts - only include hosts that are "up" and have at least one address
	for _, h := range scan.Hosts {
		if h.Status.State != "up" {
			log.Printf("Skipping host with status: %s", h.Status.State)
			continue
		}

		// Additional validation: skip hosts without valid addresses
		hasValidAddress := false
		for _, addr := range h.Addresses {
			if addr.Type == "ipv4" || addr.Type == "ipv6" || addr.Type == "mac" {
				hasValidAddress = true
				break
			}
		}
		if !hasValidAddress {
			log.Printf("Skipping host with no valid addresses")
			continue
		}

		host := processHost(h)
		apiScan.Hosts = append(apiScan.Hosts, host)
	}

	// SAVE TO EXPECTED JSON SCHEMA
	jsonOut, _ := json.MarshalIndent(apiScan, "", "  ")
	log.Printf("Submitting scan with %d hosts total", len(apiScan.Hosts))
	request, err := http.NewRequest("POST", config.Hostname+"/scan/submitscan", bytes.NewReader(jsonOut))
	if err != nil {
		log.Fatalf("Error making scan result request: %s", err.Error())
	}

	request.Header.Add("Content-Type", "application/json")
	request.AddCookie(&http.Cookie{
		Name:  "auth",
		Value: token,
	})

	httpClient := &http.Client{}
	response, err := httpClient.Do(request)
	if err != nil {
		log.Fatalf("Error submitting scan results: %s", err.Error())
	}
	defer response.Body.Close()
	if response.StatusCode != 200 {
		body, _ := io.ReadAll(response.Body)
		log.Fatalf("Server did not accept scan submition, Status: %s, Body: %s", response.Status, string(body))
	}

	fmt.Println("Scan submitted")
}

