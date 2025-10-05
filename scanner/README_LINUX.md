# Running Scanner on Linux (Docker)

Docker works great on Linux for the scanner! Unlike Windows, Linux Docker can capture MAC addresses properly with the right capabilities.

## Quick Start

1. **Configure settings**
   ```bash
   cd scanner/config
   cp settings.toml.example settings.toml
   nano settings.toml  # or vim/vi
   ```

2. **Edit settings.toml**
   - Set `Hostname` to your backend URL
   - Set `APINickname` and `APIKey` (create in web app first)
   - Optionally adjust `IPRange`, `Scantype`, etc.

3. **Run with Docker Compose**
   ```bash
   docker compose up -d
   ```

That's it! The scanner will:
- Register with the backend
- Connect via WebSocket
- Wait for scan jobs
- Execute scans with full MAC address capture
- Report results automatically

## How It Works

The [docker-compose.yml](docker-compose.yml) includes:

```yaml
cap_add:
  - NET_RAW    # Required for MAC address capture
  - NET_ADMIN  # Required for network scanning
network_mode: host  # Direct access to host network
```

These capabilities give nmap the permissions it needs without requiring full privileged mode.

## Verification

Check the logs to verify MAC addresses are being captured:

```bash
docker compose logs -f scanner
```

You should see:
```
Processing host 1: IPv4=192.168.1.100, MAC=AA:BB:CC:DD:EE:FF
Added device with MAC AA:BB:CC:DD:EE:FF, ID: 1
```

**No "WARNING: Skipping device - NO MAC ADDRESS" messages!**

## Troubleshooting

### Scanner exits immediately
- Check logs: `docker compose logs scanner`
- Verify settings.toml is configured correctly
- Ensure backend is accessible from the scanner container

### Still no MAC addresses
Some rare cases may require privileged mode. Edit [docker-compose.yml](docker-compose.yml):

```yaml
services:
  scanner:
    privileged: true  # Add this line
    # cap_add:        # Comment out cap_add section
    #   - NET_RAW
    #   - NET_ADMIN
```

Then restart:
```bash
docker compose down
docker compose up -d
```

### Permission denied errors
Ensure the config directory is readable:
```bash
chmod -R 755 config/
```

## Production Deployment

For production, consider:

1. **Using a dedicated network** instead of host mode (more secure but requires port mapping)
2. **Setting resource limits** in docker-compose.yml
3. **Configuring restart policies** (already set to `unless-stopped`)
4. **Using Docker secrets** for API credentials instead of plaintext config

Example with resource limits:
```yaml
services:
  scanner:
    # ... existing config ...
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '0.5'
          memory: 512M
```

## Updating

```bash
# Pull latest changes
git pull

# Rebuild and restart
docker compose down
docker compose build --no-cache
docker compose up -d
```
