@echo off
REM Sample Data Management Script for POS App (Windows)
REM This script provides easy commands to manage sample data

set SITE_NAME=dev

if "%1"=="" goto help
if "%1"=="help" goto help
if "%1"=="--help" goto help
if "%1"=="-h" goto help
if "%1"=="add" goto add
if "%1"=="clear" goto clear
if "%1"=="validate" goto validate
if "%1"=="show" goto show
if "%1"=="import" goto import
if "%1"=="reset" goto reset

echo Unknown command: %1
echo.
goto help

:add
echo ================================
echo Adding Sample Data to POS App
echo ================================
bench --site %SITE_NAME% execute pos.fixtures.sample_data.create_sample_data
if %errorlevel% equ 0 (
    echo [32mSample data added successfully![0m
) else (
    echo [31mError: Failed to add sample data[0m
    exit /b 1
)
goto end

:clear
echo ================================
echo Clearing Sample Data from POS App
echo ================================
echo WARNING: This will delete ALL records from POS doctypes!
set /p confirm="Are you sure you want to continue? (yes/no): "
if /i "%confirm%"=="yes" (
    bench --site %SITE_NAME% execute pos.fixtures.sample_data.clear_sample_data
    if %errorlevel% equ 0 (
        echo [32mSample data cleared successfully![0m
    ) else (
        echo [31mError: Failed to clear sample data[0m
        exit /b 1
    )
) else (
    echo Operation cancelled.
)
goto end

:validate
echo ================================
echo Validating Sample Data
echo ================================
bench --site %SITE_NAME% execute pos.fixtures.validate_data.validate_sample_data
goto end

:show
echo ================================
echo Showing Sample Records
echo ================================
bench --site %SITE_NAME% execute pos.fixtures.validate_data.show_sample_records
goto end

:import
echo ================================
echo Importing JSON Fixtures
echo ================================
bench --site %SITE_NAME% import-doc apps/pos/pos/fixtures/sample_data.json
if %errorlevel% equ 0 (
    echo [32mJSON fixtures imported successfully![0m
) else (
    echo [31mError: Failed to import JSON fixtures[0m
    exit /b 1
)
goto end

:reset
call :clear
echo.
call :add
echo.
call :validate
goto end

:help
echo POS App - Sample Data Management
echo.
echo Usage: manage_sample_data.bat [command]
echo.
echo Commands:
echo   add       - Add sample data to the database
echo   clear     - Clear all sample data (WARNING: destructive)
echo   validate  - Validate that sample data exists
echo   show      - Show sample records from each doctype
echo   import    - Import data from JSON fixtures
echo   reset     - Clear and re-add sample data
echo   help      - Show this help message
echo.
echo Examples:
echo   manage_sample_data.bat add
echo   manage_sample_data.bat validate
echo   manage_sample_data.bat reset
goto end

:end
