Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "   LUMIXORA SPEAKVERSE - AI VOICE METAVERSE LAUNCHER    " -ForegroundColor Yellow
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$SpeakVerseDir = Join-Path $ScriptDir "..\speakverse"

Set-Location $SpeakVerseDir

Write-Host "[1/2] Starting SpeakVerse Next.js App on http://localhost:3000..." -ForegroundColor Green
Start-Process cmd.exe -ArgumentList "/k cd /d `"$SpeakVerseDir`" && npm run dev"

Write-Host "Waiting 5 seconds for Next.js server to spin up..." -ForegroundColor Gray
Start-Sleep -Seconds 5

Write-Host "[2/2] Opening Cloudflare Quick Tunnel on port 3000..." -ForegroundColor Green
Write-Host "Look for the https://*.trycloudflare.com URL below!" -ForegroundColor Yellow
Write-Host ""

& cloudflared tunnel --url http://localhost:3000
