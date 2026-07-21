@echo off
title AgriDrone Control Center - Dev Launcher
echo ========================================================
echo   AGRICULTURE DRONE CONTROL CENTER - SYSTEM LAUNCHER
echo ========================================================
echo.

cd /d "%~dp0"

echo [1/3] Checking dependencies (node_modules)...
if not exist "node_modules\" (
    echo node_modules not found. Installing project dependencies...
    call pnpm install 2>nul || call npm.cmd install
) else (
    echo Dependencies verified OK.
)

echo.
echo [2/3] Launching browser at http://localhost:5173 ...
timeout /t 2 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo [3/3] Starting Vite Development Server...
call npm.cmd run dev

pause
