package main

import (
	"api/db"
	"context"
	"encoding/json"
	"log"
	"net"
	"net/netip"
	"os"
	"strconv"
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
	Hosts      []Host                 `json:"hosts"`
	ScanName   string                 `json:"scan_name,omitempty"`
	Source     string                 `json:"source,omitempty"`
	Metadata   map[string]interface{} `json:"metadata,omitempty"`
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
	app.Get("/scan/history", server.getScanHistory)
	app.Get("/scan/history/:id", server.getScanById)
	app.Get("/scan/stats", server.getScanStats)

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

	// Create scan history record
	scanName := scanResult.ScanName
	if scanName == "" {
		scanName = "Unnamed Scan"
	}
	source := scanResult.Source
	if source == "" {
		source = "Unknown"
	}

	metadataJSON, _ := json.Marshal(scanResult.Metadata)
	scanHistory, err := s.queries.CreateScanHistory(c.RequestCtx(), db.CreateScanHistoryParams{
		ScanName:      pgtype.Text{String: scanName, Valid: true},
		ScannerSource: source,
		ScanMetadata:  metadataJSON,
	})
	if err != nil {
		log.Printf("Failed to create scan history: %v", err)
		return c.Status(500).SendString("Failed to create scan history")
	}

	log.Printf("Created scan history record with ID: %d", scanHistory.ID)

	var newDevices, updatedDevices, totalCVEs int64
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

		// Check if this was a new device or updated device
		// For simplicity, we'll count all as updated since AddDevice uses UPSERT
		updatedDevices++

		// Process CVEs for this device
		if len(device.CVEs) > 0 {

			// Process each CVE
			for _, cve := range device.CVEs {
				log.Printf("Processing CVE %s: BaseScore=%.1f, BaseSeverity=%s", cve.ID, cve.BaseScore, cve.BaseSeverity)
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
			totalCVEs += int64(len(device.CVEs))
		}
	}

	// Update scan history with final statistics
	err = s.queries.UpdateScanHistoryProgress(c.RequestCtx(), db.UpdateScanHistoryProgressParams{
		ID:             scanHistory.ID,
		TotalHosts:     int32(len(scanResult.Hosts)),
		NewDevices:     int32(newDevices),
		UpdatedDevices: int32(updatedDevices),
		TotalCves:      int32(totalCVEs),
		Status:         "completed",
	})
	if err != nil {
		log.Printf("Failed to update scan history: %v", err)
	}

	log.Printf("Scan completed. Hosts: %d, Devices: %d, CVEs: %d", len(scanResult.Hosts), updatedDevices, totalCVEs)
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
	if cve.BaseScore >= 0 {
		if err := baseScore.Scan(cve.BaseScore); err != nil {
			log.Printf("Failed to convert base score %f: %v", cve.BaseScore, err)
			// If conversion fails, set as invalid rather than leaving in unknown state
			baseScore = pgtype.Numeric{Valid: false}
		}
	} else {
		// Only set to null for negative values (invalid scores)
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

// getScanHistory godoc
// @Summary Get scan history
// @Description Retrieves paginated list of scan history records
// @Tags scan
// @Accept json
// @Produce json
// @Param limit query int false "Number of records to return" default(50)
// @Param offset query int false "Number of records to skip" default(0)
// @Success 200 {array} db.ScanHistory "List of scan history records"
// @Failure 500 {string} string "Internal server error"
// @Router /scan/history [get]
func (s *Server) getScanHistory(c fiber.Ctx) error {
	limit, _ := strconv.Atoi(c.Query("limit", "50"))
	offset, _ := strconv.Atoi(c.Query("offset", "0"))

	scans, err := s.queries.ListScanHistory(c.RequestCtx(), db.ListScanHistoryParams{
		Limit:  int32(limit),
		Offset: int32(offset),
	})
	if err != nil {
		log.Printf("Failed to get scan history: %v", err)
		return c.Status(500).SendString("Failed to get scan history")
	}

	return c.JSON(scans)
}

// getScanById godoc
// @Summary Get scan by ID
// @Description Retrieves a specific scan history record by ID
// @Tags scan
// @Accept json
// @Produce json
// @Param id path int true "Scan ID"
// @Success 200 {object} db.ScanHistory "Scan history record"
// @Failure 400 {string} string "Invalid scan ID"
// @Failure 404 {string} string "Scan not found"
// @Failure 500 {string} string "Internal server error"
// @Router /scan/history/{id} [get]
func (s *Server) getScanById(c fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(400).SendString("Invalid scan ID")
	}

	scan, err := s.queries.GetScanHistory(c.RequestCtx(), id)
	if err != nil {
		log.Printf("Failed to get scan by ID %d: %v", id, err)
		return c.Status(404).SendString("Scan not found")
	}

	return c.JSON(scan)
}

// getScanStats godoc
// @Summary Get scan statistics
// @Description Retrieves overall statistics about all scans
// @Tags scan
// @Accept json
// @Produce json
// @Success 200 {object} db.GetScanStatsRow "Scan statistics"
// @Failure 500 {string} string "Internal server error"
// @Router /scan/stats [get]
func (s *Server) getScanStats(c fiber.Ctx) error {
	stats, err := s.queries.GetScanStats(c.RequestCtx())
	if err != nil {
		log.Printf("Failed to get scan stats: %v", err)
		return c.Status(500).SendString("Failed to get scan stats")
	}

	return c.JSON(stats)
}
