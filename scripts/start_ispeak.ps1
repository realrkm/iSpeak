# One-command HTTPS launcher for iSpeak (Offline Local AI Engine + Next.js Voice Studio)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$VenvPython = Join-Path $Root "backend\.venv\Scripts\python.exe"
$ModelsDir = Join-Path $Root "models"
$CertFile = Join-Path $Root "certs\ispeak-cert.pem"
$KeyFile = Join-Path $Root "certs\ispeak-key.pem"

Write-Host "Starting iSpeak Offline Multilingual Voice Studio (HTTPS)..." -ForegroundColor Cyan

# Ensure local SAN TLS certificates exist (localhost + Wi-Fi LAN IP)
if (-not ((Test-Path $CertFile) -and (Test-Path $KeyFile))) {
    Write-Host "[TLS] Generating local offline SAN HTTPS certificate..." -ForegroundColor Yellow
    & $VenvPython (Join-Path $Root "scripts\generate_certs.py")
}

# Optional: Start local llama-server for Google Gemma Q4 if binary + weights exist
$LlamaBin = Join-Path $ModelsDir "llama-server.exe"
$GemmaModel = Join-Path $ModelsDir "gemma-3-4b-it-Q4_K_M.gguf"
if ((Test-Path $LlamaBin) -and (Test-Path $GemmaModel)) {
    Write-Host "[MoE] Launching local Google Gemma server on http://127.0.0.1:8081 ..." -ForegroundColor Green
    Start-Process -FilePath $LlamaBin -ArgumentList "-m `"$GemmaModel`" --host 127.0.0.1 --port 8081 --threads 4 -c 4096" -WindowStyle Minimized
}

Write-Host "[API] Launching FastAPI local engine on https://127.0.0.1:8000 ..." -ForegroundColor Green
Start-Process -FilePath $VenvPython -ArgumentList "-m uvicorn app.main:app --host 127.0.0.1 --port 8000 --ssl-keyfile `"$KeyFile`" --ssl-certfile `"$CertFile`"" -WorkingDirectory (Join-Path $Root "backend") -WindowStyle Minimized

Write-Host "[UI]  Launching Next.js HTTPS Voice Studio on https://localhost:3000 ..." -ForegroundColor Green
Set-Location (Join-Path $Root "frontend")
npm run start
