@echo off
title MyPhoneSaaS PRO MAX - Backend Tunnel
color 0a

echo.
echo  [*] Checking Backend Port (5000)...
netstat -ano | findstr :5000 > nul
if %errorlevel% == 0 (
    echo  [!] Port 5000 occupied. Force recovering...
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do taskkill /f /pid %%a > nul 2>&1
)

echo  [*] Launching Secured Tunnel...
cd backend
node index.js
pause
