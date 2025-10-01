FROM golang:1.25-alpine AS builder

# Install nmap and build dependencies
RUN apk add --no-cache nmap git ca-certificates

WORKDIR /app

# Copy dependency files
COPY go.mod go.sum ./
RUN go mod download

# Copy source code
COPY main.go ./

# Build the scanner binary
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o scanner .

# Final stage - minimal runtime image
FROM alpine:latest

# Install nmap (runtime dependency)
RUN apk add --no-cache nmap ca-certificates

WORKDIR /app

# Copy the binary from builder
COPY --from=builder /app/scanner .

# Create config directory for settings.toml
RUN mkdir -p config

# Mount point for configuration
VOLUME ["/app/config"]

ENTRYPOINT ["./scanner"]
