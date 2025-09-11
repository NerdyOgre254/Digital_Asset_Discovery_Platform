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

// @title Accessing the database api
// @version 0.1
// @description This is the accessing the database service
// @host localhost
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

	log.Fatal(app.Listen(":8080"))
}

// getDevices godoc
// @Summary Gets a list of all the devices
// @Description Gets a list of all the devices in json
// @Tags access
// @Produce json
// @Success 200 {object} []db.Device
// @Router /access/getdevices [get]
func (s *Server) getDevices(c fiber.Ctx) error {
	var devices []db.Device
	devices, err := s.queries.GetDevices(c)
	if err != nil {
		return err
	}

	return c.JSON(devices)
}

// getDeviceCVEs godoc
// @Summary Gets CVEs for a specific device
// @Description Gets all CVEs associated with a specific device by device ID
// @Tags access
// @Produce json
// @Param id path int true "Device ID"
// @Success 200 {array} object
// @Router /access/devices/{id}/cves [get]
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

// getVulnerableDevices godoc
// @Summary Gets devices that have any CVEs
// @Description Gets all devices that have associated vulnerabilities
// @Tags access
// @Produce json
// @Success 200 {array} object
// @Router /access/devices/vulnerable [get]
func (s *Server) getVulnerableDevices(c fiber.Ctx) error {
	stats, err := s.queries.GetDeviceVulnerabilityStats(c)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get vulnerability stats"})
	}

	return c.JSON(stats)
}

// getCVEs godoc
// @Summary Gets list of CVEs with filtering
// @Description Gets CVEs with optional severity filtering and pagination
// @Tags access
// @Produce json
// @Param severity query string false "Filter by severity (LOW, MEDIUM, HIGH, CRITICAL)"
// @Param limit query int false "Limit number of results" default(50)
// @Param offset query int false "Offset for pagination" default(0)
// @Success 200 {array} db.Cfe
// @Router /access/cves [get]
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
		cves, err = s.queries.GetHighSeverityCVEs(c, db.GetHighSeverityCVEsParams{
			Limit:  int32(limit),
			Offset: int32(offset),
		})
	}

	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get CVEs"})
	}

	return c.JSON(cves)
}

// getCVE godoc
// @Summary Gets a specific CVE by ID
// @Description Gets detailed information about a specific CVE
// @Tags access
// @Produce json
// @Param cve_id path string true "CVE ID (e.g., CVE-2023-1234)"
// @Success 200 {object} db.Cfe
// @Router /access/cves/{cve_id} [get]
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

// getCVEDevices godoc
// @Summary Gets devices affected by a specific CVE
// @Description Gets all devices that are affected by a specific CVE
// @Tags access
// @Produce json
// @Param cve_id path string true "CVE ID (e.g., CVE-2023-1234)"
// @Success 200 {array} object
// @Router /access/cves/{cve_id}/devices [get]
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

// getCVEStats godoc
// @Summary Gets CVE statistics for dashboard
// @Description Gets overall statistics about CVEs and device vulnerabilities
// @Tags access
// @Produce json
// @Success 200 {object} object
// @Router /access/cves/stats [get]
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
