#!/usr/bin/env bash
# Starts the portal container plus a free Cloudflare quick tunnel and prints the public and Wi-Fi links.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p portal/downloads
docker compose --profile public up -d --build
port="${JQ_PORT:-8080}"
ip=$(ipconfig getifaddr en0 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}' || true)
url=""
for _ in $(seq 1 30); do
  logs=$(docker compose logs tunnel 2>/dev/null || true)
  url=$(printf '%s' "$logs" | grep -Eo 'https://[a-z0-9]+(-[a-z0-9]+)+\.trycloudflare\.com' | tail -1 || true)
  [ -n "$url" ] && break
  if printf '%s' "$logs" | grep -q "certificate signed by unknown authority"; then
    echo "Tunnel blocked: this network inspects TLS (corporate proxy). Use the Wi-Fi link, another network, or a hosting service."
    docker compose --profile public stop tunnel >/dev/null 2>&1 || true
    break
  fi
  sleep 2
done
echo
echo "Local      http://localhost:$port"
[ -n "$ip" ] && echo "Wi-Fi      http://$ip:$port"
echo "Public     ${url:-not ready yet, run: docker compose logs tunnel}"
echo "Downloads  ${url:-http://${ip:-localhost}:$port}/download"
echo "Stop with: docker compose --profile public down"
