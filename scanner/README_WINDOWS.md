# Running Scanner on Windows (Native)

## Why Not Docker on Windows?

**Docker on Windows cannot capture MAC addresses properly** due to how Windows handles container networking (Hyper-V/WSL2 network translation).

The backend requires MAC addresses to uniquely identify and track devices. Running in Docker on Windows results in:
- Missing MAC addresses in scan results
- Devices not being added to the database
- "Last seen" timestamps never updating
- Incomplete device discovery

## Prerequisites

1. **Nmap** - Download from https://nmap.org/download.html
   - During installation, ensure "Add to PATH" is selected
   - Verify installation: `nmap --version`

## Setup

1. **Configure settings**
   ```bash
   cd scanner/config
   copy settings.toml.example settings.toml
   ```

2. **Edit `config/settings.toml`**
   - Set `Hostname` to your backend URL (e.g., `http://localhost` or `http://your-server:port`)
   - Set `APINickname` and `APIKey` (create these in the web app first)
   - Optionally adjust `IPRange`, `Scantype`, etc.

3. **Build the scanner**
   ```bash
   cd scanner
   build.bat
   ```
   This creates `scanner.exe`

## Running

### Headless Mode (Recommended)

Simply run:
```bash
run-headless.bat
```

Or double-click `run-headless.bat`

The scanner will:
- Register with the backend
- Connect via WebSocket
- Wait for scan jobs from the web interface
- Execute scans when assigned
- Report results back automatically

### Manual Mode (One-time scan)

Run from command prompt:
```bash
scanner.exe
```

This performs a single scan of the configured IP range and exits.

**Note:** If MAC addresses aren't being captured, you may need to run as Administrator. Most modern nmap installations work without admin rights.

## Troubleshooting

### "No MAC addresses detected"
- Try running as Administrator (right-click → Run as administrator)
- Older nmap versions may require elevated privileges
- Check that Windows Firewall isn't blocking nmap
- Verify nmap installation: `nmap -sn 192.168.1.1` should show MAC

### "Authentication failed"
- Verify your API credentials in `config/settings.toml`
- Create an API user in the web app under Settings → API Users

### "No devices found"
- Check your IP range matches your network (e.g., `192.168.1.0/24`)
- Verify nmap can reach devices: `nmap -sn 192.168.1.0/24`
- Ensure devices are powered on and network-accessible

### "WebSocket connection failed"
- Verify backend is running and accessible
- Check `Hostname` in settings.toml matches your backend URL
- Ensure no firewall is blocking the connection

## Comparing Deployment Options

| Feature | Docker (Windows) | Native (Windows) | Docker (Linux) |
|---------|------------------|------------------|----------------|
| MAC Address Capture | ❌ Missing | ✅ Works | ✅ Works |
| Device Tracking | ❌ Broken | ✅ Works | ✅ Works |
| Last Seen Updates | ❌ Never updates | ✅ Updates | ✅ Updates |
| Setup Complexity | ⚠️ Simple but broken | ⚠️ Requires Nmap | ✅ Simple |
| Admin Rights | Not required | Usually not required* | Uses capabilities |

**Recommendation:**
- **Windows:** Use native scanner (this guide)
- **Linux:** Use Docker with `docker compose up -d` (works fine with CAP_NET_RAW)

## Deployment

For permanent deployment as a Windows service, consider using [NSSM (Non-Sucking Service Manager)](https://nssm.cc/):

```bash
# Install NSSM
# Download from https://nssm.cc/download

# Install scanner as service
nssm install Scanner "C:\path\to\scanner\scanner.exe" --headless
nssm set Scanner AppDirectory "C:\path\to\scanner"
nssm start Scanner
```
