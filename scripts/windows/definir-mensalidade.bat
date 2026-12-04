@echo off
cd /d "%~dp0..\.."
set "PNPM=pnpm"
where pnpm >nul 2>nul || set "PNPM=npx --yes pnpm"
set "LOG=%~dp0definir-mensalidade.log"
echo INICIO > "%LOG%"
call %PNPM% exec tsx scripts/definir-mensalidade.ts 1499 >> "%LOG%" 2>&1
echo EXIT=%errorlevel% >> "%LOG%"
timeout /t 3
