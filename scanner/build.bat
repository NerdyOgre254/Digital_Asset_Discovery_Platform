@echo off
REM Build scanner for Windows
echo Building scanner.exe...
go build -o scanner.exe main.go
if %ERRORLEVEL% EQU 0 (
    echo Build successful! scanner.exe created.
) else (
    echo Build failed!
    exit /b 1
)
