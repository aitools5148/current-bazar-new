@echo off
title Current Bazar - Quick Start
echo ============================================
echo  Current Bazar Multi-Vendor Marketplace
echo ============================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found. Please install Node.js 20+
    pause
    exit /b 1
)

echo [1/6] Installing backend dependencies...
cd /d "C:\Users\AiToo\Downloads\Current-Bazar\backend"
call npm install
if %errorlevel% neq 0 exit /b %errorlevel%

if not exist .env (
    copy .env.example .env >nul
    echo [2/6] Created backend .env file. Please edit it with your PostgreSQL credentials and JWT secret.
    echo        Press any key after editing .env...
    pause >nul
) else (
    echo [2/6] Backend .env already exists.
)

echo [3/6] Running Prisma migrations...
call npx prisma migrate dev --name init
if %errorlevel% neq 0 exit /b %errorlevel%
call npx prisma generate
if %errorlevel% neq 0 exit /b %errorlevel%

echo [4/6] Seeding database with categories and products...
call npx prisma db seed
if %errorlevel% neq 0 exit /b %errorlevel%

echo [5/6] Installing frontend dependencies...
cd /d "C:\Users\AiToo\Downloads\Current-Bazar\frontend-new"
call npm install
if %errorlevel% neq 0 exit /b %errorlevel%

if not exist .env.local (
    echo NEXT_PUBLIC_API_URL=http://localhost:5000 > .env.local
    echo Created .env.local with API URL
)

echo [6/6] Starting backend and frontend...
echo.

start "Current Bazar Backend" cmd /k "cd /d C:\Users\AiToo\Downloads\Current-Bazar\backend && npm run dev"
timeout /t 2 >nul
start "Current Bazar Frontend" cmd /k "cd /d C:\Users\AiToo\Downloads\Current-Bazar\frontend-new && npm run dev"

echo.
echo ============================================
echo  Backend running on http://localhost:5000
echo  Frontend running on http://localhost:3000
echo ============================================
echo.
echo Happy Coding!
pause
