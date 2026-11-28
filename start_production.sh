#!/usr/bin/env bash
# ==============================================================================
# Production Launcher Script for HAR Web Solutions (Linux / VPS)
# ==============================================================================
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR"

echo "=== Starting HAR Web Solutions Production Deployment ==="

# 1. Check Python virtual environment
if [ -d "venv" ]; then
    echo "[1/4] Activating Python virtual environment..."
    source venv/bin/activate
elif [ -d ".venv" ]; then
    echo "[1/4] Activating .venv..."
    source .venv/bin/activate
fi

# 2. Build frontend if dist doesn't exist
if [ ! -d "frontend/dist" ]; then
    echo "[2/4] Building production frontend with Vite..."
    npm --prefix frontend run build
else
    echo "[2/4] Frontend dist verified."
fi

# 3. Check environment
if [ ! -f "backend/.env" ]; then
    echo "Copying root .env to backend/.env..."
    cp .env backend/.env
fi

# 4. Start Uvicorn production server
echo "[4/4] Starting FastAPI production server on 127.0.0.1:8000..."
exec python3 -m uvicorn app.main:app \
    --host 127.0.0.1 \
    --port 8000 \
    --app-dir backend \
    --workers 4 \
    --proxy-headers \
    --forwarded-allow-ips='*'
