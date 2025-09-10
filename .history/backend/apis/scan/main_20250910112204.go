package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"strings"

	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/cors"
)

// Keep the latest scan in memory so /scan/devices has data without a DB
var lastScan *APIScan

func main() {
	app := fiber.New()

	// CORS: simple default (no typed config fields to fight)
	app.Use(cors.New())

	// Health
	app.Get("/health", func(c fiber.Ctx) error { return c.SendString("ok") })

	// Start a scan (Expo calls this)
	app.Post("/scan/start", startScanHandler)

	// Return latest results
	app.Get("/scan/devices", func(c fiber.Ctx) error {
		if lastScan == nil {
			return c.JSON(APIScan{Hosts: []APIHost{}})
		}
		return c.JSON(lastScan)
	})

	log.Println("Starting scan service on :8080")
	log.Fatal(app.Listen(":8080"))
}

func startScanHandler(c fiber.Ctx) error {
	var req struct {
		FirstIP string   `json:"first_ip"`
		LastIP  string   `json:"last_ip"`
		Mode    ScanMode `json:"mode"` // optional: "quick" (default) or "full"
	}
	if err := c.Bind().JSON(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).SendString("invalid body: " + err.Error())
	}
	if req.Mode == "" {
		req.Mode = ModeQuick
	}

	// Build target
	var target string
	switch {
	case req.FirstIP != "" && req.LastIP != "":
		target = fmt.Sprintf("%s-%s", req.FirstIP, req.LastIP)
	case req.FirstIP != "":
		target = req.FirstIP
	default:
		return c.Status(fiber.StatusBadRequest).SendString("provide first_ip (and optionally last_ip)")
	}

	// Time-box the scan to avoid mobile request drops
	ctx, cancel := context.WithTimeout(context.Background(), defaultTimeout(req.Mode))
	defer cancel()

	scan, err := RunScan(ctx, target, req.Mode)
	if err != nil {
		if errors.Is(err, context.DeadlineExceeded) || containsFold(err.Error(), "timed out") {
			return c.Status(fiber.StatusGatewayTimeout).SendString("scan timed out — try quick mode or a smaller range")
		}
		return c.Status(fiber.StatusInternalServerError).SendString(err.Error())
	}

	lastScan = scan
	return c.JSON(scan)
}

func containsFold(s, sub string) bool {
	return strings.Contains(strings.ToLower(s), strings.ToLower(sub))
}
