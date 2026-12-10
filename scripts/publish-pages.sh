#!/usr/bin/env bash
# Publish the built site in public/ to a GitHub Pages user-site repository.
# Auth: GH_TOKEN, GH_TOKEN_FILE, or ~/.github-token (chmod 600).
# Target: PAGES_REPO, default <owner>/<owner>.github.io derived from origin.
set -Eeuo pipefail
root=$(cd -- "$(dirname -- "$0")/.." && pwd)
cd "$root"

command -v git >/dev/null || { echo "git is required." >&2; exit 2; }
command -v node >/dev/null || { echo "node is required (run npm run build first)." >&2; exit 2; }
git rev-parse --git-dir >/dev/null 2>&1 || { echo "Not a git checkout." >&2; exit 2; }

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

origin_url=$(git remote get-url origin 2>/dev/null || true)
origin_url=${origin_url%.git}
origin_url=${origin_url%/}
owner=''
if [[ "$origin_url" =~ github\.com[:/]+([^/]+)/[^/]+$ ]]; then
  owner=${BASH_REMATCH[1]}
fi
[[ -n "$owner" ]] || { echo "Cannot derive the GitHub owner; set PAGES_REPO=owner/owner.github.io." >&2; exit 2; }
pages_repo=${PAGES_REPO:-"$owner/$owner.github.io"}
pages_origin="https://${pages_repo%%/*}.github.io"

# Refuse to publish stale or missing output.
node scripts/build.mjs --check >/dev/null || { echo "public/ is stale; run: npm run build" >&2; exit 1; }
[[ -f public/index.html ]] || { echo "public/index.html is missing; run: npm run build" >&2; exit 1; }

seo_origin=''
if [[ -f seo-origin.txt ]]; then seo_origin=$(tr -d '[:space:]' < seo-origin.txt); fi
if [[ -z "$seo_origin" ]]; then
  echo "warning: seo-origin.txt is missing; the published copy stays noindex." >&2
elif [[ "$seo_origin" != "$pages_origin" ]]; then
  echo "warning: seo-origin.txt is '$seo_origin' but Pages serves '$pages_origin'; canonical URLs will differ." >&2
fi

tmp=$(mktemp -d)
askpass_dir=$(mktemp -d)
trap 'rm -rf "$tmp" "$askpass_dir"' EXIT
cp -a public/. "$tmp"/
# Files that only make sense on nginx/Cloudflare or that must never be published.
rm -f "$tmp/_headers" "$tmp/.env"
: > "$tmp/.nojekyll"

sha=$(git rev-parse --short HEAD)
name=$(git config user.name || echo "PrintCost Tools")
email=$(git config user.email || echo "noreply@printcost.local")

askpass="$askpass_dir/askpass"
cat > "$askpass" <<'ASKPASS'
#!/usr/bin/env bash
case "$1" in
  *Username*) printf '%s\n' "x-access-token" ;;
  *Password*) printf '%s\n' "${GIT_PAGES_TOKEN}" ;;
  *) printf '\n' ;;
esac
ASKPASS
chmod 700 "$askpass"
export GIT_PAGES_TOKEN="$token"
export GIT_ASKPASS="$askpass"
export GIT_TERMINAL_PROMPT=0

(
  cd "$tmp"
  git init -q -b main
  git config user.name "$name"
  git config user.email "$email"
  git add -A
  git commit -q -m "site: printcost-tools @ ${sha}"
  git push -q --force "https://github.com/${pages_repo}.git" main
)

echo "Published ${sha} to ${pages_origin}/ (repo ${pages_repo})."
