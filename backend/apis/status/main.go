package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/jackc/pgx/v5"
)

// @host localhost.
func main() {
	http.HandleFunc("/status", statusHandler)
	http.HandleFunc("/status/db", dbHandler)

	log.Println("Starting server on :8080")
	server := &http.Server{
		Addr:         "0.0.0.0:8080",
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
	}
	if err := server.ListenAndServe(); err != nil {
		log.Printf("Server failed to start: %s", err)
	}
}

// @Router /status [get].
func statusHandler(w http.ResponseWriter, r *http.Request) {
	w.WriteHeader(http.StatusOK)
	if _, err := w.Write([]byte("OK")); err != nil {
		log.Printf("Failed to write response: %v", err)
	}
}

// @Router /status/db [get].
func dbHandler(w http.ResponseWriter, r *http.Request) {
	conn, err := pgx.Connect(context.Background(), os.Getenv("DATABASE_URL"))
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		if _, writeErr := w.Write([]byte(err.Error())); writeErr != nil {
			log.Printf("Failed to write error response: %v", writeErr)
		}
		if _, writeErr := w.Write([]byte(" | Offline")); writeErr != nil {
			log.Printf("Failed to write error response: %v", writeErr)
		}
		return
	}
	defer conn.Close(context.Background())

	w.WriteHeader(http.StatusOK)
	if _, err := w.Write([]byte("Database Online and connected")); err != nil {
		log.Printf("Failed to write response: %v", err)
	}
}
