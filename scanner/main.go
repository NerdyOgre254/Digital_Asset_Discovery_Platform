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
	Name string `xml:"name,attr"`
}

type OS struct {
	Matches []OSMatch `xml:"osmatch"`
}

type OSMatch struct {
	Name     string `xml:"name,attr"`
	Accuracy string `xml:"accuracy,attr"`
}

// EXPECTED JSON OUTPUT
type APIHost struct {
	Hostname string   `json:"hostname"`
	IPv4     string   `json:"ipv4"`
	IPv6     string   `json:"ipv6,omitempty"`
	MAC      string   `json:"mac,omitempty"`
	OS       string   `json:"os,omitempty"`
	Ports    []string `json:"ports,omitempty"`
}

type APIScan struct {
	Hosts []APIHost `json:"hosts"`
}

// Potential fix for windows ip mapping issues
func maskToCIDR(mask net.IPMask) int {
	ones, _ := mask.Size()
	return ones
}

// We can add things like scan type and how often to scan etc...
type Config struct {
	Version  int
	Hostname string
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

			networkIP := ipnet.IP.Mask(ipnet.Mask)
			return fmt.Sprintf("%s/%d", networkIP.String(), maskToCIDR(ipnet.Mask)), nil
		}
	}

	return "", fmt.Errorf("no active network found")
}

// MAIN: CALLS NETWORK RANGE OR ACCEPTS IP RANGE AS AN ARGUMENT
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
	configOut, err := toml.Marshal(config)
	if err != nil {
		log.Fatalf("Error saving settings: %s", err.Error())
	}
	if err := os.WriteFile("settings.toml", configOut, 0644); err != nil {
		log.Fatalf("Error writing settings to file: %s", err.Error())
	}
	fmt.Println("Configuration saved to settings.toml")

	/* Allows the range to be passed as an argument, otherwise
	determines one via known adapter */
	if len(os.Args) > 1 {
		networkRange = os.Args[1]
	} else {
		networkRange, err = getNetworkRange()
		if err != nil {
			fmt.Println("Error detecting subnet:", err)
			os.Exit(1)
		}
	}

	// BEGIN SCAN WITH SIMESTAMP, SOME SCANS CAN BE LONG
	fmt.Println("Beginning scan at", time.Now())
	cmd := exec.Command("nmap", "-A", "-oX", "-", networkRange)
	xmlOut, err := cmd.CombinedOutput()

	/* If the scan is performed on a device lacking permissions
	or non eth interfaces, --unpriveleged may be required */
	if err != nil && strings.Contains(strings.ToLower(string(xmlOut)), "unprivileged") {
		fmt.Println("Lacking privileges or scanning on a non-eth port. Retrying with --unprivileged")
		cmd = exec.Command("nmap", "--unprivileged", "-A", "-oX", "-", networkRange)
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
		}

		// PORTS
		for _, p := range h.Ports {
			if p.State.State == "open" {
				host.Ports = append(host.Ports, fmt.Sprintf("%s/%s (%s)", p.PortID, p.Proto, p.Service.Name))
			}
		}

		apiScan.Hosts = append(apiScan.Hosts, host)
	}

	// SAVE TO EXPECTED JSON SCHEMA
	jsonOut, _ := json.MarshalIndent(apiScan, "", "  ")
	request, err := http.NewRequest("POST", config.Hostname+"/scan/submitscan", bytes.NewReader(jsonOut))
	if err != nil {
		log.Fatalf("Error making scan result request: %s", err.Error())
	}
	request.Header.Add("Content-Type", "application/json")
	httpClient := &http.Client{}
	response, err := httpClient.Do(request)
	if err != nil {
		log.Fatalf("Error submitting scan results: %s", err.Error())
	}
	defer response.Body.Close()
	if response.StatusCode != 200 {
		log.Fatalf("Server did not accept scan submition, Status: %s", response.Status)
	}

	fmt.Println("Scan submitted")
}
