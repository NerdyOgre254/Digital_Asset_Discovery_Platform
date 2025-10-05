# Running Scanner on Windows (Native)
## Why Not Docker on Windows?

**Docker on Windows cannot capture MAC addresses properly due to how it does networking**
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
   cd scanner
   .\build.bat
   This creates `scanner.exe`

## Running

### Headless Mode (Recommended)
in a terminal run
.\run-headless.bat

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
