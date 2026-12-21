@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 22.13 or newer.
  pause
  exit /b 1
)
echo Open the local address printed below in your browser.
echo Press Ctrl+C to stop TIDE.
node server.mjs
if errorlevel 1 pause
