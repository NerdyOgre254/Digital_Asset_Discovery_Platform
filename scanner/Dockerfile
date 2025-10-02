FROM golang:1.25-alpine AS builder

# Install nmap with scripts and build dependencies
RUN apk add --no-cache nmap nmap-scripts git ca-certificates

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

# Install nmap with scripts (runtime dependency)
RUN apk add --no-cache nmap nmap-scripts ca-certificates

WORKDIR /app

# Copy the binary from builder
COPY --from=builder /app/scanner .

# Config directory will be mounted at runtime via volume
# Example: docker run -v ./config:/app/config scanner

ENTRYPOINT ["./scanner"]
