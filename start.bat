@echo off
title Desk Pet
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed.
  echo Install the LTS version from https://nodejs.org and run this again.
  pause
  exit /b 1
)
if not exist node_modules\electron\package.json (
  echo First run: downloading what Desk Pet needs. This takes a minute or two...
  call npm install
  if errorlevel 1 (
    echo Something went wrong while installing.
    pause
    exit /b 1
  )
)
echo Starting Desk Pet. Look at the top-right corner of your screen.
call npm start
if errorlevel 1 (
  echo Desk Pet could not start. The message above may say why.
  pause
)
