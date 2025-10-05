# Quick Start - Windows Scanner

## The Problem You're Experiencing

If you see:
- ⚠️ "Last seen 4d ago" never updates
- Scan history shows weird times
- Scanner finds phantom devices
- Your PC isn't showing up even though scanner logs show it

**Root cause:** Docker on Windows can't capture MAC addresses, and the backend requires MACs to track devices.

## The Solution

Run the scanner **natively on Windows** (not in Docker).

## Steps

### 1. Stop Docker Scanner (if running)
```bash
cd scanner
docker compose down
```

### 2. Install Nmap
- Download: https://nmap.org/download.html (Windows installer)
- **Important:** Check "Add to PATH" during installation
- Verify: Open cmd and run `nmap --version`

### 3. Configure Scanner
```bash
cd config
copy settings.toml.example settings.toml
notepad settings.toml
```

Set these values:
- `Hostname = "http://localhost"` (or your backend URL)
- `APINickname` = your API user (create in web app first)
- `APIKey` = your API key
- `IPRange` = auto-detected, but verify it's correct (e.g., `192.168.1.0/24`)

### 4. Build Scanner
```bash
build.bat
```

This creates `scanner.exe`.

### 5. Run Scanner
**Double-click `run-headless.bat` or run it from command prompt**

You should see:
```
Authenticating with server...
Authentication successful
Agent registered successfully
Connected to WebSocket...
```

### 6. Trigger a Scan from Web Interface
- Go to your web app → Scans page
- Enter an IP range (e.g., `192.168.1.0/24`)
- Click "Start Scan"
- The native scanner will receive and execute the job

### 7. Verify Results
Check the backend logs - you should now see:
```
Processing host 1: IPv4=192.168.1.100, MAC=AA:BB:CC:DD:EE:FF
Added device with MAC AA:BB:CC:DD:EE:FF, ID: 1
```

**No more "WARNING: Skipping device - NO MAC ADDRESS" messages!**

## What Changed?

| Before (Docker) | After (Native) |
|----------------|----------------|
| No MAC addresses captured | ✅ MACs captured |
| Devices skipped | ✅ Devices added |
| "Last seen" never updates | ✅ Updates on every scan |
| Incomplete network view | ✅ Complete network view |

## Troubleshooting

**Scanner can't find nmap:**
```bash
# Check if nmap is in PATH
where nmap

# If not found, add to PATH or reinstall nmap
```

**Still no MAC addresses:**
- Try running as Administrator: Right-click → Run as administrator
- Some virtualized/cloud environments may not support MAC capture
- Test nmap directly: `nmap -sn 192.168.1.1` (should show MAC)
- Verify nmap version supports non-privileged MAC capture
