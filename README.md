# Digital Asset Discovery Platform

The Digital Asset Discovery Platform is a comprehensive network security tool designed to help security professionals, IT managers, and researchers discover, identify, and analyze digital assets across Layer 2 and Layer 3 networks.

This platform combines network scanning capabilities, providing real-time security assessments. Deploy a lightweight scanner on target networks, and monitor everything from a centralized mobile or web interface.

### Backend (`backend/`)
Go-based microservices using the Fiber framework, coordinated via Docker Compose. Each service handles specific functionality:
- **auth**: User authentication and JWT token management
- **setup**: Database initialization and schema management
- **status**: Agent health monitoring and heartbeat tracking
- **scan**: Network scan result processing and storage
- **access**: Device and network access management

**Database:** PostgreSQL with automated migrations. Uses `sqlc` for type-safe query generation from SQL files.

**Deployment:** All services containerized with hot-reload for development. Caddy reverse proxy handles routing and serves static documentation.

### Frontend

**Mobile App (`frontend/app/`):** React Native with Expo
- Cross-platform mobile interface for network monitoring
- UI components from React Native Reusables (shadcn/ui port)
- NativeWind/Tailwind CSS for styling

**Web App (`frontend/website/`):** React with Vite
- A modern react application

### Scanner (`scanner/`)
Standalone dockerised Go application deployed on target networks. Performs network discovery using Nmap and communicates findings back to the management server. Configured via TOML file for flexible deployment scenarios.

## Build Instructions

### Prerequisites
- Docker and Docker Compose
- Node.js (v18+) for frontend development

### Backend

Build and start all backend services:

```bash
cd backend
docker compose up --build
```

This will start:
- PostgreSQL database
- All microservices (auth, setup, status, scan, access)
- Caddy reverse proxy on port 80/443

The setup service automatically runs database migrations on startup.

**Development:** Services include file watchers and will automatically reload on code changes.

### Frontend - Mobile App

```bash
cd frontend/app
npm install
npx expo start
```

Options:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app for physical device testing

**Linting:**
```bash
npm run lint:fix    # Auto-fix issues
```

**Adding UI Components:**
```bash
npx @react-native-reusables/cli@latest add [component-name] -y
```

### Frontend - Website

```bash
cd frontend/website
npm install
npm run build       # Copies compiled files into backend static site directory
```

### Scanner

Build and run the network scanner:

```bash
cd scanner
docker build -t scanner .
docker run scanner
```

Configure the scanner by editing `config/settings.toml` before building the Docker image.

The scanner is fully containerized and does not require Go installation.

## Development Workflow

1. **Start backend services:** `cd backend && docker compose up`
2. **Start frontend development:** Choose mobile app or website, run respective dev command
3. **Make changes:** File watchers will auto-reload services
4. **Run linting:** Always lint frontend code before committing
5. **Test scanner:** Build Docker image and run locally before deploying to target networks

## Database Management

**Migrations:** Located in `backend/apis/db/migrations/`

To create a new migration file:
```bash
cd backend/apis
dbmate new migration_name
```

Note: The setup microservice runs migrations automatically on startup. Do not run `dbmate up` manually.

**Queries:** Write SQL queries in `backend/apis/db/queries/` files (e.g., `UserQueries.sql`)

After adding queries, generate type-safe Go code:
```bash
cd backend/apis/db
sqlc generate
```

The generated Go code will be available in `backend/apis/db/` and can be imported in your services.

**Connection:** PostgreSQL with pgx driver, automatically managed by the setup service

## Project Documents

- **Project Charter:** [Group3_ProjectCharter.docx](Group3_ProjectCharter.docx)
- **Project Management Plan:** [Group3_PMPlan.docx](Group3_PMPlan.docx)

## Team

**Benjamin Birchall** - Team Leader
**Jayden Hawkes** - Deputy Team Leader
**Nicole Babb** - Team Member
**Shane Henderson** - Team Member
**Hayden McKenzie** - Team Member
**Jarrod Strong** - Team Member

---

Built with Go, sqlc, dmate, React, React Native, PostgreSQL, and Docker.
