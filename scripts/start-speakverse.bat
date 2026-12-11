@echo off
title Lumixora SpeakVerse Launcher
echo ========================================================
echo   LUMIXORA SPEAKVERSE - AI VOICE METAVERSE LAUNCHER
echo ========================================================
echo.

cd /d "%~dp0\..\speakverse"

echo [1/2] Launching SpeakVerse Next.js App on http://localhost:3000 ...
start "SpeakVerse Next.js Server" cmd /k "npm run dev"

echo Waiting 5 seconds for Next.js to initialize...
timeout /t 5 /nobreak >nul

echo [2/2] Opening Cloudflare Quick Tunnel to port 3000...
echo.
echo ========================================================
echo   COPY THE trycloudflare.com URL DISPLAYED BELOW
echo   AND PASTE IT IN: Lumixora -^> SpeakVerse -^> Tunnel Settings
echo ========================================================
echo.

cloudflared tunnel --url http://localhost:3000
pause