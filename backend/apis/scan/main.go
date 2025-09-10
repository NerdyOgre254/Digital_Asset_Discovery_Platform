package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"strings"
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/cors"
)

var lastScan *APIScan
var (
	history      []*APIScan
	nextScanID   = 1
	historyLimit = 20
)

func main() {
	app := fiber.New()
	app.Use(cors.New())

	app.Get("/health", func(c fiber.Ctx) error { return c.SendString("ok") })

	app.Post("/scan/start", startScanHandler)

	app.Get("/scan/devices", func(c fiber.Ctx) error {
		if lastScan == nil {
			return c.JSON(APIScan{Hosts: []APIHost{}})
		}
		return c.JSON(lastScan)
	})

	app.Get("/scan/history", func(c fiber.Ctx) error {
		type summary struct {
			ID       int       `json:"id"`
			Target   string    `json:"target"`
			Mode     ScanMode  `json:"mode"`
			Started  time.Time `json:"started"`
			Finished time.Time `json:"finished"`
			Count    int       `json:"count"`
		}
		out := make([]summary, 0, len(history))
		for _, s := range history {
			out = append(out, summary{
				ID: s.ID, Target: s.Target, Mode: s.Mode,
				Started: s.Started, Finished: s.Finished,
				Count: len(s.Hosts),
			})
		}
		return c.JSON(out)
	})

	app.Get("/scan/result/:id", func(c fiber.Ctx) error {
		var id int
		if _, err := fmt.Sscanf(c.Params("id"), "%d", &id); err != nil {
			return c.Status(fiber.StatusBadRequest).SendString("invalid id")
		}
		for _, s := range history {
			if s.ID == id {
				return c.JSON(s)
			}
		}
		return c.Status(fiber.StatusNotFound).SendString("not found")
	})

	log.Println("Starting scan service on :8080")
	log.Fatal(app.Listen(":8080"))
}

func startScanHandler(c fiber.Ctx) error {
	var req struct {
		FirstIP string   `json:"first_ip"`
		LastIP  string   `json:"last_ip"`
		Mode    ScanMode `json:"mode"`
	}
	if err := c.Bind().JSON(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).SendString("invalid body: " + err.Error())
	}
	if req.Mode == "" {
		req.Mode = ModeQuick
	}

	var target string
	switch {
	case req.FirstIP != "" && req.LastIP != "":
		target = fmt.Sprintf("%s-%s", req.FirstIP, req.LastIP)
	case req.FirstIP != "":
		target = req.FirstIP
	default:
		return c.Status(fiber.StatusBadRequest).SendString("provide first_ip (and optionally last_ip)")
	}

	ctx, cancel := context.WithTimeout(context.Background(), defaultTimeout(req.Mode))
	defer cancel()

	started := time.Now()
	scan, err := RunScan(ctx, target, req.Mode)
	if err != nil {
		if errors.Is(err, context.DeadlineExceeded) || containsFold(err.Error(), "timed out") {
			return c.Status(fiber.StatusGatewayTimeout).SendString("scan timed out — try quick mode or a smaller range")
		}
		return c.Status(fiber.StatusInternalServerError).SendString(err.Error())
	}

	scan.ID = nextScanID
	nextScanID++
	scan.Target = target
	scan.Mode = req.Mode
	scan.Started = started
	scan.Finished = time.Now()

	lastScan = scan
	history = append([]*APIScan{scan}, history...)
	if len(history) > historyLimit {
		history = history[:historyLimit]
	}

	return c.JSON(scan)
}

func containsFold(s, sub string) bool {
	return strings.Contains(strings.ToLower(s), strings.ToLower(sub))
}
