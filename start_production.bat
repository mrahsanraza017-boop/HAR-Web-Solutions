@echo off
REM ==============================================================================
REM Production Launcher Script for HAR Web Solutions (Windows)
REM ==============================================================================

echo === Starting HAR Web Solutions Production Deployment ===

if not exist frontend\dist (
    echo [1/2] Compiling production frontend with Vite...
    call npm --prefix frontend run build
) else (
    echo [1/2] Production frontend dist is ready.
)

echo [2/2] Starting FastAPI backend on port 8000...
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --app-dir backend --workers 2
