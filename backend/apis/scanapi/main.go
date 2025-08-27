package main

import (
	"context"
	"encoding/json"
	"log"
	"os"
	"path/filepath"
	"time"

	"github.com/fsnotify/fsnotify"
	"github.com/jackc/pgx/v5"
)

// EXPECTED JSON OUTPUT
type ScanHost struct {
	Hostname string   `json:"hostname"`
	IPv4     string   `json:"ipv4"`
	IPv6     string   `json:"ipv6,omitempty"`
	MAC      string   `json:"mac"`
	OS       string   `json:"os,omitempty"`
	Ports    []string `json:"ports,omitempty"`
}

type ScanJSON struct {
	Hosts []ScanHost `json:"hosts"`
}

/* TRANSFERS PARSED DATA TO DB
 */
func upsertDevice(conn *pgx.Conn, host ScanHost) error {
	ctx := context.Background()

	// Skip hosts with no MAC address, can remove
	if host.MAC == "" {
		log.Printf("Skipping host %s (no MAC address)", host.IPv4)
		return nil
	}

	// CONVERT EMPTY STRINGS TO NULL ON INET FIELDS
	var ipv4, ipv6, hostname *string
	if host.IPv4 != "" {
		ipv4 = &host.IPv4
	}
	if host.IPv6 != "" {
		ipv6 = &host.IPv6
	}
	if host.Hostname != "" {
		hostname = &host.Hostname
	}

	// Marshal host details for storage
	detailsJSON, _ := json.Marshal(host)

	query := `
	INSERT INTO devices (hostname, ipfour, ipsix, mac, firstscanned, lastscanned, details)
	VALUES ($1,$2,$3,$4,NOW(),NOW(),$5)
	ON CONFLICT(mac)
	DO UPDATE SET hostname=$1, ipfour=$2, ipsix=$3, lastscanned=NOW(), details=$5;
	`

	_, err := conn.Exec(ctx, query, hostname, ipv4, ipv6, host.MAC, detailsJSON)
	if err != nil {
		log.Printf("DB Exec ERROR for host %s (%s): %v", host.Hostname, host.IPv4, err)
		return err
	}

	log.Printf("DB Exec SUCCESS for host %s (%s)", host.Hostname, host.IPv4)
	return nil
}

// PROCESSES JSON
func processJSON(conn *pgx.Conn, path string) {
	data, err := os.ReadFile(path)
	if err != nil {
		log.Println("Error reading file:", err)
		return
	}

	var scanData ScanJSON
	if err := json.Unmarshal(data, &scanData); err != nil {
		log.Println("Error unmarshaling JSON:", err)
		return
	}

	for _, host := range scanData.Hosts {
		if err := upsertDevice(conn, host); err != nil {
			log.Printf("Error inserting host: %v", err)
		}
	}

	log.Printf("Processed file: %s", path)
}

/*
WATCHFOLDER: MONITORS THE SCAN FOLDER FOR ADDITIONS.

	ANY DOCUMENT WITH .json EXTENSION WILL BE PARSED AND
	ADDED TO DB, BUT MUST FOLLOW FORMAT REQUIREMENTS.
*/
func watchFolder(conn *pgx.Conn, folder string) {
	log.Println("Starting folder watcher for:", folder)

	watcher, err := fsnotify.NewWatcher()
	if err != nil {
		log.Fatal(err)
	}
	defer watcher.Close()

	/* Processes files already in the folder. Will
	   be removed/modified later in development
	*/
	files, _ := filepath.Glob(filepath.Join(folder, "*.json"))
	for _, f := range files {
		processJSON(conn, f)
	}

	// Watch for new files
	if err := watcher.Add(folder); err != nil {
		log.Fatal(err)
	}

	/* CONTINUES RUNNING UNTILL API IS TERMINATED.
	   MONITORS SCANNER/SCANS FOR NEW FILES DROPPED
	   BY THE USER OR THE VULNERABILITY SCANNER
	*/
	for {
		select {
		case event, ok := <-watcher.Events:
			if !ok {
				return
			}
			if event.Op&(fsnotify.Create|fsnotify.Write) != 0 && filepath.Ext(event.Name) == ".json" {
				log.Println("Detected file change:", event.Name)
				processJSON(conn, event.Name)
			}
		case err, ok := <-watcher.Errors:
			if !ok {
				return
			}
			log.Println("Watcher error:", err)
		}
	}
}

/* MAIN: ESTABLISHES CONNECTION TO DB */
func main() {
	var conn *pgx.Conn
	var err error

	// Connect to DB, timeout if DB is not ready
	for {
		conn, err = pgx.Connect(context.Background(), "postgres://notroot:secret@db:5432/daddb?sslmode=disable")
		if err == nil {
			log.Println("Connected to DB")
			break
		}
		log.Println("Waiting for DB to be ready...")
		time.Sleep(2 * time.Second)
	}
	defer conn.Close(context.Background())

	scanFolder := "/app/scans"

	// Confirm scans folder exists
	if _, err := os.Stat(scanFolder); os.IsNotExist(err) {
		log.Fatalf("Scans folder does not exist: %s", scanFolder)
	}

	watchFolder(conn, scanFolder)
}
