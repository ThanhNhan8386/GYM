@echo off
echo ========================================
echo IMPORT DATABASE GYM
echo ========================================
echo.

REM Đường dẫn đến file SQL
set SQL_FILE=d:\NAM4\gym\Gym.sql

REM Thông tin database
set DB_NAME=gym1
set DB_USER=postgres
set DB_PASSWORD=zzz

echo Dang import database...
echo.

REM Import database
psql -U %DB_USER% -d %DB_NAME% -f "%SQL_FILE%"

echo.
echo ========================================
echo HOAN THANH!
echo ========================================
pause
