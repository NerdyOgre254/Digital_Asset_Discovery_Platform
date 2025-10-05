# Running Scanner on Linux (Docker)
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

## Troubleshooting

### Scanner exits immediately
- Check logs: `docker compose logs scanner`
- Verify settings.toml is configured correctly
- Ensure backend is accessible from the scanner container

### No MAC addresses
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
docker compose up -build
```