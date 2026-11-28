@echo off
title AI Business Lead Generator ^& WhatsApp Automation Suite
echo =====================================================================
echo  AI Business Lead Generator ^& WhatsApp AI Automation Agent
echo  HAR Web Solutions - Executive Client Acquisition System
echo =====================================================================
echo.

cd /d "%~dp0"

echo [1/4] Checking Core Backend Python dependencies...
python -m pip install -r backend\requirements.txt --quiet

echo [2/4] Checking WhatsApp Agent Python dependencies...
python -m pip install -r whatsapp-agent\requirements.txt --quiet

echo [3/4] Initializing Databases (leads.db ^& whatsapp_agent.db)...
set PYTHONPATH=%~dp0backend
python -c "import asyncio; from app.database import init_db; asyncio.run(init_db())"
set PYTHONPATH=%~dp0whatsapp-agent
python -c "import asyncio; from app.database import init_db; asyncio.run(init_db())"

echo [4/4] Launching Multi-Service Architecture...
echo.
echo  -------------------------------------------------------------------
echo  [Service 1] Primary Lead Generator ^& CMS Dashboard:
echo              Web App:      http://127.0.0.1:8000
echo              Admin Panel:  http://127.0.0.1:8000/admin
echo              API Docs:     http://127.0.0.1:8000/docs
echo.
echo  [Service 2] Independent WhatsApp AI Automation Agent:
echo              Direct API:   http://127.0.0.1:8001
echo              API Docs:     http://127.0.0.1:8001/docs
echo              Mode:         Direct wa.me (Zero-Cost 1-Click Dispatch)
echo  -------------------------------------------------------------------
echo.

REM Spawn Independent WhatsApp Agent in its own dedicated labeled window
start "WhatsApp AI Agent - Port 8001" cmd /k "cd /d %~dp0 && title WhatsApp AI Agent (Port 8001) && set PYTHONPATH=%~dp0whatsapp-agent && python -m uvicorn app.main:app --host 127.0.0.1 --port 8001 --app-dir whatsapp-agent"

REM Run Primary Lead Generator Backend & UI in main console
set PYTHONPATH=%~dp0backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --app-dir backend
pause
