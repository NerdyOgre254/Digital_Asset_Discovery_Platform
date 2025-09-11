package main

import (
	"bytes"
	"encoding/json"
	"encoding/xml"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"os/exec"
	"strings"
	"time"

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
	Addresses []Address  `xml:"address"`
	Hostnames []Hostname `xml:"hostnames>hostname"`
	Ports     []PortInfo `xml:"ports>port"`
	OS        OS         `xml:"os"`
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
	CVEItems     []CVEItem `json:"CVE_Items"`
	TotalResults int       `json:"totalResults"`
}

type CVEItem struct {
	CVE struct {
		CVEDataMeta struct {
			ID string `json:"ID"`
		} `json:"CVE_data_meta"`
		Description struct {
			DescriptionData []struct {
				Value string `json:"value"`
			} `json:"description_data"`
		} `json:"description"`
	} `json:"cve"`
	Impact struct {
		BaseMetricV3 struct {
			CVSSV3 struct {
				BaseScore    float64 `json:"baseScore"`
				BaseSeverity string  `json:"baseSeverity"`
				VectorString string  `json:"vectorString"`
			} `json:"cvssV3"`
		} `json:"baseMetricV3"`
		BaseMetricV2 struct {
			CVSSV2 struct {
				BaseScore    float64 `json:"baseScore"`
				VectorString string  `json:"vectorString"`
			} `json:"cvssV2"`
		} `json:"baseMetricV2"`
	} `json:"impact"`
	Configurations struct {
		Nodes []struct {
			CPEMatch []struct {
				Criteria   string `json:"criteria"`
				Vulnerable bool   `json:"vulnerable"`
			} `json:"cpe_match"`
		} `json:"nodes"`
	} `json:"configurations"`
	PublishedDate    string `json:"publishedDate"`
	LastModifiedDate string `json:"lastModifiedDate"`
}

// EXPECTED JSON OUTPUT
type APIHost struct {
	Hostname string `json:"hostname"`
	IPv4     string `json:"ipv4"`
	IPv6     string `json:"ipv6,omitempty"`
	MAC      string `json:"mac,omitempty"`
	OS       string `json:"os,omitempty"`
	CVEs     []CVE  `json:"cves,omitempty"` // Associated CVEs
}

type APIScan struct {
	Hosts []APIHost `json:"hosts"`
}

// Potential fix for windows ip mapping issues
func maskToCIDR(mask net.IPMask) int {
	ones, _ := mask.Size()
	return ones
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
func extractCPE(cpeString string) string {
	// Remove "CPE: " prefix if present
	cpe := strings.TrimPrefix(cpeString, "CPE: ")
	return cpe
}

// Convert CPE to a searchable format for vulnerability databases
func normalizeCPE(cpe string) string {
	// Convert cpe:2.3:a:vendor:product:version:update:edition:language:sw_edition:target_sw:target_hw:other
	// to a more basic search format: vendor:product:version
	parts := strings.Split(cpe, ":")
	if len(parts) >= 4 {
		// Return vendor:product:version for basic matching
		vendor := parts[3]
		product := ""
		version := ""
		
		if len(parts) >= 5 {
			product = parts[4]
		}
		if len(parts) >= 6 {
			version = parts[5]
		}
		
		if version == "*" || version == "" {
			if product == "" {
				return vendor
			}
			return fmt.Sprintf("%s:%s", vendor, product)
		}
		return fmt.Sprintf("%s:%s:%s", vendor, product, version)
	}
	return cpe
}

// Query CVEs for a given CPE using NIST NVD API (simplified)
func getCVEsForCPE(cpe string) ([]CVE, error) {
	// For production, you would want to use a proper CVE database
	// This is a simplified example using NIST NVD API

	normalizedCPE := normalizeCPE(cpe)

	// Use NIST NVD API 2.0
	url := fmt.Sprintf("https://services.nvd.nist.gov/rest/json/cves/2.0?cpeName=%s&resultsPerPage=50", normalizedCPE)

	client := &http.Client{Timeout: 30 * time.Second}
	
	// Retry logic for rate limiting
	maxRetries := 3
	for attempt := 0; attempt < maxRetries; attempt++ {
		resp, err := client.Get(url)
		if err != nil {
			return nil, fmt.Errorf("failed to query CVE API: %v", err)
		}
		
		if resp.StatusCode == 429 {
			resp.Body.Close()
			if attempt < maxRetries-1 {
				// Exponential backoff: 5s, 10s, 20s
				backoff := time.Duration(5*(1<<attempt)) * time.Second
				log.Printf("Rate limited, retrying in %v (attempt %d/%d)", backoff, attempt+1, maxRetries)
				time.Sleep(backoff)
				continue
			}
			return nil, fmt.Errorf("CVE API rate limited after %d attempts", maxRetries)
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
		for _, item := range cveResponse.CVEItems {
		cve := CVE{
			ID:            item.CVE.CVEDataMeta.ID,
			PublishedDate: item.PublishedDate,
			ModifiedDate:  item.LastModifiedDate,
		}

		// Get description
		if len(item.CVE.Description.DescriptionData) > 0 {
			cve.Description = item.CVE.Description.DescriptionData[0].Value
		}

		// Get CVSS scores - prefer V3 over V2
		if item.Impact.BaseMetricV3.CVSSV3.BaseScore > 0 {
			cve.BaseScore = item.Impact.BaseMetricV3.CVSSV3.BaseScore
			cve.BaseSeverity = item.Impact.BaseMetricV3.CVSSV3.BaseSeverity
			cve.VectorString = item.Impact.BaseMetricV3.CVSSV3.VectorString
		} else if item.Impact.BaseMetricV2.CVSSV2.BaseScore > 0 {
			cve.BaseScore = item.Impact.BaseMetricV2.CVSSV2.BaseScore
			cve.VectorString = item.Impact.BaseMetricV2.CVSSV2.VectorString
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
		for _, node := range item.Configurations.Nodes {
			for _, match := range node.CPEMatch {
				if match.Vulnerable {
					cve.CPEMatches = append(cve.CPEMatches, match.Criteria)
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
		allCVEs = append(allCVEs, cves...)

		// Rate limit to be respectful to NIST API - increased to 6 seconds
		time.Sleep(6 * time.Second)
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

/*
MAIN: CALLS NETWORK RANGE OR ACCEPTS IP RANGE AS AN ARGUMENT

TO REFRACTOR: ADD SETTINGS SCAN AND CREATION TO SEPERATE FUNCTION
CURRENT FORM LOOKS TERRIBLE
*/
func main() {

	var networkRange string
	var err error
	var config Config
	if _, err := os.Stat("settings.toml"); os.IsNotExist(err) {
		_, err = os.Create("settings.toml")
	}
	if err != nil {
		log.Fatalf("Error creating settings.toml: %s", err.Error())
	}
	configFile, err := os.Open("settings.toml")
	if err != nil {
		log.Fatalf("Error opening settings.toml %s", err.Error())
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
		fmt.Scanln(&config.Hostname)
	}
	if config.APINickname == "" {
		fmt.Print("Enter API nickname: ")
		fmt.Scanln(&config.APINickname)
	}
	if config.APIKey == "" {
		fmt.Print("Enter API key: ")
		fmt.Scanln(&config.APIKey)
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
		config.Timeout = "60s"
	}
	if config.Retries == "" {
		config.Retries = "1"
	}
	if config.Scantype == "" {
		config.Scantype = "-A"
	}
	configOut, err := toml.Marshal(config)
	if err != nil {
		log.Fatalf("Error saving settings: %s", err.Error())
	}
	if err := os.WriteFile("settings.toml", configOut, 0644); err != nil {
		log.Fatalf("Error writing settings to file: %s", err.Error())
	} else {
		fmt.Println("Configuration saved to settings.toml")
	}

	// AUTHENTICATE
	fmt.Println("Authenticating with server...")
	token, err := authenticate(config.Hostname, config.APINickname, config.APIKey)
	if err != nil {
		log.Fatalf("Authentication failed: %s", err.Error())
	}
	fmt.Println("Authentication successful")

	// BEGIN SCAN WITH SIMESTAMP, SOME SCANS CAN BE LONG
	fmt.Printf("Commencing scan of range %s at %s\n", networkRange, time.Now().Format(time.RFC1123))
	cmd := exec.Command(
		"nmap",
		config.Scantype, // default -A
		"-oX", "-",      //xml output, std-out
		"--host-timeout", config.Timeout, // default 45s
		"--max-retries", config.Retries, // default 1
		config.IPRange, // in CIDR
	)
	xmlOut, err := cmd.CombinedOutput()

	/* If the scan is performed on a device lacking permissions
	or non eth interfaces, --unpriveleged may be required */
	if err != nil && strings.Contains(strings.ToLower(string(xmlOut)), "unprivileged") {
		fmt.Println("Lacking privileges or scanning on a non-eth port. Retrying with --unprivileged")
		cmd := exec.Command(
			"nmap",
			"--unpriveleged",
			config.Scantype, // default -A
			"-oX", "-",
			"--host-timeout", config.Timeout, // default 45s
			"--max-retries", config.Retries, // default 1
			config.IPRange, // in CIDR
		)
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

	// EXPECTED FORMAT
	var apiScan APIScan
	for _, h := range scan.Hosts {
		var host APIHost
		var cpes []string

		// Addresses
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

		// HOSTNAMES, CAN BE HIDDEN
		if len(h.Hostnames) > 0 {
			host.Hostname = h.Hostnames[0].Name
		}

		// OS DETECTION, CAN BE HIDDEN
		if len(h.OS.Matches) > 0 {
			host.OS = h.OS.Matches[0].Name
			// Add OS-level CPEs
			cpes = append(cpes, h.OS.Matches[0].CPE...)
		}

		// PORTS
		for _, p := range h.Ports {
			if p.State.State == "open" {
				// service-level CPEs
				cpes = append(cpes, p.Service.CPE...)
			}
		}

		// Look up CVEs for this host based on CPEs
		lookupCVEsForHost(&host, cpes)

		apiScan.Hosts = append(apiScan.Hosts, host)
	}

	// SAVE TO EXPECTED JSON SCHEMA
	jsonOut, _ := json.MarshalIndent(apiScan, "", "  ")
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
