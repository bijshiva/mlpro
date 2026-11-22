@echo off
echo ===================================================
echo           Starting VoltMind Services
echo ===================================================

echo [1/2] Launching Flask Backend API on http://localhost:5000 ...
start "VoltMind API" cmd /k ".\.venv\Scripts\python.exe -m api.app"

echo [2/2] Launching Vite Frontend on http://localhost:5173 ...
start "VoltMind Frontend" cmd /k "npm --prefix frontend run dev"

echo.
echo Both services are now running!
echo Frontend UI : http://localhost:5173
echo Backend API : http://localhost:5000
echo ===================================================
timeout /t 3 >nul
start http://localhost:5173
