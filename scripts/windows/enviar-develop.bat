@echo off
cd /d "%~dp0..\.."
set "LOG=%~dp0enviar.log"
echo INICIO > "%LOG%"
git push origin reformulacao-hora-certa >> "%LOG%" 2>&1
echo PUSH_BRANCH_EXIT=%errorlevel% >> "%LOG%"
git push origin reformulacao-hora-certa:develop >> "%LOG%" 2>&1
echo PUSH_DEVELOP_EXIT=%errorlevel% >> "%LOG%"
echo CONCLUIDO >> "%LOG%"
