#!/usr/bin/env bash
# Replace the <owner>.github.io user site with a redirect stub so old links
# keep working after the app moved to https://<owner>.github.io/<repo>/.
# Auth: GH_TOKEN, GH_TOKEN_FILE, or ~/.github-token (chmod 600).
set -Eeuo pipefail
root=$(cd -- "$(dirname -- "$0")/.." && pwd)
cd "$root"

command -v git >/dev/null || { echo "git is required." >&2; exit 2; }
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
repo_name=''
if [[ "$origin_url" =~ github\.com[:/]+([^/]+)/([^/]+)$ ]]; then
  owner=${BASH_REMATCH[1]}
  repo_name=${BASH_REMATCH[2]}
fi
[[ -n "$owner" && -n "$repo_name" ]] || { echo "Cannot derive owner/repo from origin." >&2; exit 2; }
target_repo=${ROOT_REPO:-"$owner/$owner.github.io"}
project_site=${PROJECT_SITE:-"https://$owner.github.io/$repo_name/"}

tmp=$(mktemp -d)
askpass_dir=$(mktemp -d)
trap 'rm -rf "$tmp" "$askpass_dir"' EXIT

cat > "$tmp/index.html" <<HTML
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PrintCost Tools</title>
<meta name="robots" content="noindex,nofollow">
<link rel="canonical" href="${project_site}">
<meta http-equiv="refresh" content="0; url=${project_site}">
</head>
<body>
<p><a href="${project_site}">PrintCost Tools →</a> · <a href="${project_site}zh/">中文 →</a></p>
</body>
</html>
HTML
cp "$tmp/index.html" "$tmp/404.html"
: > "$tmp/.nojekyll"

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

name=$(git config user.name || echo "PrintCost Tools")
email=$(git config user.email || echo "noreply@printcost.local")
(
  cd "$tmp"
  git init -q -b main
  git config user.name "$name"
  git config user.email "$email"
  git add -A
  git commit -q -m "site: redirect to ${project_site}"
  git push -q --force "https://github.com/${target_repo}.git" main
)

echo "Root https://${owner}.github.io/ now redirects to ${project_site} (repo ${target_repo})."
