package main

import (
	"api/db"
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

func main() {
	app := fiber.New()

	//Postgresql connection pool setup
	pgctx := context.Background()
	conn, err := pgxpool.New(pgctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal("Could not connect to db")
	}
	defer conn.Close()

	//Store the connection pool in a globally acessable object, its thread safe.
	server := &Server{db.New(conn)}

	app.Post("/setup/createdb", server.CreateDB)
	app.Get("/setup/doesexist", server.DoesExist)

	log.Fatal(app.Listen(":8080"))
}

func (s *Server) CreateDB(c fiber.Ctx) error {
	u, _ := url.Parse(os.Getenv("DATABASE_URL"))
	newdb := dbmate.New(u)
	newdb.MigrationsDir = []string{"/api/db/migrations"}
	err := newdb.CreateAndMigrate()
	if err != nil {
		return c.SendString(err.Error())
	}

	//Setup default admin user
	password := c.FormValue("password") //TODO validate its good.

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
	exists, err := s.queries.DoesTableExist(c, "users")
	if err != nil {
		return c.SendString(err.Error())
	}
	if exists {
		return c.SendString("True")
	}
	return c.SendString("False")
}
