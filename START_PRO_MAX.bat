@echo off
title MyPhoneSaaS PRO MAX - Unified Launcher
color 0b

echo.
echo  ======================================================
echo     MyPhoneSaaS PRO MAX - Production Orchestrator
echo  ======================================================
echo.

:: Check if Backend is already running
netstat -ano | findstr :5000 > nul
if %errorlevel% == 0 (
    echo [!] Backend Port 5000 is occupied. Attempting to restart...
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do taskkill /f /pid %%a > nul 2>&1
)

:: Start Backend
echo [*] Launching Secured Backend Tunnel (Port 5000)...
start "MyPhoneSaaS BACKEND" cmd /c "cd backend && color 0a && echo Starting Tunnel... && node index.js"

:: Wait for Backend to initialize mDNS
timeout /t 3 > nul

:: Check if Dashboard is already running
netstat -ano | findstr :3000 > nul
if %errorlevel% == 0 (
    echo [!] Dashboard Port 3000 is occupied. Attempting to refresh...
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000') do taskkill /f /pid %%a > nul 2>&1
)

:: Start Dashboard
echo [*] Launching Premium Dashboard (Port 3000)...
start "MyPhoneSaaS DASHBOARD" cmd /c "cd dashboard && color 0b && echo Starting Glassmorphism UI... && npm run dev"

echo.
echo  ------------------------------------------------------
echo   SUCCESS: PRO MAX Ecosystem is now active!
echo  ------------------------------------------------------
echo.
echo   [PC] Dashboard: http://localhost:3000
echo   [API] Backend:   http://localhost:5000
echo.
echo  Keep this window open to monitor system health.
echo  Press any key to close this launcher ONLY.
pause > nul
