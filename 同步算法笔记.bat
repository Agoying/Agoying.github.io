@echo off
chcp 65001 >nul
setlocal
set "PS1=%~dp0tools\sync-notes.ps1"
if not exist "%PS1%" set "PS1=E:\GitHub\Agoying.github.io\tools\sync-notes.ps1"
if not exist "%PS1%" (
  echo ’“≤ªµΩ sync-notes.ps1
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%"
echo.
pause
