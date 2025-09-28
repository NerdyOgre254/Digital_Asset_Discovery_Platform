package main

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"log"
	"net/url"
	"os"

	"api/db"
	authenticate "api/middleware"

	"github.com/amacneil/dbmate/v2/pkg/dbmate"
	_ "github.com/amacneil/dbmate/v2/pkg/driver/postgres"
	"github.com/gofiber/fiber/v3"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"
)

type Server struct {
	queries *db.Queries
}

// generateSecurePassword generates a cryptographically secure random password.
func generateSecurePassword(length int) (string, error) {
	bytes := make([]byte, length)
	_, err := rand.Read(bytes)
	if err != nil {
		return "", err
	}
	return base64.URLEncoding.EncodeToString(bytes)[:length], nil
}

// @host localhost.
func main() {
	app := fiber.New()

	// Postgresql connection pool setup
	pgctx := context.Background()
	conn, err := pgxpool.New(pgctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal("Could not connect to db")
	}
	defer conn.Close()

	// Store the connection pool in a globally acessable object, its thread safe.
	server := &Server{db.New(conn)}

	app.Post("/setup/createdb", server.CreateDB)
	app.Get("/setup/doesexist", server.DoesExist)
	app.Use(authenticate.RequireLogin)
	app.Post("/setup/ceateuser", server.CreateNewUser)
	app.Post("/setup/createapiuser", server.createAPIUser)

	// Always apply pending database migrations on startup
	log.Println("Checking for pending database migrations...")
	u, _ := url.Parse(os.Getenv("DATABASE_URL"))
	newdb := dbmate.New(u)
	newdb.MigrationsDir = []string{"/api/db/migrations"}
	err = newdb.CreateAndMigrate()
	if err != nil {
		log.Printf("Error applying database migrations: %v", err)
		return
	}
	log.Println("Database migrations check complete")

	if err := app.Listen(":8080"); err != nil {
		log.Printf("Failed to start server: %v", err)
	}
}

// @Router /setup/createdb [post].
func (s *Server) CreateDB(c fiber.Ctx) error {
	// Note: Database migrations are now handled automatically on startup
	// This endpoint now focuses solely on creating the first admin user

	// Setup default admin user
	password := c.FormValue("password") // TODO validate its good.

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return c.SendStatus(fiber.StatusInternalServerError)
	}

	username := c.FormValue("username")
	user, err := s.queries.CreateUser(c, db.CreateUserParams{Username: username, Password: string(hashedPassword)})
	if err != nil {
		return c.SendStatus(fiber.StatusInternalServerError)
	}
	_, err = s.queries.MakeAdmin(c, db.MakeAdminParams{UserID: user.ID, AssignedBy: pgtype.Int8{Int64: -1, Valid: true}})
	if err != nil {
		return c.SendStatus(fiber.StatusInternalServerError)
	}

	return c.SendString("Success")
}

// @Router /setup/doesexist [get].
func (s *Server) DoesExist(c fiber.Ctx) error {
	exists, err := s.queries.IsSetup(c)
	if err != nil {
		log.Printf("DoesExist: %s", err.Error())
		return c.SendString("False")
	}
	if exists {
		return c.SendString("True")
	}
	return c.SendString("False")
}

// @Router /setup/ceateuser [post].
func (s *Server) CreateNewUser(c fiber.Ctx) error {
	log.Panicln("hi")
	userName := c.FormValue("Username")
	password := c.FormValue("Password")
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return c.SendString("Error creating user, password invalid")
	}

	_, err = s.queries.CreateUser(c, db.CreateUserParams{
		Username: userName,
		Password: string(hashedPassword),
	})
	if err != nil {
		return c.SendString("Error creating user, db rejected")
	}
	return c.SendString("Success")
}

// @Router /setup/createapiuser [post].
func (s *Server) createAPIUser(c fiber.Ctx) error {
	nickname := c.FormValue("nickname")

	if nickname == "" {
		c.Status(fiber.StatusBadRequest)
		return c.JSON(map[string]interface{}{
			"Success": false,
			"Error":   "Failed to create API user - need a nickname",
		})
	}

	// Generate a secure random password
	password, err := generateSecurePassword(32)
	if err != nil {
		c.Status(fiber.StatusInternalServerError)
		return c.JSON(map[string]interface{}{
			"Success": false,
			"Error":   "Failed to generate secure password",
		})
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		c.Status(fiber.StatusInternalServerError)
		return c.JSON(map[string]interface{}{
			"Success": false,
			"Error":   "Failed to hash password",
		})
	}

	apiUser, err := s.queries.CreateAPIUser(c.RequestCtx(), db.CreateAPIUserParams{
		Nickname: nickname,
		Password: string(hashedPassword),
	})
	if err != nil {
		c.Status(fiber.StatusBadRequest)
		return c.JSON(map[string]interface{}{
			"Success": false,
			"Error":   "Failed to create API user - nickname may already exist",
		})
	}

	return c.JSON(map[string]interface{}{
		"success":  true,
		"message":  "API user created successfully",
		"id":       apiUser.ID,
		"nickname": apiUser.Nickname,
		"password": password,
	})
}
