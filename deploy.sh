#!/usr/bin/env bash
set -Eeuo pipefail
cd -- "$(dirname -- "$0")"

# Optional .env (gitignored) may set PRINTCOST_PORT / PRINTCOST_BIND.
# Only those two keys are read, so a stray .env cannot inject shell commands.
if [[ -f .env ]]; then
  while IFS='=' read -r key value; do
    [[ "$key" =~ ^PRINTCOST_(PORT|BIND)$ ]] || continue
    value=${value%$'\r'}
    value=${value%\"}; value=${value#\"}
    if [[ ! "$value" =~ ^[0-9.:]+$ ]]; then
      echo ".env: invalid value for $key" >&2; exit 2
    fi
    export "$key=$value"
  done < .env
fi

port=${PRINTCOST_PORT:-18473}
if ! [[ "$port" =~ ^[1-9][0-9]{0,4}$ ]] || (( port < 1024 || port > 65535 )); then
  echo "PRINTCOST_PORT must be an integer from 1024 to 65535." >&2; exit 2
fi
bind=${PRINTCOST_BIND:-127.0.0.1}
if [[ ! "$bind" =~ ^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})$ ]]; then
  echo "PRINTCOST_BIND must be an IPv4 address such as 127.0.0.1 or 0.0.0.0." >&2; exit 2
fi
for octet in "${BASH_REMATCH[1]}" "${BASH_REMATCH[2]}" "${BASH_REMATCH[3]}" "${BASH_REMATCH[4]}"; do
  (( 10#$octet <= 255 )) || { echo "PRINTCOST_BIND has an octet above 255: $bind" >&2; exit 2; }
done
export PRINTCOST_PORT="$port" PRINTCOST_BIND="$bind"
base="http://127.0.0.1:$port"
action=${1:-up}
if [[ "$action" == "release" ]]; then
  # Only deploy commits whose GitHub checks are green and that are pushed.
  bash scripts/verify-ci.sh --wait "${CI_WAIT:-240}"
  action=up
fi

need() { command -v "$1" >/dev/null || { echo "Missing $1. $2" >&2; exit 1; }; }
expect_status() {
  local path=$1 want=$2 got
  got=$(curl --silent --show-error --max-time 5 -o /dev/null -w '%{http_code}' "$base$path") \
    || { echo "GET $path failed." >&2; exit 1; }
  [[ "$got" == "$want" ]] || { echo "GET $path returned $got (expected $want)." >&2; exit 1; }
}
require_header() {
  local header=$1 pattern=$2
  grep -Eqi "^${header}:[[:space:]]*${pattern}" <<<"$3" \
    || { echo "Missing or wrong $header header." >&2; exit 1; }
}

case "$action" in
 preview)
  need python3 "Install Python 3 for local preview."
  [[ -f public/index.html ]] || { echo "public/index.html is missing; run: npm run build" >&2; exit 1; }
  echo "Preview: $base"
  exec python3 -m http.server "$port" --bind 127.0.0.1 --directory public ;;
 smoke)
  need curl "Install curl for the smoke check."
  for route in / /profit/ /filament/ /failure/ /privacy/ /about/ /contact/ \
    /zh/ /zh/profit/ /zh/filament/ /zh/failure/ /zh/privacy/ /zh/about/ /zh/contact/ \
    /404.html /robots.txt /sitemap.xml \
    /assets/style.css /assets/calculator.js /assets/app.js /assets/favicon.svg \
    /assets/i18n-en.js /assets/i18n-zh.js; do
    curl --fail --silent --show-error --max-time 5 "$base$route" >/dev/null
  done
  expect_status /_headers 404
  expect_status /no-such-page 404
  curl --silent --show-error --max-time 5 "$base/no-such-page" | grep -q 'Page not found' \
    || { echo "Custom 404 page was not served." >&2; exit 1; }
  [[ "$(curl --fail --silent --show-error --max-time 5 "$base/healthz")" == "ok" ]] \
    || { echo "Healthcheck failed." >&2; exit 1; }
  headers=$(curl --fail --silent --show-error --max-time 5 -I "$base/")
  require_header Content-Security-Policy ".*connect-src" "$headers"
  require_header Content-Type 'text/html; *charset=utf-8' "$headers"
  require_header X-Content-Type-Options "nosniff" "$headers"
  require_header X-Frame-Options "DENY" "$headers"
  require_header Referrer-Policy "no-referrer" "$headers"
  require_header Cache-Control "no-cache" "$headers"
  echo "All routes, healthcheck, 404 page, charset and security headers passed." ;;
 root)
  bash scripts/verify-ci.sh --wait "${CI_WAIT:-240}"
  bash scripts/publish-root-redirect.sh ;;
 up|config|status|logs|down)
  need docker "Install Docker Engine 28+, Docker Compose v2 and start Docker. See README.md."
  docker compose version >/dev/null
  if [[ "$action" == up ]]; then
    engine=$(docker version --format '{{.Server.Version}}')
    if ! [[ "$engine" =~ ^([0-9]{1,4})\. ]] || (( 10#${BASH_REMATCH[1]} < 28 )); then
      echo "Use Docker Engine 28 or later for safer loopback publishing. Current server: $engine." >&2; exit 1
    fi
    compose=$(docker compose version --short 2>/dev/null || true)
    if [[ ! "$compose" =~ ^v?([0-9]+)\.([0-9]+) ]]; then
      echo "Could not read the Docker Compose version ('$compose'). Install Compose v2.20 or later." >&2; exit 1
    elif (( 10#${BASH_REMATCH[1]} < 2 || (10#${BASH_REMATCH[1]} == 2 && 10#${BASH_REMATCH[2]} < 20) )); then
      echo "Docker Compose 2.20 or later is required for 'up --wait'. Current: $compose." >&2; exit 1
    fi
    docker buildx version >/dev/null 2>&1 \
      || { echo "Docker Buildx is required (COPY --chmod). See README.md." >&2; exit 1; }
  fi
  cmd=(docker compose --project-name printcost-tools --file compose.yaml)
  case "$action" in
    up) "${cmd[@]}" config --quiet; "${cmd[@]}" up -d --build --wait --wait-timeout 75
        if [[ "$bind" == "0.0.0.0" ]]; then
          echo "Ready on 0.0.0.0:$port (all interfaces). Open TCP $port in your cloud security group, and note this is plain HTTP without a domain."
        else
          echo "Ready on 127.0.0.1:$port (loopback only)."$'\n'"Use an SSH tunnel: ssh -N -L $port:127.0.0.1:$port USER@SERVER"
        fi ;;
    config) "${cmd[@]}" config --quiet ;;
    status) "${cmd[@]}" ps ;;
    logs) "${cmd[@]}" logs --tail=80 web ;;
    down) "${cmd[@]}" down ;;
  esac ;;
 *) echo 'Usage: bash deploy.sh [release|root|up|config|status|logs|smoke|down|preview]' >&2; exit 2 ;;
esac
