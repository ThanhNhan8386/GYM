@echo off
echo Importing data to gym1 database...
echo.

cd /d %~dp0

echo Step 1: Importing schema...
psql -U postgres -d gym1 -f gym_schema_standard.sql
if %errorlevel% neq 0 (
    echo Error importing schema!
    pause
    exit /b 1
)

echo.
echo Step 2: Importing seed data...
psql -U postgres -d gym1 -f gym_seed_data_standard.sql
if %errorlevel% neq 0 (
    echo Error importing seed data!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Import completed successfully!
echo ========================================
echo.
pause
