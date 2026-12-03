@echo off
cd /d "%~dp0"
title Hora Certa - servidor de desenvolvimento
where pnpm >nul 2>nul
if %errorlevel%==0 (
  pnpm dev
) else (
  npx --yes pnpm dev
)
pause
