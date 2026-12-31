@echo off
title Frelora accounts test: new admin password
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js is not installed on this computer yet.
  echo Install the LTS version from https://nodejs.org and then open START again.
  echo.
  pause
  exit /b 1
)
node start.cjs --new-admin
pause
