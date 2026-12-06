@echo off
cd /d "%~dp0..\.."
title Hora Certa - Sprint 0 (migrations e limpeza)
set "PNPM=pnpm"
where pnpm >nul 2>nul || set "PNPM=npx --yes pnpm"
set "LOG=%~dp0sprint0.log"
echo INICIO > "%LOG%"
echo ===== BASELINE ===== >> "%LOG%"
call %PNPM% exec prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script --output prisma/migrations/0_init/migration.sql >> "%LOG%" 2>&1
echo BASELINE_EXIT=%errorlevel% >> "%LOG%"
echo ===== DRIFT (banco de producao x schema) ===== >> "%LOG%"
call %PNPM% exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script >> "%LOG%" 2>&1
echo DRIFT_EXIT=%errorlevel% >> "%LOG%"
echo ===== REMOVE DEPS ===== >> "%LOG%"
call %PNPM% remove @ai-sdk/openai @ai-sdk/react ai @prisma/adapter-better-sqlite3 better-sqlite3 @stripe/stripe-js stripe googleapis shiki streamdown next-themes @tailwindcss/typography >> "%LOG%" 2>&1
echo REMOVE_EXIT=%errorlevel% >> "%LOG%"
echo ===== TSC ===== >> "%LOG%"
call %PNPM% exec tsc --noEmit --pretty false >> "%LOG%" 2>&1
echo TSC_EXIT=%errorlevel% >> "%LOG%"
echo ===== LINT ===== >> "%LOG%"
call %PNPM% exec eslint . >> "%LOG%" 2>&1
echo LINT_EXIT=%errorlevel% >> "%LOG%"
echo ===== BUILD ===== >> "%LOG%"
call %PNPM% exec next build >> "%LOG%" 2>&1
echo BUILD_EXIT=%errorlevel% >> "%LOG%"
echo CONCLUIDO >> "%LOG%"
