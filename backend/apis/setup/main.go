package main

import (
	"api/db"
	authenticate "api/middleware"
	"context"
	"log"
	"net/url"
	"os"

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
	// Dev only, apply database patches if its not the first time running
	setup, err := server.queries.IsSetup(context.Background())
	if err != nil {
		log.Printf("Setup query returned: " + err.Error())
	}
	if setup {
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
// @Description Creates the main database and applies and changes made to the schema if the db allready exists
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
// @Router /setup/CreateNewUser [post]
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
