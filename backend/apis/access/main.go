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

	return c.JSON(cves)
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
