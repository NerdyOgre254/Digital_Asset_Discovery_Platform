package main

import (
	"api/db"
	authenticate "api/middleware"
	"context"
	"log"
	"os"
	"strconv"

	"github.com/gofiber/fiber/v3"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Server struct {
	queries *db.Queries
}

type DeviceCVEResponse struct {
	ID            int64   `json:"id"`
	DeviceID      int64   `json:"device_id"`
	CveID         string  `json:"cve_id"`
	MatchedCpe    string  `json:"matched_cpe"`
	DetectedAt    string  `json:"detected_at,omitempty"`
	Description   string  `json:"description"`
	BaseScore     float64 `json:"base_score"`
	BaseSeverity  string  `json:"base_severity"`
	VectorString  string  `json:"vector_string,omitempty"`
	PublishedDate string  `json:"published_date,omitempty"`
}

// @host localhost.
func main() {
	pgctx := context.Background()
	log.Println("Starting access service on :8080")
	app := fiber.New()

	conn, err := pgxpool.New(pgctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal("Could not connect to db")
	}
	defer conn.Close()
	server := &Server{db.New(conn)}
	app.Use(authenticate.RequireLogin)

	// Device endpoints
	app.Get("/access/getdevices", server.getDevices)
	app.Get("/access/devices/:id/cves", server.getDeviceCVEs)
	app.Get("/access/devices/vulnerable", server.getVulnerableDevices)

	// CVE endpoints
	app.Get("/access/cves", server.getCVEs)
	app.Get("/access/cves/:cve_id", server.getCVE)
	app.Get("/access/cves/:cve_id/devices", server.getCVEDevices)
	app.Get("/access/cves/stats", server.getCVEStats)

	if err := app.Listen(":8080"); err != nil {
		log.Printf("Failed to start server: %v", err)
	}
}

// @Router /access/getdevices [get].
func (s *Server) getDevices(c fiber.Ctx) error {
	devices, err := s.queries.GetDevicesWithCVECounts(c)
	if err != nil {
		return err
	}

	return c.JSON(devices)
}

// @Router /access/devices/{id}/cves [get].
func (s *Server) getDeviceCVEs(c fiber.Ctx) error {
	deviceID, err := strconv.ParseInt(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid device ID"})
	}

	cves, err := s.queries.GetDeviceCVEs(c, deviceID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get device CVEs"})
	}

	// Convert pgtype fields to JSON-friendly types
	response := make([]DeviceCVEResponse, len(cves))
	for i, cve := range cves {
		response[i] = DeviceCVEResponse{
			ID:            cve.ID,
			DeviceID:      cve.DeviceID,
			CveID:         cve.CveID,
			MatchedCpe:    cve.MatchedCpe,
			Description:   cve.Description,
			BaseScore:     0,
			BaseSeverity:  "",
			VectorString:  "",
			DetectedAt:    "",
			PublishedDate: "",
		}

		// Convert BaseScore (pgtype.Numeric to float64)
		if cve.BaseScore.Valid {
			if val, err := cve.BaseScore.Float64Value(); err == nil {
				response[i].BaseScore = val.Float64
			}
		}

		// Convert BaseSeverity (pgtype.Text to string)
		if cve.BaseSeverity.Valid {
			response[i].BaseSeverity = cve.BaseSeverity.String
		}

		// Convert VectorString (pgtype.Text to string)
		if cve.VectorString.Valid {
			response[i].VectorString = cve.VectorString.String
		}

		// Convert DetectedAt (pgtype.Timestamp to string)
		if cve.DetectedAt.Valid {
			response[i].DetectedAt = cve.DetectedAt.Time.Format("2006-01-02T15:04:05Z")
		}

		// Convert PublishedDate (pgtype.Timestamp to string)
		if cve.PublishedDate.Valid {
			response[i].PublishedDate = cve.PublishedDate.Time.Format("2006-01-02T15:04:05Z")
		}
	}

	return c.JSON(response)
}

// @Router /access/devices/vulnerable [get].
func (s *Server) getVulnerableDevices(c fiber.Ctx) error {
	stats, err := s.queries.GetDeviceVulnerabilityStats(c)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get vulnerability stats"})
	}

	return c.JSON(stats)
}

// @Router /access/cves [get].
func (s *Server) getCVEs(c fiber.Ctx) error {
	severity := c.Query("severity")
	limitStr := c.Query("limit", "50")
	offsetStr := c.Query("offset", "0")

	limit, err := strconv.ParseInt(limitStr, 10, 32)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid limit parameter"})
	}

	offset, err := strconv.ParseInt(offsetStr, 10, 32)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid offset parameter"})
	}

	var cves []db.Cfe
	if severity != "" {
		cves, err = s.queries.GetCVEsBySeverity(c, db.GetCVEsBySeverityParams{
			BaseSeverity: pgtype.Text{String: severity, Valid: true},
			Limit:        int32(limit),
			Offset:       int32(offset),
		})
	} else {
		cves, err = s.queries.GetAllCVEs(c, db.GetAllCVEsParams{
			Limit:  int32(limit),
			Offset: int32(offset),
		})
	}

	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get CVEs"})
	}

	return c.JSON(cves)
}

// @Router /access/cves/{cve_id} [get].
func (s *Server) getCVE(c fiber.Ctx) error {
	cveID := c.Params("cve_id")
	if cveID == "" {
		return c.Status(400).JSON(fiber.Map{"error": "CVE ID is required"})
	}

	cve, err := s.queries.GetCVE(c, cveID)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "CVE not found"})
	}

	return c.JSON(cve)
}

// @Router /access/cves/{cve_id}/devices [get].
func (s *Server) getCVEDevices(c fiber.Ctx) error {
	cveID := c.Params("cve_id")
	if cveID == "" {
		return c.Status(400).JSON(fiber.Map{"error": "CVE ID is required"})
	}

	devices, err := s.queries.GetDevicesWithCVE(c, cveID)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get devices for CVE"})
	}

	return c.JSON(devices)
}

// @Router /access/cves/stats [get].
func (s *Server) getCVEStats(c fiber.Ctx) error {
	cveStats, err := s.queries.GetCVEStats(c)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get CVE statistics"})
	}

	deviceStats, err := s.queries.GetDeviceVulnerabilityStats(c)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get device vulnerability statistics"})
	}

	stats := fiber.Map{
		"cve_stats":    cveStats,
		"device_stats": deviceStats,
	}

	return c.JSON(stats)
}
