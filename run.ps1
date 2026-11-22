# VoltMind Startup Script (PowerShell)
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "           Starting VoltMind Services              " -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan

Write-Host "`n[1/2] Starting Flask Backend API (port 5000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Starting VoltMind Backend API...' -ForegroundColor Cyan; .\.venv\Scripts\python.exe -m api.app"

Write-Host "[2/2] Starting React Vite Frontend (port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Starting VoltMind Frontend UI...' -ForegroundColor Cyan; npm --prefix frontend run dev"

Start-Sleep -Seconds 2

Write-Host "`nBoth services are running:" -ForegroundColor Green
Write-Host "  -> Frontend UI : http://localhost:5173" -ForegroundColor White
Write-Host "  -> Backend API : http://localhost:5000" -ForegroundColor White
Write-Host "===================================================`n" -ForegroundColor Cyan

Start-Process "http://localhost:5173"
