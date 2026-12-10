#!/usr/bin/env bash
set -Eeuo pipefail
cd -- "$(dirname -- "$0")"
port=${PRINTCOST_PORT:-8080}
if ! [[ "$port" =~ ^[1-9][0-9]{0,4}$ ]] || (( port < 1024 || port > 65535 )); then
  echo "PRINTCOST_PORT must be an integer from 1024 to 65535." >&2; exit 2
fi
export PRINTCOST_PORT="$port"
action=${1:-up}
case "$action" in
 preview)
  command -v python3 >/dev/null || { echo "Install Python 3 for local preview." >&2; exit 1; }
  echo "Preview: http://127.0.0.1:$port"
  exec python3 -m http.server "$port" --bind 127.0.0.1 --directory public ;;
 smoke)
  command -v curl >/dev/null || { echo "Install curl for the smoke check." >&2; exit 1; }
  for route in / /profit/ /filament/ /failure/ /privacy/ /about/ /contact/ /robots.txt /sitemap.xml /assets/calculator.js; do
    curl --fail --silent --show-error --max-time 5 "http://127.0.0.1:$port$route" >/dev/null
  done
  curl --fail --silent --show-error --max-time 5 "http://127.0.0.1:$port/healthz" | grep -qx ok
  curl --fail --silent --show-error --max-time 5 -I "http://127.0.0.1:$port/" | grep -qi '^Content-Security-Policy:.*connect-src'
  echo "All routes, healthcheck and CSP passed." ;;
 up|config|status|logs|down)
  command -v docker >/dev/null || { echo "Install Docker Engine, Docker Compose v2 and start Docker. See README.md." >&2; exit 1; }
  docker compose version >/dev/null
  if [[ "$action" == up ]]; then
    v=$(docker version --format '{{.Server.Version}}')
    if ! [[ "$v" =~ ^([0-9]{1,4})\. ]] || (( 10#${BASH_REMATCH[1]} < 28 )); then
      echo "Use Docker Engine 28 or later for safer loopback publishing. Current server: $v." >&2; exit 1
    fi
  fi
  cmd=(docker compose --project-name printcost-tools --file compose.yaml)
  case "$action" in
    up) "${cmd[@]}" config --quiet; "${cmd[@]}" up -d --build --wait --wait-timeout 75
        echo "Ready on http://127.0.0.1:$port (server loopback only)." ;;
    config) "${cmd[@]}" config --quiet ;;
    status) "${cmd[@]}" ps ;;
    logs) "${cmd[@]}" logs --tail=80 web ;;
    down) "${cmd[@]}" down ;;
  esac ;;
 *) echo 'Usage: bash deploy.sh [up|config|status|logs|smoke|down|preview]' >&2; exit 2 ;;
esac

