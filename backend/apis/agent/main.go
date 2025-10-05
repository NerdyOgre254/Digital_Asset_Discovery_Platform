package main

import (
	"api/db"
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/netip"
	"os"
	"os/signal"
	"strconv"
	"sync"
	"syscall"
	"time"

	authenticate "api/middleware"

	"github.com/robfig/cron/v3"

	"github.com/fasthttp/websocket"
	"github.com/gofiber/fiber/v3"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/valyala/fasthttp"
)

type Server struct {
	queries     *db.Queries
	hub         *WebSocketHub
	frontendHub *FrontendHub
	scheduler   *cron.Cron
}

const (
	StatusOnline = "online"
)

// WebSocket message types.
type MessageType string

const (
	MessageTypeJobAssigned  MessageType = "job_assigned"
	MessageTypeStatusUpdate MessageType = "status_update"
	MessageTypeHeartbeat    MessageType = "heartbeat"
	MessageTypeShutdown     MessageType = "shutdown"
)

// WebSocket message structure.
type WebSocketMessage struct {
	Type    MessageType     `json:"type"`
	AgentID int64           `json:"agent_id,omitempty"`
	Data    json.RawMessage `json:"data,omitempty"`
}

// Agent connection.
type AgentConnection struct {
	AgentID    int64
	AgentName  string
	Connection *websocket.Conn
	Send       chan []byte
	closed     bool
	mu         sync.Mutex
}

// WebSocket hub for managing agent connections.
type WebSocketHub struct {
	agents      map[int64]*AgentConnection
	register    chan *AgentConnection
	unregister  chan *AgentConnection
	broadcast   chan []byte
	mu          sync.RWMutex
	queries     *db.Queries
	frontendHub *FrontendHub
}

// Frontend WebSocket connection.
type FrontendConnection struct {
	ID         string
	Connection *websocket.Conn
	Send       chan []byte
	closed     bool
	mu         sync.Mutex
}

// Frontend WebSocket hub for managing frontend connections.
type FrontendHub struct {
	clients    map[string]*FrontendConnection
	register   chan *FrontendConnection
	unregister chan *FrontendConnection
	broadcast  chan []byte
	mu         sync.RWMutex
}

func NewFrontendHub() *FrontendHub {
	return &FrontendHub{
		clients:    make(map[string]*FrontendConnection),
		register:   make(chan *FrontendConnection),
		unregister: make(chan *FrontendConnection),
		broadcast:  make(chan []byte, 256),
	}
}

func (h *FrontendHub) Run() {
	for {
		select {
		case client := <-h.register:
			h.mu.Lock()
			h.clients[client.ID] = client
			h.mu.Unlock()
			log.Printf("Frontend WebSocket client %s connected", client.ID)

		case client := <-h.unregister:
			h.mu.Lock()
			if _, ok := h.clients[client.ID]; ok {
				delete(h.clients, client.ID)
				close(client.Send)
				log.Printf("Frontend WebSocket client %s disconnected", client.ID)
			}
			h.mu.Unlock()

		case message := <-h.broadcast:
			h.mu.RLock()
			for _, client := range h.clients {
				select {
				case client.Send <- message:
				default:
					close(client.Send)
					delete(h.clients, client.ID)
				}
			}
			h.mu.RUnlock()
		}
	}
}

func (h *FrontendHub) BroadcastEvent(eventType string, data interface{}) {
	event := map[string]interface{}{
		"type":      eventType,
		"data":      data,
		"timestamp": time.Now().Format(time.RFC3339),
	}
	eventBytes, _ := json.Marshal(event)
	select {
	case h.broadcast <- eventBytes:
	default:
		log.Println("Frontend WebSocket broadcast channel full, dropping event")
	}
}

func NewWebSocketHub(queries *db.Queries, frontendHub *FrontendHub) *WebSocketHub {
	return &WebSocketHub{
		agents:      make(map[int64]*AgentConnection),
		register:    make(chan *AgentConnection),
		unregister:  make(chan *AgentConnection),
		broadcast:   make(chan []byte, 256),
		queries:     queries,
		frontendHub: frontendHub,
	}
}

func (h *WebSocketHub) Run() {
	for {
		select {
		case agent := <-h.register:
			h.mu.Lock()
			h.agents[agent.AgentID] = agent
			h.mu.Unlock()
			log.Printf("Agent %d (%s) connected via WebSocket", agent.AgentID, agent.AgentName)

		case agent := <-h.unregister:
			h.mu.Lock()
			if _, ok := h.agents[agent.AgentID]; ok {
				delete(h.agents, agent.AgentID)
				close(agent.Send)
				log.Printf("Agent %d (%s) disconnected from WebSocket", agent.AgentID, agent.AgentName)

				// Update agent status to offline in database
				go func(agentID int64, agentName string) {
					err := h.queries.UpdateAgentHeartbeat(context.Background(), db.UpdateAgentHeartbeatParams{
						ID:     agentID,
						Status: "offline",
					})
					if err != nil {
						log.Printf("Failed to update agent %d status to offline on disconnect: %v", agentID, err)
					} else {
						log.Printf("Agent %d (%s) marked offline in database", agentID, agentName)
					}

					// Broadcast offline event to frontend
					if h.frontendHub != nil {
						offlineUpdate := map[string]interface{}{
							"agent_id":  agentID,
							"status":    "offline",
							"timestamp": time.Now().Format(time.RFC3339),
						}
						h.frontendHub.BroadcastEvent("agent_status", offlineUpdate)
					}
				}(agent.AgentID, agent.AgentName)
			}
			h.mu.Unlock()

		case message := <-h.broadcast:
			h.mu.RLock()
			for _, agent := range h.agents {
				select {
				case agent.Send <- message:
				default:
					close(agent.Send)
					delete(h.agents, agent.AgentID)
				}
			}
			h.mu.RUnlock()
		}
	}
}

func (h *WebSocketHub) SendToAgent(agentID int64, message []byte) {
	h.mu.RLock()
	defer h.mu.RUnlock()

	if agent, ok := h.agents[agentID]; ok {
		select {
		case agent.Send <- message:
		default:
			close(agent.Send)
			delete(h.agents, agentID)
		}
	}
}

func (h *WebSocketHub) IsAgentConnected(agentID int64) bool {
	h.mu.RLock()
	defer h.mu.RUnlock()
	_, connected := h.agents[agentID]
	return connected
}

type AgentRequest struct {
	AgentName    string                 `json:"agent_name"`
	Hostname     string                 `json:"hostname,omitempty"`
	IPAddress    string                 `json:"ip_address,omitempty"`
	Capabilities map[string]interface{} `json:"capabilities,omitempty"`
}

type JobRequest struct {
	AgentID     int64  `json:"agent_id"`
	IPRange     string `json:"ip_range"`
	ScanType    string `json:"scan_type,omitempty"`
	ScheduledAt string `json:"scheduled_at,omitempty"`
}

type ScheduleRequest struct {
	ScheduleName   string `json:"schedule_name"`
	AgentID        int64  `json:"agent_id"`
	IPRange        string `json:"ip_range"`
	ScanType       string `json:"scan_type,omitempty"`
	CronExpression string `json:"cron_expression"`
}

// @host localhost.
func main() {
	app := fiber.New()
	pgctx := context.Background()
	log.Println("Starting agent service on :8080")

	conn, err := pgxpool.New(pgctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal("Could not connect to db")
	}
	defer conn.Close()

	// Initialize Frontend hub first
	frontendHub := NewFrontendHub()
	queries := db.New(conn)

	// Initialize WebSocket hub with queries and frontendHub
	hub := NewWebSocketHub(queries, frontendHub)
	scheduler := cron.New()
	server := &Server{queries, hub, frontendHub, scheduler}

	// Start WebSocket hub and Frontend hub
	go hub.Run()
	go frontendHub.Run()

	// Start background heartbeat monitor
	go server.startHeartbeatMonitor(pgctx)

	// Start the cron scheduler
	server.scheduler.Start()
	defer server.scheduler.Stop()

	// Load and schedule existing active schedules
	go server.loadExistingSchedules(pgctx)

	// WebSocket route (no auth middleware for WebSocket upgrade)
	app.Get("/ws/agent", server.handleWebSocketUpgrade)

	// WebSocket route for frontend real-time updates (no auth middleware for WebSocket)
	app.Get("/ws/frontend", server.handleFrontendWebSocket)

	app.Use(authenticate.RequireLogin)

	// Agent management endpoints
	app.Post("/agent/register", server.registerAgent)
	app.Get("/agent/list", server.listAgents)
	app.Get("/agent/:id", server.getAgent)
	app.Post("/agent/heartbeat", server.agentHeartbeat)      // For agents to send heartbeats
	app.Post("/agent/:id/heartbeat", server.updateHeartbeat) // For admin updates
	app.Delete("/agent/:id", server.deleteAgent)

	// Job management endpoints
	app.Post("/agent/job", server.createJob)
	app.Get("/agent/jobs", server.listJobs)
	app.Get("/agent/:id/jobs", server.getJobsForAgent)
	app.Get("/agent/jobs/pending", server.getPendingJobs)
	app.Put("/agent/job/:id/status", server.updateJobStatus)

	// Schedule management endpoints
	app.Post("/agent/schedule", server.createSchedule)
	app.Get("/agent/schedule/list", server.listSchedules)
	app.Get("/agent/:id/schedules", server.getSchedulesForAgent)
	app.Put("/agent/schedule/:id/active", server.updateScheduleStatus)
	app.Delete("/agent/schedule/:id", server.deleteSchedule)

	// Handle shutdown signals
	go func() {
		sigterm := make(chan os.Signal, 1)
		signal.Notify(sigterm, syscall.SIGTERM, syscall.SIGINT)
		<-sigterm
		log.Println("Shutting down agent service...")
		_ = app.Shutdown()
	}()

	if err := app.Listen(":8080"); err != nil {
		log.Printf("Failed to start server: %v", err)
	}
}

// @Router /agent/register [post].
func (s *Server) registerAgent(c fiber.Ctx) error {
	var req AgentRequest
	if err := c.Bind().JSON(&req); err != nil {
		return c.Status(400).SendString("Invalid request body")
	}

	if req.AgentName == "" {
		return c.Status(400).SendString("Agent name is required")
	}

	var ipAddr *netip.Addr
	if req.IPAddress != "" {
		parsed, err := netip.ParseAddr(req.IPAddress)
		if err != nil {
			return c.Status(400).SendString("Invalid IP address format")
		}
		ipAddr = &parsed
	}

	capabilitiesJSON, _ := json.Marshal(req.Capabilities)

	agent, err := s.queries.RegisterAgent(context.Background(), db.RegisterAgentParams{
		AgentName:    req.AgentName,
		Hostname:     pgtype.Text{String: req.Hostname, Valid: req.Hostname != ""},
		IpAddress:    ipAddr,
		Status:       StatusOnline,
		Capabilities: capabilitiesJSON,
	})
	if err != nil {
		log.Printf("Failed to register agent: %v", err)
		return c.Status(500).SendString("Failed to register agent")
	}

	// Broadcast new agent registration to frontend via WebSocket
	s.frontendHub.BroadcastEvent("agent_registered", agent)

	return c.JSON(agent)
}

func getUpgrader() websocket.FastHTTPUpgrader {
	return websocket.FastHTTPUpgrader{
		CheckOrigin: func(ctx *fasthttp.RequestCtx) bool {
			return true // Allow all origins for now
		},
	}
}

// WebSocket handler for agent connections.
func (s *Server) handleWebSocketUpgrade(c fiber.Ctx) error {
	// Get authentication from query parameters
	agentName := c.Query("agent_name")
	if agentName == "" {
		log.Println("WebSocket connection rejected: missing agent_name")
		return c.Status(400).SendString("Missing agent_name parameter")
	}

	// Get agent by name to get agent ID
	agent, err := s.queries.GetAgentByName(context.Background(), agentName)
	if err != nil {
		log.Printf("WebSocket connection rejected: agent %s not found", agentName)
		return c.Status(404).SendString("Agent not found")
	}

	// Upgrade the connection
	upgrader := getUpgrader()
	err = upgrader.Upgrade(c.RequestCtx(), func(conn *websocket.Conn) {
		defer conn.Close()

		// Create agent connection
		agentConn := &AgentConnection{
			AgentID:    agent.ID,
			AgentName:  agentName,
			Connection: conn,
			Send:       make(chan []byte, 256),
		}

		// Register the agent
		s.hub.register <- agentConn

		// Update agent status to online in database and broadcast to frontend
		err = s.queries.UpdateAgentHeartbeat(context.Background(), db.UpdateAgentHeartbeatParams{
			ID:     agent.ID,
			Status: StatusOnline,
		})
		if err != nil {
			log.Printf("Failed to update agent status to online: %v", err)
		} else {
			// Broadcast connection event to frontend immediately
			connectionUpdate := map[string]interface{}{
				"agent_id":  agent.ID,
				"status":    StatusOnline,
				"timestamp": time.Now().Format(time.RFC3339),
			}
			s.frontendHub.BroadcastEvent("agent_heartbeat", connectionUpdate)
			log.Printf("Agent %d (%s) status updated to online and broadcasted to frontend", agent.ID, agentName)
		}

		// Start goroutines for reading and writing
		go agentConn.writePump()
		agentConn.readPump(s) // This blocks
	})

	if err != nil {
		log.Printf("WebSocket upgrade failed: %v", err)
		return c.Status(500).SendString("WebSocket upgrade failed")
	}

	return nil
}

// Frontend WebSocket handler.
func (s *Server) handleFrontendWebSocket(c fiber.Ctx) error {
	// Upgrade the connection
	upgrader := getUpgrader()
	err := upgrader.Upgrade(c.RequestCtx(), func(conn *websocket.Conn) {
		defer conn.Close()

		// Generate client ID
		clientID := fmt.Sprintf("frontend_%d", time.Now().UnixNano())

		// Create frontend connection
		frontendConn := &FrontendConnection{
			ID:         clientID,
			Connection: conn,
			Send:       make(chan []byte, 256),
		}

		// Register the frontend client
		s.frontendHub.register <- frontendConn

		// Start goroutines for reading and writing
		go frontendConn.writePump(s)
		frontendConn.readPump(s) // This blocks
	})

	if err != nil {
		log.Printf("Frontend WebSocket upgrade failed: %v", err)
		return c.Status(500).SendString("WebSocket upgrade failed")
	}

	return nil
}

// Write pump for frontend connections.
func (fc *FrontendConnection) writePump(_ *Server) {
	defer func() {
		fc.mu.Lock()
		if !fc.closed {
			fc.Connection.Close()
			fc.closed = true
		}
		fc.mu.Unlock()
	}()

	for message := range fc.Send {
		fc.mu.Lock()
		if fc.closed {
			fc.mu.Unlock()
			return
		}

		_ = fc.Connection.WriteMessage(websocket.TextMessage, message)
		fc.mu.Unlock()
	}
}

// Read pump for frontend connections.
func (fc *FrontendConnection) readPump(s *Server) {
	defer func() {
		s.frontendHub.unregister <- fc
		fc.mu.Lock()
		if !fc.closed {
			fc.Connection.Close()
			fc.closed = true
		}
		fc.mu.Unlock()
	}()

	for {
		var msg map[string]interface{}
		err := fc.Connection.ReadJSON(&msg)
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("Frontend WebSocket error: %v", err)
			}
			break
		}

		// Handle frontend messages if needed
		log.Printf("Received message from frontend client %s: %v", fc.ID, msg)
	}
}

// Write pump handles sending messages to the agent.
func (ac *AgentConnection) writePump() {
	defer func() {
		ac.mu.Lock()
		if !ac.closed {
			ac.Connection.Close()
			ac.closed = true
		}
		ac.mu.Unlock()
	}()

	for message := range ac.Send {
		ac.mu.Lock()
		if ac.closed {
			ac.mu.Unlock()
			return
		}

		_ = ac.Connection.WriteMessage(websocket.TextMessage, message)
		ac.mu.Unlock()
	}
}

// Read pump handles receiving messages from the agent.
func (ac *AgentConnection) readPump(s *Server) {
	defer func() {
		s.hub.unregister <- ac
		ac.mu.Lock()
		if !ac.closed {
			ac.Connection.Close()
			ac.closed = true
		}
		ac.mu.Unlock()
	}()

	for {
		var msg WebSocketMessage
		err := ac.Connection.ReadJSON(&msg)
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("WebSocket error: %v", err)
			}
			break
		}

		// Handle different message types
		switch msg.Type {
		case MessageTypeStatusUpdate:
			s.handleStatusUpdate(ac.AgentID, msg.Data)
		case MessageTypeHeartbeat:
			s.handleWebSocketHeartbeat(ac.AgentID)
		case MessageTypeShutdown:
			s.handleAgentShutdown(ac.AgentID)
			return
		}
	}
}

// Handle status updates from agents.
func (s *Server) handleStatusUpdate(agentID int64, data json.RawMessage) {
	var statusData struct {
		Status string `json:"status"`
		JobID  int64  `json:"job_id,omitempty"`
	}

	if err := json.Unmarshal(data, &statusData); err != nil {
		log.Printf("Failed to parse status update: %v", err)
		return
	}

	// Update agent status in database
	err := s.queries.UpdateAgentHeartbeat(context.Background(), db.UpdateAgentHeartbeatParams{
		ID:     agentID,
		Status: statusData.Status,
	})
	if err != nil {
		log.Printf("Failed to update agent status: %v", err)
	}

	log.Printf("Agent %d status updated to: %s", agentID, statusData.Status)

	// Broadcast status update to frontend via WebSocket
	statusUpdate := map[string]interface{}{
		"agent_id":  agentID,
		"status":    statusData.Status,
		"job_id":    statusData.JobID,
		"timestamp": time.Now().Format(time.RFC3339),
	}
	s.frontendHub.BroadcastEvent("agent_status", statusUpdate)
}

// Handle WebSocket heartbeats.
func (s *Server) handleWebSocketHeartbeat(agentID int64) {
	// Get current agent status before updating
	agent, err := s.queries.GetAgent(context.Background(), agentID)
	if err != nil {
		log.Printf("Failed to get agent for heartbeat: %v", err)
		return
	}

	// Update heartbeat timestamp without changing status
	err = s.queries.UpdateAgentHeartbeat(context.Background(), db.UpdateAgentHeartbeatParams{
		ID:     agentID,
		Status: agent.Status, // Keep current status
	})
	if err != nil {
		log.Printf("Failed to update agent heartbeat: %v", err)
	}

	// Broadcast heartbeat to frontend via WebSocket with current status
	heartbeatUpdate := map[string]interface{}{
		"agent_id":  agentID,
		"status":    agent.Status,
		"timestamp": time.Now().Format(time.RFC3339),
	}
	s.frontendHub.BroadcastEvent("agent_heartbeat", heartbeatUpdate)
}

// Handle agent shutdown.
func (s *Server) handleAgentShutdown(agentID int64) {
	err := s.queries.UpdateAgentHeartbeat(context.Background(), db.UpdateAgentHeartbeatParams{
		ID:     agentID,
		Status: "offline",
	})
	if err != nil {
		log.Printf("Failed to update agent status to offline: %v", err)
	}
	log.Printf("Agent %d reported shutdown, marked as offline", agentID)

	// Broadcast shutdown event to frontend via WebSocket
	shutdownUpdate := map[string]interface{}{
		"agent_id":  agentID,
		"status":    "offline",
		"timestamp": time.Now().Format(time.RFC3339),
	}
	s.frontendHub.BroadcastEvent("agent_shutdown", shutdownUpdate)
}

// @Router /agent/list [get].
func (s *Server) listAgents(c fiber.Ctx) error {
	limit, _ := strconv.Atoi(c.Query("limit", "50"))
	offset, _ := strconv.Atoi(c.Query("offset", "0"))

	agents, err := s.queries.ListAgents(c.RequestCtx(), db.ListAgentsParams{
		Limit:  int32(limit),
		Offset: int32(offset),
	})
	if err != nil {
		log.Printf("Failed to list agents: %v", err)
		return c.Status(500).SendString("Failed to list agents")
	}

	return c.JSON(agents)
}

// @Router /agent/{id} [get].
func (s *Server) getAgent(c fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(400).SendString("Invalid agent ID")
	}

	agent, err := s.queries.GetAgent(c.RequestCtx(), id)
	if err != nil {
		log.Printf("Failed to get agent %d: %v", id, err)
		return c.Status(404).SendString("Agent not found")
	}

	return c.JSON(agent)
}

// @Router /agent/{id}/heartbeat [post].
func (s *Server) updateHeartbeat(c fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(400).SendString("Invalid agent ID")
	}

	// Parse optional status from request body
	var req struct {
		Status string `json:"status"`
	}
	status := StatusOnline // default status
	if err := c.Bind().JSON(&req); err == nil && req.Status != "" {
		status = req.Status
	}

	err = s.queries.UpdateAgentHeartbeat(c.RequestCtx(), db.UpdateAgentHeartbeatParams{
		ID:     id,
		Status: status,
	})
	if err != nil {
		log.Printf("Failed to update heartbeat for agent %d: %v", id, err)
		return c.Status(500).SendString("Failed to update heartbeat")
	}

	// Broadcast heartbeat update to frontend via WebSocket
	heartbeatUpdate := map[string]interface{}{
		"agent_id":  id,
		"status":    status,
		"timestamp": time.Now().Format(time.RFC3339),
	}
	s.frontendHub.BroadcastEvent("agent_heartbeat", heartbeatUpdate)

	return c.SendString("Heartbeat updated")
}

// @Router /agent/heartbeat [post].
func (s *Server) agentHeartbeat(c fiber.Ctx) error {
	// Parse optional status from request body
	var req struct {
		Status    string `json:"status"`
		AgentName string `json:"agent_name,omitempty"` // Allow agent to specify its name
	}
	status := StatusOnline // default status
	if err := c.Bind().JSON(&req); err == nil {
		if req.Status != "" {
			status = req.Status
		}
	}

	// For now, we'll need the agent to specify its name in the request
	// In a production system, you'd extract this from the JWT token
	if req.AgentName == "" {
		return c.Status(400).SendString("Agent name is required in request body")
	}

	// Get agent by name
	agent, err := s.queries.GetAgentByName(c.RequestCtx(), req.AgentName)
	if err != nil {
		log.Printf("Failed to find agent by name %s: %v", req.AgentName, err)
		return c.Status(404).SendString("Agent not found")
	}

	err = s.queries.UpdateAgentHeartbeat(c.RequestCtx(), db.UpdateAgentHeartbeatParams{
		ID:     agent.ID,
		Status: status,
	})
	if err != nil {
		log.Printf("Failed to update heartbeat for agent %s: %v", req.AgentName, err)
		return c.Status(500).SendString("Failed to update heartbeat")
	}

	// Broadcast heartbeat update to frontend via WebSocket
	heartbeatUpdate := map[string]interface{}{
		"agent_id":  agent.ID,
		"status":    status,
		"timestamp": time.Now().Format(time.RFC3339),
	}
	s.frontendHub.BroadcastEvent("agent_heartbeat", heartbeatUpdate)

	return c.SendString("Heartbeat updated")
}

// @Router /agent/{id} [delete].
func (s *Server) deleteAgent(c fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(400).SendString("Invalid agent ID")
	}

	err = s.queries.DeleteAgent(c.RequestCtx(), id)
	if err != nil {
		log.Printf("Failed to delete agent %d: %v", id, err)
		return c.Status(500).SendString("Failed to delete agent")
	}

	return c.SendString("Agent deleted")
}

// @Router /agent/job [post].
func (s *Server) createJob(c fiber.Ctx) error {
	var req JobRequest
	if err := c.Bind().JSON(&req); err != nil {
		return c.Status(400).SendString("Invalid request body")
	}

	if req.AgentID == 0 || req.IPRange == "" {
		return c.Status(400).SendString("Agent ID and IP range are required")
	}

	// Verify the agent is still online (background monitor keeps status current)
	agent, err := s.queries.GetAgent(c.RequestCtx(), req.AgentID)
	if err != nil {
		return c.Status(404).SendString("Agent not found")
	}
	if agent.Status != StatusOnline {
		return c.Status(400).SendString("Agent is not online")
	}

	// Set defaults
	if req.ScanType == "" {
		req.ScanType = "-F -sV --version-intensity 0 --host-timeout 2m"
	}

	var scheduledAt pgtype.Timestamp
	if req.ScheduledAt != "" {
		if parsed, err := time.Parse(time.RFC3339, req.ScheduledAt); err == nil {
			scheduledAt = pgtype.Timestamp{Time: parsed, Valid: true}
		}
	}

	job, err := s.queries.CreateScanJob(c.RequestCtx(), db.CreateScanJobParams{
		AgentID:     pgtype.Int8{Int64: req.AgentID, Valid: true},
		IpRange:     req.IPRange,
		ScanType:    req.ScanType,
		ScheduledAt: scheduledAt,
	})
	if err != nil {
		log.Printf("Failed to create job: %v", err)
		return c.Status(500).SendString("Failed to create job")
	}

	// Send job to agent via WebSocket if connected
	if s.hub.IsAgentConnected(req.AgentID) {
		jobData, _ := json.Marshal(job)
		message := WebSocketMessage{
			Type:    MessageTypeJobAssigned,
			AgentID: req.AgentID,
			Data:    jobData,
		}
		messageBytes, _ := json.Marshal(message)
		s.hub.SendToAgent(req.AgentID, messageBytes)
		log.Printf("Job %d pushed to agent %d via WebSocket", job.ID, req.AgentID)
	} else {
		log.Printf("Job %d created for agent %d (not connected, will be polled)", job.ID, req.AgentID)
	}

	// Broadcast new job creation to frontend via WebSocket
	s.frontendHub.BroadcastEvent("job_created", job)

	return c.JSON(job)
}

// @Router /agent/jobs [get].
func (s *Server) listJobs(c fiber.Ctx) error {
	limit, _ := strconv.Atoi(c.Query("limit", "50"))
	offset, _ := strconv.Atoi(c.Query("offset", "0"))

	jobs, err := s.queries.ListScanJobs(c.RequestCtx(), db.ListScanJobsParams{
		Limit:  int32(limit),
		Offset: int32(offset),
	})
	if err != nil {
		log.Printf("Failed to list jobs: %v", err)
		return c.Status(500).SendString("Failed to list jobs")
	}

	return c.JSON(jobs)
}

// @Router /agent/{id}/jobs [get].
func (s *Server) getJobsForAgent(c fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(400).SendString("Invalid agent ID")
	}

	limit, _ := strconv.Atoi(c.Query("limit", "50"))
	offset, _ := strconv.Atoi(c.Query("offset", "0"))

	jobs, err := s.queries.ListJobsForAgent(c.RequestCtx(), db.ListJobsForAgentParams{
		AgentID: pgtype.Int8{Int64: id, Valid: true},
		Limit:   int32(limit),
		Offset:  int32(offset),
	})
	if err != nil {
		log.Printf("Failed to get jobs for agent %d: %v", id, err)
		return c.Status(500).SendString("Failed to get jobs for agent")
	}

	return c.JSON(jobs)
}

// @Router /agent/jobs/pending [get].
func (s *Server) getPendingJobs(c fiber.Ctx) error {
	limit, _ := strconv.Atoi(c.Query("limit", "10"))

	jobs, err := s.queries.ListPendingJobs(c.RequestCtx(), int32(limit))
	if err != nil {
		log.Printf("Failed to get pending jobs: %v", err)
		return c.Status(500).SendString("Failed to get pending jobs")
	}

	return c.JSON(jobs)
}

// @Router /agent/job/{id}/status [put].
func (s *Server) updateJobStatus(c fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(400).SendString("Invalid job ID")
	}

	var req struct {
		Status string `json:"status"`
	}
	if err := c.Bind().JSON(&req); err != nil {
		return c.Status(400).SendString("Invalid request body")
	}

	if req.Status == "" {
		return c.Status(400).SendString("Status is required")
	}

	err = s.queries.UpdateJobStatus(c.RequestCtx(), db.UpdateJobStatusParams{
		ID:     id,
		Status: req.Status,
	})
	if err != nil {
		log.Printf("Failed to update job status %d: %v", id, err)
		return c.Status(500).SendString("Failed to update job status")
	}

	// Broadcast job status update to frontend via WebSocket
	jobUpdate := map[string]interface{}{
		"job_id":    id,
		"status":    req.Status,
		"timestamp": time.Now().Format(time.RFC3339),
	}
	s.frontendHub.BroadcastEvent("job_status", jobUpdate)

	return c.SendString("Job status updated")
}

// @Router /agent/schedule [post].
func (s *Server) createSchedule(c fiber.Ctx) error {
	var req ScheduleRequest
	if err := c.Bind().JSON(&req); err != nil {
		return c.Status(400).SendString("Invalid request body")
	}

	if req.ScheduleName == "" || req.AgentID == 0 || req.IPRange == "" || req.CronExpression == "" {
		return c.Status(400).SendString("Schedule name, agent ID, IP range, and cron expression are required")
	}

	// Set defaults
	if req.ScanType == "" {
		req.ScanType = "-F -sV --version-intensity 0 --host-timeout 2m"
	}

	// Parse cron expression to calculate next run time
	cronSchedule, err := cron.ParseStandard(req.CronExpression)
	if err != nil {
		log.Printf("Invalid cron expression: %v", err)
		return c.Status(400).SendString("Invalid cron expression")
	}
	nextRun := pgtype.Timestamp{Time: cronSchedule.Next(time.Now()), Valid: true}

	schedule, err := s.queries.CreateScanSchedule(c.RequestCtx(), db.CreateScanScheduleParams{
		ScheduleName:   req.ScheduleName,
		AgentID:        pgtype.Int8{Int64: req.AgentID, Valid: true},
		IpRange:        req.IPRange,
		ScanType:       req.ScanType,
		CronExpression: req.CronExpression,
		NextRunAt:      nextRun,
	})
	if err != nil {
		log.Printf("Failed to create schedule: %v", err)
		return c.Status(500).SendString("Failed to create schedule")
	}

	// Add the schedule to the cron scheduler
	s.addScheduleToCron(schedule)

	return c.JSON(schedule)
}

// @Router /agent/schedules [get].
func (s *Server) listSchedules(c fiber.Ctx) error {
	limit, _ := strconv.Atoi(c.Query("limit", "50"))
	offset, _ := strconv.Atoi(c.Query("offset", "0"))

	schedules, err := s.queries.ListScanSchedules(c.RequestCtx(), db.ListScanSchedulesParams{
		Limit:  int32(limit),
		Offset: int32(offset),
	})
	if err != nil {
		log.Printf("Failed to list schedules: %v", err)
		return c.Status(500).SendString("Failed to list schedules")
	}

	return c.JSON(schedules)
}

// @Router /agent/{id}/schedules [get].
func (s *Server) getSchedulesForAgent(c fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(400).SendString("Invalid agent ID")
	}

	limit, _ := strconv.Atoi(c.Query("limit", "50"))
	offset, _ := strconv.Atoi(c.Query("offset", "0"))

	schedules, err := s.queries.ListSchedulesForAgent(c.RequestCtx(), db.ListSchedulesForAgentParams{
		AgentID: pgtype.Int8{Int64: id, Valid: true},
		Limit:   int32(limit),
		Offset:  int32(offset),
	})
	if err != nil {
		log.Printf("Failed to get schedules for agent %d: %v", id, err)
		return c.Status(500).SendString("Failed to get schedules for agent")
	}

	return c.JSON(schedules)
}

// @Router /agent/schedule/{id}/active [put].
func (s *Server) updateScheduleStatus(c fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(400).SendString("Invalid schedule ID")
	}

	var req struct {
		Active bool `json:"active"`
	}
	if err := c.Bind().JSON(&req); err != nil {
		return c.Status(400).SendString("Invalid request body")
	}

	err = s.queries.UpdateScheduleStatus(c.RequestCtx(), db.UpdateScheduleStatusParams{
		ID:       id,
		IsActive: req.Active,
	})
	if err != nil {
		log.Printf("Failed to update schedule status %d: %v", id, err)
		return c.Status(500).SendString("Failed to update schedule status")
	}

	// Get the updated schedule to manage cron scheduler
	schedule, err := s.queries.GetScanSchedule(c.RequestCtx(), id)
	if err != nil {
		log.Printf("Failed to get schedule %d after status update: %v", id, err)
		// Continue anyway since database was updated
	} else {
		if req.Active {
			// Add to cron scheduler
			s.addScheduleToCron(schedule)
		} else {
			// Remove from cron scheduler - we'll use a simple approach since cron.EntryID mapping is complex
			log.Printf("Schedule %d disabled - it will be filtered out on next service restart", id)
		}
	}

	return c.SendString("Schedule status updated")
}

// @Router /agent/schedule/{id} [delete].
func (s *Server) deleteSchedule(c fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(400).SendString("Invalid schedule ID")
	}

	err = s.queries.DeleteScanSchedule(c.RequestCtx(), id)
	if err != nil {
		log.Printf("Failed to delete schedule %d: %v", id, err)
		return c.Status(500).SendString("Failed to delete schedule")
	}

	return c.SendString("Schedule deleted")
}

// startHeartbeatMonitor runs a background goroutine that periodically checks for stale agents.
func (s *Server) startHeartbeatMonitor(ctx context.Context) {
	ticker := time.NewTicker(10 * time.Second) // Check every 10 seconds
	defer ticker.Stop()

	log.Println("Starting heartbeat monitor - checking every 10 seconds")

	for {
		select {
		case <-ctx.Done():
			log.Println("Heartbeat monitor stopping due to context cancellation")
			return
		case <-ticker.C:
			// Get agents that were marked offline and broadcast the change
			staleAgents, err := s.queries.GetAndUpdateStaleAgentsOffline(ctx)
			if err != nil {
				log.Printf("Failed to update stale agents: %v", err)
				continue
			}

			// Broadcast offline status for each agent that was marked stale
			for _, agent := range staleAgents {
				log.Printf("Agent %d (%s) marked offline due to stale heartbeat", agent.ID, agent.AgentName)

				// Close stale WebSocket connection to force reconnection
				s.hub.mu.RLock()
				if agentConn, exists := s.hub.agents[agent.ID]; exists {
					log.Printf("Closing stale WebSocket connection for agent %d", agent.ID)
					agentConn.mu.Lock()
					if !agentConn.closed {
						agentConn.Connection.Close()
						agentConn.closed = true
					}
					agentConn.mu.Unlock()
					// The readPump defer will handle unregistering the agent
				}
				s.hub.mu.RUnlock()

				// Broadcast offline status to frontend
				offlineUpdate := map[string]interface{}{
					"agent_id":  agent.ID,
					"status":    "offline",
					"timestamp": time.Now().Format(time.RFC3339),
				}
				s.frontendHub.BroadcastEvent("agent_heartbeat", offlineUpdate)
			}
		}
	}
}

// loadExistingSchedules loads all active schedules from the database and adds them to the cron scheduler.
func (s *Server) loadExistingSchedules(ctx context.Context) {
	log.Println("Loading existing active schedules...")

	schedules, err := s.queries.ListScanSchedules(ctx, db.ListScanSchedulesParams{
		Limit:  1000, // Load a large number of schedules
		Offset: 0,
	})
	if err != nil {
		log.Printf("Failed to load existing schedules: %v", err)
		return
	}

	activeCount := 0
	for _, schedule := range schedules {
		if schedule.IsActive {
			s.addScheduleToCron(schedule)
			activeCount++
		}
	}

	log.Printf("Loaded %d active schedules out of %d total", activeCount, len(schedules))
}

// addScheduleToCron adds a schedule to the cron scheduler.
func (s *Server) addScheduleToCron(schedule db.ScanSchedule) {
	// Add the schedule to cron
	_, err := s.scheduler.AddFunc(schedule.CronExpression, func() {
		s.executeScheduledScan(schedule)
	})

	if err != nil {
		log.Printf("Failed to add schedule %d to cron: %v", schedule.ID, err)
		return
	}

	log.Printf("Added schedule %d (%s) to cron scheduler with expression '%s'",
		schedule.ID, schedule.ScheduleName, schedule.CronExpression)
}

// executeScheduledScan executes a scheduled scan.
func (s *Server) executeScheduledScan(schedule db.ScanSchedule) {
	log.Printf("Executing scheduled scan: %s (ID: %d)", schedule.ScheduleName, schedule.ID)

	// Check if agent is still available
	if !schedule.AgentID.Valid {
		log.Printf("Schedule %d has invalid agent ID", schedule.ID)
		return
	}

	agent, err := s.queries.GetAgent(context.Background(), schedule.AgentID.Int64)
	if err != nil {
		log.Printf("Failed to get agent for schedule %d: %v", schedule.ID, err)
		return
	}

	if agent.Status != StatusOnline {
		log.Printf("Agent %d is not online, skipping scheduled scan %d", agent.ID, schedule.ID)
		return
	}

	// Create a scan job
	job, err := s.queries.CreateScanJob(context.Background(), db.CreateScanJobParams{
		AgentID:     schedule.AgentID,
		IpRange:     schedule.IpRange,
		ScanType:    schedule.ScanType,
		ScheduledAt: pgtype.Timestamp{Time: time.Now(), Valid: true},
	})
	if err != nil {
		log.Printf("Failed to create scheduled scan job: %v", err)
		return
	}

	// Send job to agent via WebSocket if connected
	if s.hub.IsAgentConnected(schedule.AgentID.Int64) {
		jobData, _ := json.Marshal(job)
		message := WebSocketMessage{
			Type:    MessageTypeJobAssigned,
			AgentID: schedule.AgentID.Int64,
			Data:    jobData,
		}
		messageBytes, _ := json.Marshal(message)
		s.hub.SendToAgent(schedule.AgentID.Int64, messageBytes)
		log.Printf("Scheduled job %d pushed to agent %d via WebSocket", job.ID, schedule.AgentID.Int64)
	}

	// Update last run time and calculate next run time
	cronSchedule, err := cron.ParseStandard(schedule.CronExpression)
	if err != nil {
		log.Printf("Failed to parse cron expression for schedule %d: %v", schedule.ID, err)
		return
	}

	nextRun := cronSchedule.Next(time.Now())
	err = s.queries.UpdateScheduleNextRun(context.Background(), db.UpdateScheduleNextRunParams{
		ID:        schedule.ID,
		NextRunAt: pgtype.Timestamp{Time: nextRun, Valid: true},
	})
	if err != nil {
		log.Printf("Failed to update schedule last run time: %v", err)
	}

	// Broadcast job creation to frontend via WebSocket
	s.frontendHub.BroadcastEvent("scheduled_job_created", job)

	log.Printf("Scheduled scan job %d created for schedule %s", job.ID, schedule.ScheduleName)
}
