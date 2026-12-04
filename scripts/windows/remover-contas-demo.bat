@echo off
cd /d "%~dp0..\.."
set "PNPM=pnpm"
where pnpm >nul 2>nul || set "PNPM=npx --yes pnpm"
set "LOG=%~dp0remover-contas-demo.log"
echo INICIO > "%LOG%"
call %PNPM% exec tsx scripts/remover-contas-demo.ts >> "%LOG%" 2>&1
echo EXIT=%errorlevel% >> "%LOG%"
timeout /t 3
