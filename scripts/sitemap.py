#!/usr/bin/env python3
"""sitemap.xml generat din paginile site-ului (v1.0 · 2026-11-30).
Intră: orice pagină .html publică — fără noindex, fără canonical spre altă adresă, fără 404, fără paginile redirecționate în _redirects.
lastmod: se păstrează data existentă; pagină nouă -> data zilei. Rulat automat de .github/workflows/sitemap.yml."""
import re, pathlib, datetime, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://aiventure.ro'
old = {}
sm = ROOT / 'sitemap.xml'
if sm.exists():
    for loc, lm in re.findall(r'<loc>([^<]+)</loc>\s*<lastmod>([^<]+)</lastmod>', sm.read_text()):
        old[loc] = lm
redir = set()
rf = ROOT / '_redirects'
if rf.exists():
    for line in rf.read_text().splitlines():
        p = line.split()
        if len(p) >= 2 and not line.startswith('#') and '*' not in p[0]:
            redir.add(p[0].rstrip('/') or '/')
today = datetime.date.today().isoformat()
urls = []
for f in sorted(ROOT.rglob('*.html')):
    rel = f.relative_to(ROOT).as_posix()
    if rel.startswith(('.git', 'node_modules', 'functions/')) or rel in ('404.html',):
        continue
    path = '/' + (rel[:-10] if rel.endswith('index.html') else rel[:-5])
    if (path.rstrip('/') or '/') in redir:
        continue
    s = f.read_text(errors='ignore')
    head = (re.search(r'<head[\s>][\s\S]*?</head>', s) or re.search(r'^[\s\S]{0,20000}', s)).group(0)
    rob = re.search(r'<meta[^>]+name=["\']robots["\'][^>]+content=["\']([^"\']+)', head, re.I)
    if rob and 'noindex' in rob.group(1).lower():
        continue
    url = SITE + path
    can = re.search(r'<link[^>]+rel=["\']canonical["\'][^>]+href=["\']([^"\']+)', head, re.I)
    if can and can.group(1).split('?')[0].rstrip('/') != url.rstrip('/'):
        continue
    urls.append((url, old.get(url, today)))
# 20.12.2026: pagini publice servite de Workers / middleware, fără fișier .html în repo (indexabile, verificate live)
EXTRA = ['/dictionar/', '/glosar/', '/legal/eu-ai-act/']
have = {u for u, _ in urls}
for pth in EXTRA:
    if SITE + pth not in have:
        urls.append((SITE + pth, old.get(SITE + pth, today)))
out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u, lm in urls:
    out += ['<url>', f'<loc>{u}</loc>', f'<lastmod>{lm}</lastmod>', '</url>']
out.append('</urlset>')
new = '\n'.join(out) + '\n'
if '--check' in sys.argv:
    sys.exit(0 if sm.exists() and sm.read_text() == new else 1)
sm.write_text(new)
print(len(urls), 'pagini în sitemap.xml')
