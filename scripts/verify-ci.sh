#!/usr/bin/env bash
# Fail unless the current commit is pushed and all required GitHub checks passed.
# Used by `bash deploy.sh release` so a red CI can never reach production.
#
# Auth: GH_TOKEN, or GH_TOKEN_FILE, or ~/.github-token (chmod 600).
# Repo: GH_REPO, or derived from `git remote get-url origin`.
# Checks: CI_CHECKS, default "test (18),test (20),test (22),compose".
set -Eeuo pipefail
cd -- "$(dirname -- "$0")/.."

wait_seconds=0
while (($#)); do
  case "$1" in
    --wait) wait_seconds=${2:-240}; shift 2 ;;
    --wait=*) wait_seconds=${1#*=}; shift ;;
    -h|--help)
      echo "Usage: bash scripts/verify-ci.sh [--wait SECONDS]"
      echo "Exits 0 only when HEAD == origin/main and all required checks are green."
      exit 0 ;;
    *) echo "Unknown argument: $1" >&2; exit 2 ;;
  esac
done

command -v curl >/dev/null || { echo "curl is required." >&2; exit 2; }
command -v python3 >/dev/null || { echo "python3 is required to read the GitHub API." >&2; exit 2; }
git rev-parse --git-dir >/dev/null 2>&1 || { echo "Not a git checkout; CI gating needs git history." >&2; exit 2; }

token=${GH_TOKEN:-${GITHUB_TOKEN:-}}
if [[ -z "$token" && -n "${GH_TOKEN_FILE:-}" && -f "${GH_TOKEN_FILE}" ]]; then
  token=$(cat "$GH_TOKEN_FILE")
fi
if [[ -z "$token" && -f "${HOME:-/root}/.github-token" ]]; then
  token=$(cat "${HOME:-/root}/.github-token")
fi
if [[ -z "$token" ]]; then
  echo "No GitHub token. Set GH_TOKEN, GH_TOKEN_FILE, or create ~/.github-token (chmod 600)." >&2
  exit 2
fi

repo=${GH_REPO:-}
if [[ -z "$repo" ]]; then
  origin=$(git remote get-url origin 2>/dev/null || true)
  origin=${origin%.git}
  origin=${origin%/}
  if [[ "$origin" =~ github\.com[:/]+([^/]+)/(.+)$ ]]; then
    repo="${BASH_REMATCH[1]}/${BASH_REMATCH[2]}"
  fi
fi
[[ -n "$repo" ]] || { echo "Cannot determine the GitHub repo; set GH_REPO=owner/name." >&2; exit 2; }

api() {
  curl -sS --max-time 25 \
    -H "Authorization: Bearer $token" \
    -H 'Accept: application/vnd.github+json' \
    -H 'X-GitHub-Api-Version: 2022-11-28' \
    "$@"
}

sha=$(git rev-parse HEAD)
main_sha=$(api "https://api.github.com/repos/$repo/commits/main" \
  | python3 -c 'import json,sys; print(json.load(sys.stdin).get("sha",""))' 2>/dev/null || true)
if [[ -z "$main_sha" ]]; then
  echo "GitHub API call failed for $repo (check GH_REPO and the token)." >&2
  exit 1
fi
if [[ "$main_sha" != "$sha" ]]; then
  echo "HEAD $sha is not origin/main ($main_sha). Push the commit before releasing." >&2
  exit 1
fi

required=${CI_CHECKS:-test (18),test (20),test (22),compose}
deadline=$((SECONDS + wait_seconds))
while :; do
  state=$(api "https://api.github.com/repos/$repo/commits/$sha/check-runs?per_page=100&filter=latest" \
    | python3 -c '
import json, sys
required = [x.strip() for x in sys.argv[1].split(",") if x.strip()]
try:
    data = json.load(sys.stdin)
except Exception:
    print("fail api-response"); raise SystemExit
if not isinstance(data.get("check_runs"), list):
    print("fail " + str(data.get("message", data))[:160]); raise SystemExit
latest = {}
for run in data["check_runs"]:
    name = run.get("name") or ""
    started = run.get("started_at") or ""
    if name not in latest or started > (latest[name].get("started_at") or ""):
        latest[name] = run
missing = [n for n in required if n not in latest]
if missing:
    print("pending missing " + ",".join(missing)); raise SystemExit
pending = [n for n in required if not latest[n].get("conclusion")]
if pending:
    print("pending " + ",".join(pending)); raise SystemExit
failed = {n: latest[n].get("conclusion") for n in required if latest[n].get("conclusion") != "success"}
if failed:
    print("fail " + ", ".join(f"{n}={c}" for n, c in failed.items())); raise SystemExit
print("ok " + str(len(required)) + " checks")
' "$required" 2>/dev/null || echo "fail parse")

  case "$state" in
    ok\ *) echo "CI green for $sha on $repo ($state)."; exit 0 ;;
    pending*)
      if (( SECONDS >= deadline )); then
        echo "Timed out after ${wait_seconds}s waiting for CI: $state" >&2; exit 1
      fi
      echo "waiting for CI: $state"
      sleep 10 ;;
    *)
      echo "CI is not green: $state" >&2
      echo "See https://github.com/$repo/actions" >&2
      exit 1 ;;
  esac
done
