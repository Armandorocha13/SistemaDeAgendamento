@echo off
cd /d "%~dp0"
title Hora Certa - atualizando banco
set "PNPM=pnpm"
where pnpm >nul 2>nul || set "PNPM=npx --yes pnpm"
set "LOG=%~dp0atualizar-banco.log"
echo INICIO > "%LOG%"
echo Desligando o servidor da porta 3000...
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do taskkill /PID %%p /T /F >nul 2>nul
timeout /t 3 /nobreak >nul
echo.
echo Atualizando o banco Neon (prisma db push)...
call %PNPM% exec prisma db push >> "%LOG%" 2>&1
if errorlevel 1 (
  echo FALHOU_DB_PUSH >> "%LOG%"
  type "%LOG%"
  echo.
  echo ERRO no db push. Nada foi alterado. Veja a mensagem acima.
  pause
  exit /b 1
)
echo.
echo Gerando o Prisma Client...
call %PNPM% exec prisma generate >> "%LOG%" 2>&1
if errorlevel 1 (
  echo FALHOU_GENERATE >> "%LOG%"
  type "%LOG%"
  echo.
  echo ERRO no prisma generate. Veja a mensagem acima.
  pause
  exit /b 1
)
echo CONCLUIDO >> "%LOG%"
type "%LOG%"
echo.
echo Tudo certo! Religando o servidor...
start "" "%~dp0iniciar-dev.bat"
timeout /t 8
