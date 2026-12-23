@echo off
rem Adds a "Desk Pet" shortcut to the Start menu so Windows search can find it.
rem Run it again if you move this folder.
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
  if errorlevel 1 goto failed
)
rem Loading the electron package downloads the program itself if it is missing.
node -e "require('electron')"
if errorlevel 1 goto failed

node_modules\electron\dist\electron.exe scripts\start-menu.js
if errorlevel 1 goto failed
echo Done! Press the Windows key, type "Desk Pet", and press Enter.
echo To keep it on the taskbar, right-click it in the search results and choose "Pin to taskbar".
pause
exit /b 0

:failed
echo Something went wrong. The message above may say why.
pause
exit /b 1
