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

// generateSecurePassword generates a cryptographically secure random password
func generateSecurePassword(length int) (string, error) {
	bytes := make([]byte, length)
	_, err := rand.Read(bytes)
	if err != nil {
		return "", err
	}
	return base64.URLEncoding.EncodeToString(bytes)[:length], nil
}

// @title Setup API
// @version 0.1
// @description Only used to setup the app, so far just the database
// @host localhost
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
	// Auto-apply database migrations if tables don't exist yet
	_, err = server.queries.IsSetup(context.Background())
	if err != nil {
		log.Printf("Setup query returned: " + err.Error())
		// If we can't check setup status (likely because tables don't exist), run migrations
		u, _ := url.Parse(os.Getenv("DATABASE_URL"))
		newdb := dbmate.New(u)
		newdb.MigrationsDir = []string{"/api/db/migrations"}
		err := newdb.CreateAndMigrate()
		if err != nil {
			log.Fatal("Error applying database patches")
		}
	}

	log.Fatal(app.Listen(":8080"))
}

// CreateDB godoc
// @Summary Creates the main database
// @Description Creates the main database and applies any changes made to the schema if the db already exists
// @Tags setup
// @Accept application/x-www-form-urlencoded
// @Produce plain
// @Param username formData string true "Username: For the initial admin acc"
// @Param password formData string true "Password: For the initial admin acc"
// @Success 200 {string} string "Success"
// @Failure 500 {string} string "Some error"
// @Router /setup/createdb [post]
func (s *Server) CreateDB(c fiber.Ctx) error {
	u, _ := url.Parse(os.Getenv("DATABASE_URL"))
	newdb := dbmate.New(u)
	newdb.MigrationsDir = []string{"/api/db/migrations"}
	err := newdb.CreateAndMigrate()
	if err != nil {
		return c.SendString(err.Error())
	}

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

// DoesExist godoc
// @Summary Checks if database is already setup
// @Description Returns whether the database has been initialized and is ready to use
// @Tags setup
// @Produce plain
// @Success 200 {string} string "True or False"
// @Router /setup/doesexist [get]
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

// CreateNewUser godoc
// @Summary Creates a new non admin user
// @Description Creates a new user with no permissions
// @Accept application/x-www-form-urlencoded
// @Produce plain
// @Param username formData string true "Username: For the new user"
// @Param password formData string true "Password: For the new user"
// @Success 200 {string} string "Success"
// @Failure 500 {string} string "Some error"
// @Router /setup/ceateuser [post]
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

// createAPIUser godoc
// @Summary Creates a new API user
// @Description Creates a new API user with auto-generated secure password for programmatic access
// @Tags setup
// @Accept application/x-www-form-urlencoded
// @Produce json
// @Param nickname formData string true "Nickname for the API user"
// @Success 200 {object} map[string]interface{} "API user creation response with generated password"
// @Failure 400 {object} map[string]interface{} "Bad request error"
// @Failure 500 {object} map[string]interface{} "Internal server error"
// @Router /setup/createapiuser [post]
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
