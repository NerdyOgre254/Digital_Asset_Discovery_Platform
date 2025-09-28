This project uses [Lefthook](https://github.com/evilmartians/lefthook) for managing git hooks. It's a Go-native tool that runs linting and formatting checks automatically.

## Installation for Team Members

### First: Install Lefthook via Go (Recommended)
```bash
go install github.com/evilmartians/lefthook@latest
```

### Activate Hooks
After installing Lefthook, run this once in the project root:
```bash
lefthook install
```

## How It Works
- Pre-commit (Warns on code that fails checks)
- Pre-push (Blocks code that fails checks)


## What Gets Checked

### Backend (Go)
- `gofmt` - Code formatting
- `goimports` - Import management
- `golangci-lint` - Comprehensive linting
- `go mod tidy` - Module dependency cleanup

### Frontend
- ESLint for both `frontend/app/` (React Native) and `frontend/website/` (React)
- Automatic formatting fixes where possible

## Manual Commands

```bash
# Test pre-commit hooks (warnings only)
lefthook run pre-commit

# Test pre-push hooks (comprehensive)
lefthook run pre-push

# Run backend linter directly (if needed)
cd backend/apis && golangci-lint run

# Format Go code manually
cd backend/apis && gofmt -w -s .
cd scanner && gofmt -w -s .
```

## Troubleshooting
1. **Hooks not running**: Make sure you ran `lefthook install` in the project root
2. **Command not found**: Install Lefthook using one of the methods above