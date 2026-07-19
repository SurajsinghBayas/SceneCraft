#!/bin/bash
# SceneCraft Python Backend — Start Script
# Usage: ./start.sh [port]

set -e

PORT=${1:-8000}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$SCRIPT_DIR"

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
    echo "✓ Virtual environment activated"
fi

# Check .env exists
if [ ! -f ".env" ]; then
    echo "ERROR: .env file not found in backend/"
    echo "Copy .env.example to .env and fill in your keys."
    exit 1
fi

echo "✓ Starting SceneCraft Backend on port $PORT..."
uvicorn main:app --host 0.0.0.0 --port "$PORT" --reload
