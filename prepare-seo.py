#!/usr/bin/env python3
"""Generate canonical URLs/robots/sitemap after the actual HTTPS hostname is known."""
import argparse, html, re
from pathlib import Path
from urllib.parse import urlsplit

parser = argparse.ArgumentParser()
parser.add_argument("origin", help="HTTPS origin, for example https://YOUR-ACTUAL-PROJECT.pages.dev")
arg = parser.parse_args().origin
u = urlsplit(arg)
if u.scheme != "https" or u.netloc != u.hostname or u.path not in ("", "/") or u.query or u.fragment or not re.fullmatch(r"(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}", u.hostname or ""):
    parser.error("Please use a public HTTPS hostname with no user info, port, path or query.")
base = "https://" + u.hostname
root = Path(__file__).resolve().parent / "public"
locs = []
for file in sorted(root.rglob("index.html")):
    part = file.parent.relative_to(root).as_posix()
    url = base + ("/" if part == "." else "/" + part + "/")
    locs.append(url)
    text = file.read_text(encoding="utf-8")
    meta = f'<!-- SEO_START --><link rel="canonical" href="{html.escape(url, quote=True)}"><!-- SEO_END -->'
    new, count = re.subn(r"<!-- SEO_START -->.*?<!-- SEO_END -->", lambda _: meta, text, flags=re.S)
    if count != 1:
        raise SystemExit(f"Invalid SEO markers: {file}")
    file.write_text(new, encoding="utf-8")
(root / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{html.escape(x)}</loc></url>\n" for x in locs) + "</urlset>\n", encoding="utf-8")
(root / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {base}/sitemap.xml\n", encoding="utf-8")
print(f"Prepared {len(locs)} canonical links for {base}.")

