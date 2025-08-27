package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"

	"github.com/jackc/pgx/v5"
)

// @title Status API
// @version 0.1
// @Tags status
// @description Used to deternime weather parts of the app are running
// @host localhost
func main() {
	http.HandleFunc("/status", statusHandler)
	http.HandleFunc("/status/db", dbHandler)

	fmt.Println("Starting server on :8080")
	if err := http.ListenAndServe("0.0.0.0:8080", nil); err != nil {
		log.Fatalf("Server failed to start: %s", err)
	}
}

// Status godoc
// @Summary Checks if the backend is responding
// @Tags status
// @Success 200 {string} string "OK"
// @Failure 500 {string} string "Some error"
// @Router /status [get]
func statusHandler(w http.ResponseWriter, r *http.Request) {
	w.WriteHeader(http.StatusOK)
	w.Write([]byte("OK"))
}

// DBStatus godoc
// @Summary Checks if the database is running
// @Description Ensures the backend is able to talk to the database
// @Accept application/x-www-form-urlencoded
// @Success 200 {string} string "Database Online and connected"
// @Failure 500 {string} string "Some error | Offline"
// @Router /status/db [get]
func dbHandler(w http.ResponseWriter, r *http.Request) {
	w.WriteHeader(http.StatusOK)
	conn, err := pgx.Connect(context.Background(), os.Getenv("DATABASE_URL"))
	if err != nil {
		w.Write([]byte(err.Error()))
		w.Write([]byte(" | Offline"))
		return
	}
	defer conn.Close(context.Background())

	w.Write([]byte("Database Online and connected"))
}
