#!/usr/bin/env bash
set -euo pipefail

cd /www/wwwroot/youzi_soft_app/server
source .venv/bin/activate
exec uvicorn app.main:app --host 127.0.0.1 --port 8008 --proxy-headers
