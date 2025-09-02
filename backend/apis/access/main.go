package main

import (
	"api/db"
	authenticate "api/middleware"
	"context"
	"log"
	"os"

	"github.com/gofiber/fiber/v3"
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
	app.Get("/access/getdevices", server.getDevices)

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
