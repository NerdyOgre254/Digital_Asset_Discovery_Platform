package main

import (
	"api/db"
	"context"
	"log"
	"net"
	"net/netip"
	"os"

	"github.com/gofiber/fiber/v3"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Server struct {
	queries *db.Queries
}

type ScanResult struct {
	Hosts []APIHost `json:"hosts"`
}

func main() {
	app := fiber.New()
	pgctx := context.Background()
	log.Println("Starting scan service on :8080")

	conn, err := pgxpool.New(pgctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal("Could not connect to db")
	}
	defer conn.Close()
	server := &Server{db.New(conn)}

	// Endpoints
	app.Post("/scan/submitscan", server.submitScan) // scanner binary can still POST here
	app.Get("/scan/devices", server.getDevices)     // fetch saved results
	app.Post("/scan/start", server.startScan)       // new: trigger a scan directly

	log.Fatal(app.Listen(":8080"))
}

// --- Handlers ---

func (s *Server) submitScan(c fiber.Ctx) error {
	var scanResult ScanResult
	if err := c.Bind().JSON(&scanResult); err != nil {
		return c.Status(400).SendString(err.Error())
	}
	for _, device := range scanResult.Hosts {
		ipfour, _ := netip.ParseAddr(device.IPv4)
		ipsix, _ := netip.ParseAddr(device.IPv6)
		mac, _ := net.ParseMAC(device.MAC)

		dbdev := db.AddDeviceParams{
			Column1: device.Hostname,
			Column2: ipfour,
			Column3: ipsix,
			Column4: mac,
			Column5: nil,
		}
		s.queries.AddDevice(context.Background(), dbdev)
		log.Printf("Adding device with mac %s", mac)
	}
	return c.SendString("Successfully added devices")
}

func (s *Server) getDevices(c fiber.Ctx) error {
	devs, err := s.queries.GetDevices(context.Background())
	if err != nil {
		return c.Status(500).SendString(err.Error())
	}
	out := ScanResult{Hosts: make([]APIHost, 0, len(devs))}
	for _, d := range devs {
		host := APIHost{
			Hostname: d.Hostname.String,
			IPv4:     addrStr(d.Ipfour),
			IPv6:     addrStr(d.Ipsix),
			MAC:      d.Mac.String,
		}
		out.Hosts = append(out.Hosts, host)
	}
	return c.JSON(out)
}

func (s *Server) startScan(c fiber.Ctx) error {
	var req struct {
		FirstIP string `json:"first_ip"`
		LastIP  string `json:"last_ip"`
	}
	if err := c.Bind().JSON(&req); err != nil {
		return c.Status(400).SendString("invalid body")
	}

	// Build scan range
	networkRange := req.FirstIP
	if req.LastIP != "" {
		networkRange = req.FirstIP + "-" + req.LastIP
	}

	// Run nmap scan
	scan, err := RunScan(networkRange)
	if err != nil {
		return c.Status(500).SendString(err.Error())
	}

	// Save to DB
	for _, device := range scan.Hosts {
		ipfour, _ := netip.ParseAddr(device.IPv4)
		ipsix, _ := netip.ParseAddr(device.IPv6)
		mac, _ := net.ParseMAC(device.MAC)

		dbdev := db.AddDeviceParams{
			Column1: device.Hostname,
			Column2: ipfour,
			Column3: ipsix,
			Column4: mac,
			Column5: nil,
		}
		s.queries.AddDevice(context.Background(), dbdev)
	}

	// Return JSON of this scan
	return c.JSON(scan)
}

// --- Helper ---
func addrStr(a *netip.Addr) string {
	if a == nil {
		return ""
	}
	return a.String()
}
