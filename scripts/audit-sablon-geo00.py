#!/usr/bin/env python3
"""Audit comparativ cu șablonul GEO-00 (v1.0, 2026-12-22).

Verifică pe pagina PUBLICĂ (și în repo) fiecare pagină de serviciu față de punctele
obligatorii ale tiparului GEO-00. Fără argumente: GEO-00 … GEO-11.
Utilizare:  python3 scripts/audit-sablon-geo00.py [url ...]  [--json]
"""
import json, re, subprocess, sys, html, pathlib, random

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://aiventure.ro'
REF = f'{SITE}/servicii-geo/geo-00/'
CQQ = {'cum': 'Cum', 'cine': 'Cine', 'ce': 'Ce', 'cât': 'Cât', 'când': 'Când', 'unde': 'Unde', 'de ce': 'De ce'}


def get(url):
    sep = '&' if '?' in url else '?'
    r = subprocess.run(['curl', '-s', '-L', '-w', '\n%{http_code}', f'{url}{sep}v={random.randint(1, 10**9)}'],
                       capture_output=True, text=True, timeout=60)
    body, _, code = r.stdout.rpartition('\n')
    return int(code or 0), body


def txt(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()


def graph(s):
    out = []
    for l in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', s, re.S):
        try:
            j = json.loads(l)
        except Exception:
            out.append({'@type': '__INVALID__'}); continue
        for x in (j.get('@graph') or [j]) if isinstance(j, dict) else j:
            out.append(x)
    return out


def types(g):
    t = []
    for x in g:
        v = x.get('@type'); t += v if isinstance(v, list) else [v]
    return t


def audit(url, sitemap, repo_links):
    code, s = get(url)
    head = s[:s.find('</head>')] if '</head>' in s else s
    meta = dict(re.findall(r'<meta (?:name|property)="([^"]+)" content="([^"]*)"', head))
    g = graph(s); T = types(g)
    path = url.replace(SITE, '')
    R = []

    def chk(nr, name, ok, detail=''):
        R.append({'nr': nr, 'punct': name, 'ok': bool(ok), 'detaliu': detail})

    h1, h2, h3 = (len(re.findall(f'<h{i}[ >]', s)) for i in (1, 2, 3))
    chk(1, 'Structura H1–H3', code == 200 and h1 == 1 and h2 >= 5 and h3 >= 5, f'HTTP {code} · H1 {h1} · H2 {h2} · H3 {h3}')
    bc = next((x for x in g if x.get('@type') == 'BreadcrumbList'), None)
    vis = 'breadcrumb' in s.lower() or 'fir-ariadna' in s.lower()
    chk(2, 'Breadcrumb vizibil + JSON-LD', bc and vis, f"vizibil {'da' if vis else 'nu'} · JSON-LD {'da' if bc else 'nu'}")
    canon = re.search(r'<link rel="canonical" href="([^"]+)"', head)
    alt = re.findall(r'<link rel="alternate" hreflang="([^"]+)"', head)
    rob = meta.get('robots', '')
    chk(3, 'Canonical, hreflang, robots, sitemap', canon and canon.group(1) == url and alt and 'noindex' not in rob and url in sitemap,
        f"canonical {'ok' if canon and canon.group(1) == url else 'NU'} · hreflang {','.join(alt) or 'NU'} · robots {rob or '—'} · sitemap {'da' if url in sitemap else 'NU'}")
    fam = ['description', 'author', 'publisher', 'theme-color', 'geo.region', 'geo.placename']
    lip = [k for k in fam if k not in meta]
    chk(4, 'Familia de metadate', not lip, 'lipsă: ' + ', '.join(lip) if lip else 'complet')
    soc = ['og:title', 'og:description', 'og:url', 'og:type', 'og:image', 'og:image:alt', 'og:image:width', 'og:image:height',
           'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt', 'twitter:site']
    lip = [k for k in soc if k not in meta]
    chk(5, 'Open Graph + X, imagine proprie, ALT', not lip, 'lipsă: ' + ', '.join(lip) if lip else 'complet')
    ico = re.search(r'<link rel="(?:icon|shortcut icon)"', head); man = re.search(r'<link rel="manifest"', head)
    chk(6, 'Favicon + manifest', ico and man, f"favicon {'da' if ico else 'NU'} · manifest {'da' if man else 'NU'}")
    need = ['WebPage', 'BreadcrumbList', 'Service', 'FAQPage']
    lip = [t for t in need if t not in T]
    svc = next((x for x in g if x.get('@type') == 'Service'), {})
    chk(7, 'Schema.org adaptată serviciului', not lip and '__INVALID__' not in T and svc.get('offers'),
        ('lipsă: ' + ', '.join(lip) + ' · ' if lip else '') + f"tipuri {len(set(T))} · Service.offers {'da' if svc.get('offers') else 'NU'}")
    faq = next((x for x in g if x.get('@type') == 'FAQPage'), {})
    qs = [(q.get('name', ''), txt(q.get('acceptedAnswer', {}).get('text', ''))) for q in faq.get('mainEntity', [])]
    vtext = txt(s)
    same = [q for q, a in qs if q in vtext and a[:80] in vtext]
    chk(8, 'FAQ vizibile = JSON-LD', qs and len(same) == len(qs), f'{len(same)}/{len(qs)} identice vizibil')
    low = [q.lower() for q, _ in qs] + [t.lower() for t in re.findall(r'<h[23][^>]*>([^<]*\?)</h[23]>', s)]
    have = [v for k, v in CQQ.items() if any(re.match(rf'{k}\b', q) for q in low)]
    rd = s.count('class="raspuns-direct"')
    chk(9, 'CQQCQOP + răspuns direct', len(have) >= 6 and rd >= len(qs) > 0,
        f"{'/'.join(have) or '—'} ({len(have)}/7) · răspunsuri directe {rd}/{len(qs)}")
    auth = 'rel="author"' in s
    proofs = bool(re.search(r'SHA-256|OpenTimestamps', s)); res = '/resurse/' in s or 'ScholarlyArticle' in T
    chk(10, 'Autor, identitate, cercetări, dovezi', auth and proofs and res, f"autor {'da' if auth else 'NU'} · dovezi SHA-256/OTS {'da' if proofs else 'NU'} · cercetări {'da' if res else 'NU'}")
    out = len(set(re.findall(r'href="(/servicii-geo/[^"#?]+)"', s)) - {path})
    inn = repo_links.get(path, 0)
    chk(11, 'Legături interne bidirecționale', out >= 3 and inn >= 3, f'spre alte servicii {out} · pagini care trimit aici {inn}')
    prices = re.findall(r'(\d[\d.]*)\s*lei', vtext)
    off = svc.get('offers') or {}
    off = off[0] if isinstance(off, list) and off else off
    p_ld = str(off.get('price', '')) if isinstance(off, dict) else ''
    inline = bool(p_ld)
    if not p_ld:
        sid = re.search(r'geo-(\d\d)', path)
        reg = json.loads((ROOT / 'servicii-geo.json').read_text())['servicii'] if sid else []
        p_ld = next((str(x.get('pret_lei', '')) for x in reg if str(x.get('id', '')).endswith(sid.group(1))), '') if sid else ''
    tva = 'Prețurile sunt fără TVA' in vtext
    cta = len(re.findall(r'class="[^"]*\bbtn\b', s))
    chk(12, 'Preț, condiții, livrabile, CTA concordante', inline and p_ld and p_ld.split('.')[0] in prices and tva and cta >= 2,
        f"preț {p_ld or 'NU'} ({'în pagină' if inline else 'doar prin referință/registru'}) · pe pagină {'da' if p_ld and p_ld.split('.')[0] in prices else 'NU'} · notă TVA {'da' if tva else 'NU'} · CTA {cta}")
    wp = next((x for x in g if x.get('@type') == 'WebPage'), {})
    chk(13, 'Date publicare și actualizare', wp.get('datePublished') and wp.get('dateModified') and '<time' in s,
        f"publicat {wp.get('datePublished', 'NU')} · actualizat {wp.get('dateModified', 'NU')}")
    local = ROOT / path.strip('/') / 'index.html'
    chk(14, 'GitHub + pagină publică', local.exists() and code == 200, f"repo {'da' if local.exists() else 'NU'} · live {code}")
    ev = bool(re.search(r"geo\d\d_view", s))
    chk(15, 'Măsurare (evenimente)', ev, 'da' if ev else 'NU')
    return R


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    urls = args or [f'{SITE}/servicii-geo/geo-{i:02d}/' for i in range(12)]
    _, sm = get(f'{SITE}/sitemap.xml')
    links = {}
    for f in ROOT.rglob('index.html'):
        if '.git' in f.parts: continue
        me = '/' + str(f.parent.relative_to(ROOT)).replace('\\', '/') + '/'
        for h in set(re.findall(r'href="(?:https://aiventure\.ro)?(/servicii-geo/[^"#?]+/)"', f.read_text(errors='ignore'))):
            if h != me: links[h] = links.get(h, 0) + 1
    rep = {u: audit(u, sm, links) for u in urls}
    if '--json' in sys.argv:
        print(json.dumps(rep, ensure_ascii=False, indent=1)); return
    pts = [r['punct'] for r in next(iter(rep.values()))]
    print('Punct'.ljust(44) + ' '.join(u.rstrip('/').split('/')[-1][-2:].rjust(3) for u in urls))
    for i, p in enumerate(pts):
        print(f'{i+1:>2}. {p[:40]}'.ljust(44) + ' '.join(('✓' if rep[u][i]['ok'] else '✗').rjust(3) for u in urls))
    for u in urls:
        ok = sum(r['ok'] for r in rep[u])
        print(f'\n{u}  {ok}/{len(rep[u])}')
        for r in rep[u]:
            if not r['ok']: print(f"  ✗ {r['nr']}. {r['punct']}: {r['detaliu']}")


if __name__ == '__main__':
    main()
