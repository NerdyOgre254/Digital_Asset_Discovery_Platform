@echo off
REM Run scanner in headless mode

echo Running scanner in headless mode...
echo Make sure nmap is installed and in your PATH!
echo.
echo NOTE: If nmap doesn't capture MAC addresses, try running as Administrator
echo.

scanner.exe --headless
