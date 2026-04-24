@echo off
title MyPhoneSaaS PRO MAX - Dashboard Launcher
color 0b

echo.
echo  [*] Checking Dashboard Port (3000)...
netstat -ano | findstr :3000 > nul
if %errorlevel% == 0 (
    echo  [!] Port 3000 occupied. Force recovering...
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000') do taskkill /f /pid %%a > nul 2>&1
)

echo  [*] Launching Premium UI...
cd dashboard
npm run dev
pause
