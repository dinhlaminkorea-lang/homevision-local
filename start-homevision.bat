@echo off
chcp 65001 >nul
title HomeVision Local - Tro ly Kien truc
cd /d "%~dp0"

if not exist "node_modules" (
  echo Dang cai dat thu vien lan dau...
  call npm install
)

start "" cmd /c "timeout /t 2 >nul & start http://localhost:5173"
echo Dang khoi dong HomeVision Local tai http://localhost:5173 ...
call npx vite --port 5173
pause
