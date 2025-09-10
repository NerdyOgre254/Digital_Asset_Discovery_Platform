package main

import (
	"context"
	"encoding/xml"
	"fmt"
	"os/exec"
	"strings"
	"time"
)

// ---------- Nmap XML structs ----------

type nmapRun struct {
	XMLName xml.Name `xml:"nmaprun"`
	Hosts   []host   `xml:"host"`
}

type host struct {
	Addresses []address  `xml:"address"`
	Hostnames []hostname `xml:"hostnames>hostname"`
	Ports     []portInfo `xml:"ports>port"`
	OS        osBlock    `xml:"os"`
}

type address struct {
	Addr string `xml:"addr,attr"`
	Type string `xml:"addrtype,attr"`
}

type hostname struct {
	Name string `xml:"name,attr"`
	Type string `xml:"type,attr"`
}

type portInfo struct {
	PortID  string  `xml:"portid,attr"`
	Proto   string  `xml:"protocol,attr"`
	State   state   `xml:"state"`
	Service service `xml:"service"`
}

type state struct {
	State string `xml:"state,attr"`
}

type service struct {
	Name string `xml:"name,attr"`
}

type osBlock struct {
	Matches []osMatch `xml:"osmatch"`
}

type osMatch struct {
	Name     string `xml:"name,attr"`
	Accuracy string `xml:"accuracy,attr"`
}

// ---------- API structs ----------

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

// ---------- Scan modes & defaults ----------

type ScanMode string

const (
	ModeQuick ScanMode = "quick" // fast: fewer ports, no DNS/OS detection
	ModeFull  ScanMode = "full"  // thorough: slower (similar to -A)
)

func defaultTimeout(mode ScanMode) time.Duration {
	if mode == ModeFull {
		return 2 * time.Minute
	}
	return 25 * time.Second
}

// ---------- Scanner ----------

// RunScan executes nmap for the given target/range and returns parsed results.
// The context controls total time (we recommend defaultTimeout(mode)).
func RunScan(ctx context.Context, target string, mode ScanMode) (*APIScan, error) {
	var args []string
	if mode == ModeFull {
		// Thorough (can be slow)
		args = []string{"-A", "-T3", "-oX", "-", target}
	} else {
		// Quick: fast and less likely to time out over mobile
		args = []string{"-n", "-F", "-T4", "--max-retries", "1", "--host-timeout", "10s", "-Pn", "-oX", "-", target}
	}

	cmd := exec.CommandContext(ctx, "nmap", args...)
	xmlOut, err := cmd.CombinedOutput()

	// Fallback if privileges cause issues
	if err != nil && strings.Contains(strings.ToLower(string(xmlOut)), "unprivileged") {
		cmd = exec.CommandContext(ctx, "nmap", append([]string{"--unprivileged"}, args...)...)
		xmlOut, err = cmd.CombinedOutput()
	}
	if err != nil {
		if ctx.Err() == context.DeadlineExceeded {
			return nil, fmt.Errorf("scan timed out")
		}
		return nil, fmt.Errorf("nmap scan error: %w", err)
	}

	var scanXML nmapRun
	if err := xml.Unmarshal(xmlOut, &scanXML); err != nil {
		return nil, fmt.Errorf("parse error: %w", err)
	}

	var scan APIScan
	for _, h := range scanXML.Hosts {
		var out APIHost
		for _, a := range h.Addresses {
			switch a.Type {
			case "ipv4":
				out.IPv4 = a.Addr
			case "ipv6":
				out.IPv6 = a.Addr
			case "mac":
				out.MAC = a.Addr
			}
		}
		if len(h.Hostnames) > 0 {
			out.Hostname = h.Hostnames[0].Name
		}
		if len(h.OS.Matches) > 0 {
			out.OS = h.OS.Matches[0].Name
		}
		for _, p := range h.Ports {
			if p.State.State == "open" {
				out.Ports = append(out.Ports, fmt.Sprintf("%s/%s (%s)", p.PortID, p.Proto, p.Service.Name))
			}
		}
		scan.Hosts = append(scan.Hosts, out)
	}

	return &scan, nil
}
