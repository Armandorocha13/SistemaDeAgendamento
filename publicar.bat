@echo off
cd /d "%~dp0"
set "LOG=%~dp0publicar.log"
echo INICIO > "%LOG%"
git checkout main >> "%LOG%" 2>&1
if errorlevel 1 goto erro
git merge --ff-only reformulacao-hora-certa >> "%LOG%" 2>&1
if errorlevel 1 goto erro
git push origin main >> "%LOG%" 2>&1
if errorlevel 1 goto erro
git push origin reformulacao-hora-certa >> "%LOG%" 2>&1
echo PUBLICADO >> "%LOG%"
git log --oneline -1 origin/main >> "%LOG%" 2>&1
timeout /t 5
exit /b 0
:erro
echo FALHOU >> "%LOG%"
type "%LOG%"
pause
exit /b 1
