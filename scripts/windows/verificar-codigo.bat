@echo off
cd /d "%~dp0..\.."
title Hora Certa - verificando codigo
set "PNPM=pnpm"
where pnpm >nul 2>nul || set "PNPM=npx --yes pnpm"
set "LOG=%~dp0verificar-codigo.log"
echo INICIO > "%LOG%"
echo Verificando tipos (tsc)...
echo ===== TSC ===== >> "%LOG%"
call %PNPM% exec tsc --noEmit --pretty false >> "%LOG%" 2>&1
echo TSC_EXIT=%errorlevel% >> "%LOG%"
echo Rodando lint...
echo ===== LINT ===== >> "%LOG%"
call %PNPM% exec eslint . >> "%LOG%" 2>&1
echo LINT_EXIT=%errorlevel% >> "%LOG%"
echo Rodando build (pode levar alguns minutos)...
echo ===== BUILD ===== >> "%LOG%"
call %PNPM% exec next build >> "%LOG%" 2>&1
echo BUILD_EXIT=%errorlevel% >> "%LOG%"
echo CONCLUIDO >> "%LOG%"
echo.
echo Verificacao concluida. Resultado em verificar-codigo.log
timeout /t 5
