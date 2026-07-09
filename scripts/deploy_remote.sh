#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="${APP_DIR:-$(pwd)}"
API_PORT="${API_PORT:-8008}"
HEALTH_RETRIES="${HEALTH_RETRIES:-40}"
HEALTH_SLEEP_SECONDS="${HEALTH_SLEEP_SECONDS:-2}"

cd "$APP_DIR"

if [ ! -f server/.env ]; then
  echo "Missing server/.env. Create the production env file on the server before deploying."
  exit 1
fi

mkdir -p server/storage/uploads

install_docker_if_needed() {
  if command -v docker >/dev/null 2>&1; then
    return
  fi

  echo "Docker not found. Installing Docker Engine..."
  if ! command -v curl >/dev/null 2>&1; then
    if command -v dnf >/dev/null 2>&1; then
      dnf install -y curl
    elif command -v yum >/dev/null 2>&1; then
      yum install -y curl
    elif command -v apt-get >/dev/null 2>&1; then
      apt-get update && apt-get install -y curl ca-certificates
    else
      echo "No supported package manager found to install curl."
      exit 1
    fi
  fi

  curl -fsSL https://get.docker.com -o /tmp/get-docker.sh
  sh /tmp/get-docker.sh
}

start_docker() {
  if command -v systemctl >/dev/null 2>&1; then
    systemctl enable --now docker
  else
    service docker start || true
  fi
}

free_api_port() {
  if ! command -v ss >/dev/null 2>&1; then
    return
  fi

  local pids
  pids="$(ss -ltnp "sport = :${API_PORT}" 2>/dev/null | sed -n 's/.*pid=\([0-9][0-9]*\).*/\1/p' | sort -u || true)"
  if [ -z "$pids" ]; then
    return
  fi

  local pid comm args
  for pid in $pids; do
    comm="$(ps -p "$pid" -o comm= 2>/dev/null | tr -d '[:space:]' || true)"
    args="$(ps -p "$pid" -o args= 2>/dev/null || true)"

    case "$comm" in
      docker-proxy|dockerd|containerd)
        echo "Port ${API_PORT} is still held by Docker process ${pid}; leaving Docker to manage it."
        continue
        ;;
    esac

    echo "Stopping non-Docker process on port ${API_PORT}: ${pid} ${args}"
    kill -TERM "$pid" || true
    sleep 2
    kill -KILL "$pid" >/dev/null 2>&1 || true
  done
}

check_health() {
  python3 - <<'PY'
import json
import urllib.request

with urllib.request.urlopen("http://127.0.0.1:8008/api/health", timeout=5) as response:
    payload = response.read().decode()

print(payload)
assert json.loads(payload).get("status") == "ok"
PY
}

install_docker_if_needed
start_docker

docker --version
docker compose version

echo "Stopping previous API container if present..."
docker compose stop youzi-api >/dev/null 2>&1 || true
docker compose rm -f youzi-api >/dev/null 2>&1 || true
docker rm -f youzi-api >/dev/null 2>&1 || true
free_api_port

echo "Building and starting services..."
docker compose up -d --build --remove-orphans
docker compose ps

echo "Waiting for API health..."
for attempt in $(seq 1 "$HEALTH_RETRIES"); do
  if output="$(check_health 2>&1)"; then
    echo "$output"
    echo "API is healthy."
    exit 0
  fi

  echo "Health check not ready (${attempt}/${HEALTH_RETRIES}): ${output}"
  sleep "$HEALTH_SLEEP_SECONDS"
done

echo "API did not become healthy in time."
docker compose ps || true
docker logs --tail=200 youzi-api || true
exit 1
