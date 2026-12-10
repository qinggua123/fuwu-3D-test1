#!/usr/bin/env python3
"""Set the public HTTPS origin, then regenerate canonical URLs, robots.txt and sitemap.xml.

Usage:
    python3 prepare-seo.py https://your-project.pages.dev
    python3 prepare-seo.py --revert

The origin is stored in seo-origin.txt and consumed by scripts/build.mjs, so a later
`npm run build` reproduces the same canonical links instead of silently reverting to
noindex. `--revert` removes the origin and rebuilds the noindex default.
"""
import argparse
import re
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
ORIGIN_FILE = ROOT / "seo-origin.txt"
HOST_RE = re.compile(r"(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}")


def validate(value):
    u = urlsplit(value)
    if u.scheme != "https" or u.netloc != u.hostname or u.path not in ("", "/") or u.query or u.fragment:
        raise ValueError("use a public HTTPS hostname with no user info, port, path or query")
    if not HOST_RE.fullmatch(u.hostname or ""):
        raise ValueError("use a public HTTPS hostname (lowercase, at least one dot)")
    return "https://" + u.hostname


def build(node):
    subprocess.run([node, str(ROOT / "scripts" / "build.mjs")], cwd=ROOT, check=True)


parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
source = parser.add_mutually_exclusive_group(required=True)
source.add_argument("origin", nargs="?", help="public HTTPS origin, e.g. https://your-project.pages.dev")
source.add_argument("--revert", action="store_true", help="remove the stored origin and return to noindex")
args = parser.parse_args()

node = shutil.which("node")
if not node:
    sys.exit("Node.js 18+ is required to regenerate public/ (see README.md).")

if args.revert:
    ORIGIN_FILE.unlink(missing_ok=True)
    build(node)
    print("Reverted to noindex mode; robots.txt disallows all crawlers.")
else:
    try:
        base = validate(args.origin)
    except ValueError as error:
        parser.error(str(error))
    ORIGIN_FILE.write_text(base + "\n", encoding="utf-8")
    build(node)
    print(f"Prepared canonical URLs, robots.txt and sitemap for {base}.")
