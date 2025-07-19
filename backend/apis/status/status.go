package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"

	"github.com/jackc/pgx/v5"
)

func main() {
	http.HandleFunc("/status", statusHandler)
	http.HandleFunc("/status/db", dbHandler)

	fmt.Println("Starting server on :8080")
	if err := http.ListenAndServe("0.0.0.0:8080", nil); err != nil {
		log.Fatalf("Server failed to start: %s", err)
	}
}

func statusHandler(w http.ResponseWriter, r *http.Request) {
	w.WriteHeader(http.StatusOK)
	w.Write([]byte("OK"))
}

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
