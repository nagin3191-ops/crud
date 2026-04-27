@echo off
echo.
echo ========================================
echo    Simple CRUD App - Backend Server
echo ========================================
echo.

REM Check if virtual environment exists
if not exist "venv\" (
    echo Creating virtual environment...
    python -m venv venv
    echo Virtual environment created!
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install/update dependencies
echo Installing dependencies...
pip install -r requirements.txt

REM Create .env file if it doesn't exist
if not exist ".env" (
    echo Creating .env file from template...
    copy .env.example .env
    echo.
    echo ⚠️  Important: Edit the .env file and add your Supabase credentials!
    echo.
)

REM Run the Flask app
echo.
echo ✅ Starting Flask server...
echo.
echo Backend is running at: http://localhost:5000
echo.
python app.py

pause
