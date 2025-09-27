package main

import (
	"api/db"
	"context"
	"encoding/json"
	"log"
	"net/netip"
	"os"
	"strconv"
	"time"

	authenticate "api/middleware"

	"github.com/gofiber/fiber/v3"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Server struct {
	queries *db.Queries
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

// @title Agent Management API
// @version 0.1
// @description Service for managing network scanning agents and scheduling scans
// @host localhost
func main() {
	app := fiber.New()
	pgctx := context.Background()
	log.Println("Starting agent service on :8080")

	conn, err := pgxpool.New(pgctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal("Could not connect to db")
	}
	defer conn.Close()
	server := &Server{db.New(conn)}

	app.Use(authenticate.RequireLogin)

	// Agent management endpoints
	app.Post("/agent/register", server.registerAgent)
	app.Get("/agent/list", server.listAgents)
	app.Get("/agent/:id", server.getAgent)
	app.Post("/agent/:id/heartbeat", server.updateHeartbeat)
	app.Delete("/agent/:id", server.deleteAgent)

	// Job management endpoints
	app.Post("/agent/job", server.createJob)
	app.Get("/agent/jobs", server.listJobs)
	app.Get("/agent/:id/jobs", server.getJobsForAgent)
	app.Get("/agent/jobs/pending", server.getPendingJobs)
	app.Put("/agent/job/:id/status", server.updateJobStatus)

	// Schedule management endpoints
	app.Post("/agent/schedule", server.createSchedule)
	app.Get("/agent/schedules", server.listSchedules)
	app.Get("/agent/:id/schedules", server.getSchedulesForAgent)
	app.Put("/agent/schedule/:id/active", server.updateScheduleStatus)
	app.Delete("/agent/schedule/:id", server.deleteSchedule)

	log.Fatal(app.Listen(":8080"))
}

// registerAgent godoc
// @Summary Register or update an agent
// @Description Registers a new agent or updates an existing one
// @Tags agent
// @Accept json
// @Produce json
// @Param agent body AgentRequest true "Agent information"
// @Success 200 {object} map[string]interface{} "Agent registered successfully"
// @Failure 400 {string} string "Invalid request body"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/register [post]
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

	agent, err := s.queries.RegisterAgent(c.RequestCtx(), db.RegisterAgentParams{
		AgentName:    req.AgentName,
		Hostname:     pgtype.Text{String: req.Hostname, Valid: req.Hostname != ""},
		IpAddress:    ipAddr,
		Status:       "online",
		Capabilities: capabilitiesJSON,
	})
	if err != nil {
		log.Printf("Failed to register agent: %v", err)
		return c.Status(500).SendString("Failed to register agent")
	}

	return c.JSON(agent)
}

// listAgents godoc
// @Summary List all agents
// @Description Retrieves a paginated list of all agents
// @Tags agent
// @Accept json
// @Produce json
// @Param limit query int false "Number of records to return" default(50)
// @Param offset query int false "Number of records to skip" default(0)
// @Success 200 {array} map[string]interface{} "List of agents"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/list [get]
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

// getAgent godoc
// @Summary Get agent by ID
// @Description Retrieves a specific agent by ID
// @Tags agent
// @Accept json
// @Produce json
// @Param id path int true "Agent ID"
// @Success 200 {object} map[string]interface{} "Agent information"
// @Failure 400 {string} string "Invalid agent ID"
// @Failure 404 {string} string "Agent not found"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/{id} [get]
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

// updateHeartbeat godoc
// @Summary Update agent heartbeat
// @Description Updates the last heartbeat time for an agent
// @Tags agent
// @Accept json
// @Produce plain
// @Param id path int true "Agent ID"
// @Success 200 {string} string "Heartbeat updated"
// @Failure 400 {string} string "Invalid agent ID"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/{id}/heartbeat [post]
func (s *Server) updateHeartbeat(c fiber.Ctx) error {
	idStr := c.Params("id")
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil {
		return c.Status(400).SendString("Invalid agent ID")
	}

	err = s.queries.UpdateAgentHeartbeat(c.RequestCtx(), db.UpdateAgentHeartbeatParams{
		ID:     id,
		Status: "online",
	})
	if err != nil {
		log.Printf("Failed to update heartbeat for agent %d: %v", id, err)
		return c.Status(500).SendString("Failed to update heartbeat")
	}

	return c.SendString("Heartbeat updated")
}

// deleteAgent godoc
// @Summary Delete an agent
// @Description Deletes an agent and all associated jobs and schedules
// @Tags agent
// @Accept json
// @Produce plain
// @Param id path int true "Agent ID"
// @Success 200 {string} string "Agent deleted"
// @Failure 400 {string} string "Invalid agent ID"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/{id} [delete]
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

// createJob godoc
// @Summary Create a scan job
// @Description Creates a new scan job for an agent
// @Tags job
// @Accept json
// @Produce json
// @Param job body JobRequest true "Job information"
// @Success 200 {object} map[string]interface{} "Job created successfully"
// @Failure 400 {string} string "Invalid request body"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/job [post]
func (s *Server) createJob(c fiber.Ctx) error {
	var req JobRequest
	if err := c.Bind().JSON(&req); err != nil {
		return c.Status(400).SendString("Invalid request body")
	}

	if req.AgentID == 0 || req.IPRange == "" {
		return c.Status(400).SendString("Agent ID and IP range are required")
	}

	// Set defaults
	if req.ScanType == "" {
		req.ScanType = "-A"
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

	return c.JSON(job)
}

// listJobs godoc
// @Summary List all jobs
// @Description Retrieves a paginated list of all scan jobs
// @Tags job
// @Accept json
// @Produce json
// @Param limit query int false "Number of records to return" default(50)
// @Param offset query int false "Number of records to skip" default(0)
// @Success 200 {array} map[string]interface{} "List of scan jobs"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/jobs [get]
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

// getJobsForAgent godoc
// @Summary Get jobs for specific agent
// @Description Retrieves jobs assigned to a specific agent
// @Tags job
// @Accept json
// @Produce json
// @Param id path int true "Agent ID"
// @Param limit query int false "Number of records to return" default(50)
// @Param offset query int false "Number of records to skip" default(0)
// @Success 200 {array} map[string]interface{} "List of jobs for agent"
// @Failure 400 {string} string "Invalid agent ID"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/{id}/jobs [get]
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

// getPendingJobs godoc
// @Summary Get pending jobs
// @Description Retrieves jobs that are ready to be executed
// @Tags job
// @Accept json
// @Produce json
// @Param limit query int false "Number of records to return" default(10)
// @Success 200 {array} map[string]interface{} "List of pending jobs"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/jobs/pending [get]
func (s *Server) getPendingJobs(c fiber.Ctx) error {
	limit, _ := strconv.Atoi(c.Query("limit", "10"))

	jobs, err := s.queries.ListPendingJobs(c.RequestCtx(), int32(limit))
	if err != nil {
		log.Printf("Failed to get pending jobs: %v", err)
		return c.Status(500).SendString("Failed to get pending jobs")
	}

	return c.JSON(jobs)
}

// updateJobStatus godoc
// @Summary Update job status
// @Description Updates the status of a scan job
// @Tags job
// @Accept json
// @Produce plain
// @Param id path int true "Job ID"
// @Param status body object{status=string} true "Job status"
// @Success 200 {string} string "Job status updated"
// @Failure 400 {string} string "Invalid job ID or status"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/job/{id}/status [put]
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

	return c.SendString("Job status updated")
}

// createSchedule godoc
// @Summary Create a scan schedule
// @Description Creates a new recurring scan schedule for an agent
// @Tags schedule
// @Accept json
// @Produce json
// @Param schedule body ScheduleRequest true "Schedule information"
// @Success 200 {object} map[string]interface{} "Schedule created successfully"
// @Failure 400 {string} string "Invalid request body"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/schedule [post]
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
		req.ScanType = "-A"
	}

	// For now, set next run to now - in production, you'd parse the cron expression
	nextRun := pgtype.Timestamp{Time: time.Now(), Valid: true}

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

	return c.JSON(schedule)
}

// listSchedules godoc
// @Summary List all schedules
// @Description Retrieves a paginated list of all scan schedules
// @Tags schedule
// @Accept json
// @Produce json
// @Param limit query int false "Number of records to return" default(50)
// @Param offset query int false "Number of records to skip" default(0)
// @Success 200 {array} map[string]interface{} "List of scan schedules"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/schedules [get]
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

// getSchedulesForAgent godoc
// @Summary Get schedules for specific agent
// @Description Retrieves schedules assigned to a specific agent
// @Tags schedule
// @Accept json
// @Produce json
// @Param id path int true "Agent ID"
// @Param limit query int false "Number of records to return" default(50)
// @Param offset query int false "Number of records to skip" default(0)
// @Success 200 {array} map[string]interface{} "List of schedules for agent"
// @Failure 400 {string} string "Invalid agent ID"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/{id}/schedules [get]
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

// updateScheduleStatus godoc
// @Summary Update schedule status
// @Description Activates or deactivates a scan schedule
// @Tags schedule
// @Accept json
// @Produce plain
// @Param id path int true "Schedule ID"
// @Param active body object{active=bool} true "Schedule active status"
// @Success 200 {string} string "Schedule status updated"
// @Failure 400 {string} string "Invalid schedule ID or status"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/schedule/{id}/active [put]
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

	return c.SendString("Schedule status updated")
}

// deleteSchedule godoc
// @Summary Delete a schedule
// @Description Deletes a scan schedule
// @Tags schedule
// @Accept json
// @Produce plain
// @Param id path int true "Schedule ID"
// @Success 200 {string} string "Schedule deleted"
// @Failure 400 {string} string "Invalid schedule ID"
// @Failure 500 {string} string "Internal server error"
// @Router /agent/schedule/{id} [delete]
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