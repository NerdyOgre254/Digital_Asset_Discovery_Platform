package main

import (
	"encoding/xml"
	"fmt"
	"os/exec"
	"strings"
)

// --- XML Parse Structs ---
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

func RunScan(networkRange string) (*APIScan, error) {
	cmd := exec.Command("nmap", "-A", "-oX", "-", networkRange)
	xmlOut, err := cmd.CombinedOutput()

	if err != nil && strings.Contains(strings.ToLower(string(xmlOut)), "unprivileged") {
		cmd = exec.Command("nmap", "--unprivileged", "-A", "-oX", "-", networkRange)
		xmlOut, err = cmd.CombinedOutput()
	}
	if err != nil {
		return nil, fmt.Errorf("nmap scan error: %w", err)
	}

	var scan NmapRun
	if err := xml.Unmarshal(xmlOut, &scan); err != nil {
		return nil, fmt.Errorf("parse error: %w", err)
	}

	var apiScan APIScan
	for _, h := range scan.Hosts {
		var host APIHost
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
		if len(h.Hostnames) > 0 {
			host.Hostname = h.Hostnames[0].Name
		}
		if len(h.OS.Matches) > 0 {
			host.OS = h.OS.Matches[0].Name
		}
		for _, p := range h.Ports {
			if p.State.State == "open" {
				host.Ports = append(host.Ports, fmt.Sprintf("%s/%s (%s)", p.PortID, p.Proto, p.Service.Name))
			}
		}
		apiScan.Hosts = append(apiScan.Hosts, host)
	}

	return &apiScan, nil
}
