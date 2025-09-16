package main

import (
	"api/db"
	"context"
	"log"
	"net"
	"net/netip"
	"os"
	"time"

	authenticate "api/middleware"

	"github.com/gofiber/fiber/v3"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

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

type Host struct {
	Hostname string `json:"hostname"`
	IPv4     string `json:"ipv4"`
	IPv6     string `json:"ipv6,omitempty"`
	MAC      string `json:"mac"`
	OS       string `json:"os,omitempty"`
	CVEs     []CVE  `json:"cves,omitempty"`
}

type Server struct {
	queries *db.Queries
}

type ScanResult struct {
	Hosts []Host `json:"hosts"`
}

// @title Scan API
// @version 0.1
// @description Service for processing and storing network scan results and vulnerability data
// @host localhost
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

	app.Use(authenticate.RequireLogin)
	app.Post("/scan/submitscan", server.submitScan)

	log.Fatal(app.Listen(":8080"))
}
// submitScan godoc
// @Summary Submit network scan results
// @Description Processes and stores network scan results including device information and associated CVEs
// @Tags scan
// @Accept json
// @Produce plain
// @Param scanResult body ScanResult true "Scan results containing hosts and their vulnerabilities"
// @Success 200 {string} string "Successfully added devices and CVEs"
// @Failure 400 {string} string "Invalid request body"
// @Failure 500 {string} string "Internal server error"
// @Router /scan/submitscan [post]
func (s *Server) submitScan(c fiber.Ctx) error {
	var scanResult ScanResult
	err := c.Bind().JSON(&scanResult)
	if err != nil {
		return c.SendString(err.Error())
	}

	log.Printf("Received scan with %d hosts", len(scanResult.Hosts))
	for i, device := range scanResult.Hosts {
		log.Printf("Processing host %d: IPv4=%s, MAC=%s", i+1, device.IPv4, device.MAC)
		// Parse device network information
		ipfour, err := netip.ParseAddr(device.IPv4)
		if err != nil {
			log.Printf("Failed to parse IPv4 %s: %v", device.IPv4, err)
			continue
		}

		var ipsix netip.Addr
		if device.IPv6 != "" {
			ipsix, err = netip.ParseAddr(device.IPv6)
			if err != nil {
				log.Printf("Failed to parse IPv6 %s: %v", device.IPv6, err)
			}
		}

		// Validate MAC format but store as string
		_, err = net.ParseMAC(device.MAC)
		if err != nil {
			log.Printf("Failed to parse MAC %s: %v", device.MAC, err)
			continue
		}

		// Add device to database
		dbdev := db.AddDeviceParams{
			Column1: device.Hostname,
			Column2: ipfour,
			Column3: ipsix,
			Column4: device.MAC,
		}

		deviceID, err := s.queries.AddDevice(c, dbdev)
		if err != nil {
			log.Printf("Failed to add device %s: %v", device.MAC, err)
			continue
		}
		log.Printf("Added device with MAC %s, ID: %d", device.MAC, deviceID)

		// Process CVEs for this device
		if len(device.CVEs) > 0 {

			// Process each CVE
			for _, cve := range device.CVEs {
				// Store CVE in database
				err := s.storeCVE(c.RequestCtx(), cve)
				if err != nil {
					log.Printf("Failed to store CVE %s: %v", cve.ID, err)
					continue
				}

				// Associate CVE with device for each matching CPE
				for _, cpe := range cve.CPEMatches {
					_, err := s.queries.AddDeviceCVE(c.RequestCtx(), db.AddDeviceCVEParams{
						DeviceID:   deviceID,
						CveID:      cve.ID,
						MatchedCpe: cpe,
					})
					if err != nil {
						log.Printf("Failed to associate CVE %s with device %d: %v", cve.ID, deviceID, err)
					}
				}
			}

			log.Printf("Processed %d CVEs for device %s", len(device.CVEs), device.MAC)
		}
	}

	return c.SendString("Successfully added devices and CVEs")
}

// Helper function to store CVE data
func (s *Server) storeCVE(ctx context.Context, cve CVE) error {
	// Parse dates
	var publishedDate, modifiedDate pgtype.Timestamp

	if cve.PublishedDate != "" {
		if pd, err := time.Parse(time.RFC3339, cve.PublishedDate); err == nil {
			publishedDate = pgtype.Timestamp{Time: pd, Valid: true}
		}
	}

	if cve.ModifiedDate != "" {
		if md, err := time.Parse(time.RFC3339, cve.ModifiedDate); err == nil {
			modifiedDate = pgtype.Timestamp{Time: md, Valid: true}
		}
	}

	// Convert base score to pgtype.Numeric
	baseScore := pgtype.Numeric{}
	if cve.BaseScore > 0 {
		if err := baseScore.Scan(cve.BaseScore); err != nil {
			log.Printf("Failed to convert base score %f: %v", cve.BaseScore, err)
		}
	} else {
		// Set to null for zero values to avoid conversion errors
		baseScore = pgtype.Numeric{Valid: false}
	}

	// Convert strings to pgtype.Text
	baseSeverity := pgtype.Text{String: cve.BaseSeverity, Valid: cve.BaseSeverity != ""}
	vectorString := pgtype.Text{String: cve.VectorString, Valid: cve.VectorString != ""}

	// Ensure CPE matches is not null - use empty slice if none provided
	cpeMatches := cve.CPEMatches
	if cpeMatches == nil {
		cpeMatches = []string{}
	}

	_, err := s.queries.UpsertCVE(ctx, db.UpsertCVEParams{
		ID:            cve.ID,
		Description:   cve.Description,
		BaseScore:     baseScore,
		BaseSeverity:  baseSeverity,
		VectorString:  vectorString,
		CpeMatches:    cpeMatches,
		PublishedDate: publishedDate,
		ModifiedDate:  modifiedDate,
	})

	return err
}
