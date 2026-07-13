@echo off
echo ============================================
echo  Game Library - Backend Starter (No Docker)
echo ============================================

cd /d "%~dp0backend"

if not exist "venv\Scripts\activate.bat" (
    echo [1/4] Membuat virtual environment...
    python -m venv venv
)

echo [2/4] Mengaktifkan virtual environment...
call venv\Scripts\activate.bat

echo [3/4] Menginstall dependencies...
pip install -q flask flask-cors flask-sqlalchemy psycopg2-binary boto3 python-dotenv

echo [4/4] Menjalankan Flask backend di port 5000...
echo.
echo  Backend: http://localhost:5000/api/health
echo  Frontend: http://localhost:5173 (jalankan npm run dev di folder frontend)
echo.
set FLASK_ENV=development
python app.py

pause
