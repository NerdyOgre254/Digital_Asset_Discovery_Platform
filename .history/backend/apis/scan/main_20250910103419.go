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

type Host struct {
	Hostname string   `json:"hostname"`
	IPv4     string   `json:"ipv4"`
	IPv6     string   `json:"ipv6,omitempty"`
	MAC      string   `json:"mac"`
	OS       string   `json:"os,omitempty"`
	Ports    []string `json:"ports,omitempty"`
}

type Server struct {
	queries *db.Queries
}

type ScanResult struct {
	Hosts []Host `json:"hosts"`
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

	//Disabling for now, Will create endpoint for api keys so we can give that to the scanner in future
	//app.Use(authenticate.RequireLogin)
	app.Post("/scan/submitscan", server.submitScan)
	app.Get("/scan/devices", server.getDevices)
	app.Get("/scan/", server.getDevices)
	log.Fatal(app.Listen(":8080"))
}
func (s *Server) submitScan(c fiber.Ctx) error {
	var scanResult ScanResult
	if err := c.Bind().JSON(&scanResult); err != nil {
		return c.SendString(err.Error())
	}

	for _, device := range scanResult.Hosts {
		ipfour, err := netip.ParseAddr(device.IPv4)
		if err != nil {
			c.SendString(err.Error())
		}
		ipsix, err := netip.ParseAddr(device.IPv6)
		if err != nil {
			c.SendString(err.Error())
		}
		mac, err := net.ParseMAC(device.MAC)
		if err != nil {
			c.SendString(err.Error())
		}

		//sqlc could not generate column names, I'll fix this later
		//TODO, add the other info like os, ports, into the details field (Column5 for now)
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
		return c.Status(fiber.StatusInternalServerError).SendString(err.Error())
	}

	out := ScanResult{Hosts: make([]Host, 0, len(devs))}
	for _, d := range devs {
		host := Host{
			Hostname: d.Hostname.String,
			IPv4:     addrStr(d.Ipfour),
			IPv6:     addrStr(d.Ipsix),
			MAC:      d.Mac.String,
		}
		out.Hosts = append(out.Hosts, host)
	}

	return c.JSON(out)
}

func addrStr(a *netip.Addr) string {
	if a == nil {
		return ""
	}
	return a.String()
}
