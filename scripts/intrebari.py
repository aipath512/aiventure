#!/usr/bin/env python3
"""Generator ghid întrebări AiVenture (v1.1 · 2026-12-13). v1.1: folosește titlu_seo, descriere, cuvinte_cheie din registru (le pune botul Telegram).
Citește data/intrebari.json (registrul unic) și scrie:
  /intrebari/<domeniu>/index.html            cuprinsul domeniului
  /intrebari/<domeniu>/<slug>/index.html     o pagină pe întrebare (cuprins 1/3 stânga, răspuns 2/3 dreapta)
Antetul și subsolul se iau din /intrebari/index.html, ca să rămână identice cu restul site-ului.
publicat=false → <meta robots noindex>; sitemap.py le exclude singur.
Rulat automat de .github/workflows/intrebari.yml la orice modificare a registrului."""
import json, re, html, pathlib, unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://aiventure.ro'
REG = json.loads((ROOT / 'data/intrebari.json').read_text())
SERV = {s['id']: s for s in json.loads((ROOT / 'servicii-geo.json').read_text())['servicii']}
SHELL = (ROOT / 'intrebari/index.html').read_text()
HEADER = SHELL[SHELL.find('<body>') + 6:SHELL.find('</header>') + 9]
FOOTER = SHELL[SHELL.rfind('<footer'):SHELL.rfind('</body>')]
ORG = 'https://5thelement.ai/#organization'
e = lambda s: html.escape(str(s), quote=True)

CSS = """<style>
.qa{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:0;max-width:var(--max);margin:0 auto;border-top:1px solid #222}
.qa-side{border-right:1px solid #222;padding:22px 0;position:sticky;top:0;align-self:start;max-height:100vh;overflow-y:auto}
.qa-side h2{font:600 12px/1.3 var(--mono);color:var(--gold);margin:20px 22px 6px;letter-spacing:.02em}
.qa-side a{display:block;padding:8px 22px;font-size:15px;line-height:1.35;color:#cfcfcf;text-decoration:none;border-left:3px solid transparent}
.qa-side a:hover{color:#fff;background:#141414}
.qa-side a[aria-current]{color:#fff;background:#161616;border-left-color:var(--gold);font-weight:600}
.qa-side .gol{color:#666;font-size:14px;padding:6px 22px}
.qa-main{padding:30px clamp(16px,4vw,54px) 60px}
.qa-main .eyebrow{margin-bottom:8px}
.qa-main h1{font-size:clamp(30px,4vw,44px);line-height:1.1;margin:0 0 20px}
.qa-ans p{font-size:17px;line-height:1.65;margin:0 0 16px;max-width:68ch}
.qa-nav{display:flex;justify-content:space-between;gap:12px;margin:22px 0}
.qa-nav a{min-height:44px;display:inline-flex;align-items:center}
.qa-nav a.qa-prev{border:1px solid var(--gold);color:#fff;background:transparent}
.qa-toggle{background:#161616;color:#fff;border:1px solid var(--gold);width:calc(100% - 32px)}
.qa-src{font-size:14px;color:#9a9a9a;margin-top:18px}
.qa-cta{border:1px solid var(--gold);padding:20px;margin-top:30px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between}
.qa-vat{font-size:13px;color:#9a9a9a;margin-top:8px}
.qa-toggle{display:none}
@media(max-width:820px){.qa{grid-template-columns:1fr}.qa-side{position:static;max-height:none;border-right:0;border-bottom:1px solid #222;display:none}.qa-side.open{display:block}.qa-toggle{display:block;margin:14px 16px 0;min-height:44px}}
</style>"""

def para(a):
    return ''.join(f'<p>{e(p.strip())}</p>' for p in re.split(r';;\s*', a) if p.strip())

def plain(a):
    return re.sub(r';;\s*', ' ', a).strip()

def head(title, desc, url, robots, ld, kw=None):
    kwtag = f'\n<meta name="keywords" content="{e(", ".join(kw))}">' if kw else ""
    return f"""<!DOCTYPE html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="robots" content="{robots}">
<meta name="author" content="Dan Ionescu">
<meta name="description" content="{e(desc)}">{kwtag}
<link rel="canonical" href="{url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="AiVenture"><meta property="og:locale" content="ro_RO">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}">
<meta property="og:image" content="https://aiventure.ro/assets/og/aiventure-a2a-1200x630.png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@aipath512">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=Inter:wght@400;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
{CSS}
</head>
<body>
"""

def crumbs(items):
    parts = []
    for i, (name, url) in enumerate(items):
        parts.append(f'<span aria-current="page">{e(name)}</span>' if i == len(items) - 1 else f'<a href="{url}">{e(name)}</a>')
    return '<nav class="crumbs" aria-label="Breadcrumb"><div class="wrap">' + ' <span class="sep">/</span> '.join(parts) + '</div></nav>'

def bc_ld(items):
    return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(items)]}

def side(dom, caps, qs, cur=None):
    out = [f'<button class="btn qa-toggle" aria-expanded="false" aria-controls="qa-side">☰ Întrebări ({len(qs)})</button>',
           f'<aside class="qa-side" id="qa-side" aria-label="Cuprins {e(REG["_meta"]["domenii"][dom])}">']
    for code, name in caps.items():
        out.append(f'<h2>{code} · {e(name)}</h2>')
        sub = [q for q in qs if q['capitol'] == code]
        if not sub:
            out.append('<div class="gol">În lucru</div>')
        for q in sub:
            ac = ' aria-current="page"' if cur is q else ''
            out.append(f'<a href="/intrebari/{dom}/{q["slug"]}/"{ac}>{e(q["q"])}</a>')
    out.append('</aside>')
    return ''.join(out)

SCRIPT = """<script>{const b=document.querySelector('.qa-toggle'),s=document.getElementById('qa-side');if(b&&s)b.addEventListener('click',()=>{const o=s.classList.toggle('open');b.setAttribute('aria-expanded',o)});}</script>"""

def build(dom):
    caps = REG['_meta']['capitole'][dom]
    label = REG['_meta']['domenii'][dom]
    qs = sorted([q for q in REG['intrebari'] if q['domeniu'] == dom], key=lambda q: q['capitol'])
    base = ROOT / 'intrebari' / dom
    written = []
    # pagini pe întrebare
    for i, q in enumerate(qs):
        url = f'{SITE}/intrebari/{dom}/{q["slug"]}/'
        robots = 'index, follow, max-snippet:-1' if q.get('publicat') else 'noindex, follow'
        s = SERV.get(q.get('serviciu', 'GEO-01'), SERV['GEO-01'])
        price = s.get('pret_lei')
        sname = s.get('alternate') or s['nume']
        crumb = [('Acasă', '/'), ('Întrebări', '/intrebari/'), (label, f'/intrebari/{dom}/'), (q['q'], f'/intrebari/{dom}/{q["slug"]}/')]
        desc = q.get('descriere') or (plain(q['a'])[:155].rsplit(' ', 1)[0] + '…' if len(plain(q['a'])) > 158 else plain(q['a']))
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "WebPage", "@id": url + '#webpage', "url": url, "name": q['q'], "inLanguage": "ro-RO",
             "isPartOf": {"@id": "https://aiventure.ro/#website"}, "publisher": {"@id": ORG},
             "author": {"@type": "Person", "name": "Dan Ionescu", "url": "https://aiventure.ro/autor/dan-ionescu/"},
             "datePublished": q.get('data'), "dateModified": q.get('data'), "isAccessibleForFree": True},
            {"@type": "FAQPage", "@id": url + '#faq', "mainEntity": [{"@type": "Question", "name": q['q'],
             "acceptedAnswer": {"@type": "Answer", "text": plain(q['a'])}}]},
            bc_ld(crumb)]}
        prev = qs[i - 1] if i > 0 else None
        nxt = qs[i + 1] if i < len(qs) - 1 else None
        nav = '<div class="qa-nav">' + (f'<a class="btn qa-prev" href="/intrebari/{dom}/{prev["slug"]}/">‹ Anterioara</a>' if prev else '<span></span>') + \
              (f'<a class="btn btn-primary" href="/intrebari/{dom}/{nxt["slug"]}/">Următoarea ›</a>' if nxt else '') + '</div>'
        src = q.get('sursa', '')
        srcline = ''
        if src.startswith('https://aiventure.ro/blog/'):
            srcline = f'<p class="qa-src">Detalii în articolul complet: <a href="{e(src)}">{e(src.replace("https://", ""))}</a></p>'
        elif src and not src.startswith('https://aiventure.ro/'):
            srcline = f'<p class="qa-src">Sursă: <a href="{e(src)}" rel="noopener">{e(src.replace("https://", ""))}</a></p>'
        body = HEADER + crumbs(crumb) + '<div class="qa">' + side(dom, caps, qs, q) + \
            f'<main class="qa-main"><div class="eyebrow">{q["capitol"]} · {e(caps[q["capitol"]])} · întrebarea {i + 1} din {len(qs)}</div>' + \
            f'<h1>{e(q["q"])}</h1>' + nav + f'<div class="qa-ans">{para(q["a"])}</div>' + srcline + nav + \
            f'<div class="qa-cta"><div>Vreți să știți dacă AI-ul recomandă firma dumneavoastră?</div>' + \
            f'<a class="btn btn-primary" href="/servicii-geo/?serviciu={s["id"][-2:]}&amp;utm_source=intrebari&amp;utm_medium=ghid&amp;utm_campaign={dom}#cerere">{e(sname)} · {price} lei*</a></div>' + \
            '<p class="qa-vat">* Prețurile sunt fără TVA.</p></main></div>' + FOOTER + SCRIPT + '<script src="/assets/site.js"></script>\n</body></html>\n'
        p = base / q['slug'] / 'index.html'
        p.parent.mkdir(parents=True, exist_ok=True)
        if q.get('cuvinte_cheie'):
            ld['@graph'][0]['keywords'] = ', '.join(q['cuvinte_cheie'])
        p.write_text(head(f'{q.get("titlu_seo") or q["q"]} | Ghid {label} AiVenture', desc, url, robots, ld, q.get('cuvinte_cheie')) + body)
        written.append(p)
    # cuprinsul domeniului
    url = f'{SITE}/intrebari/{dom}/'
    anypub = any(q.get('publicat') for q in qs)
    robots = 'index, follow, max-snippet:-1' if anypub else 'noindex, follow'
    crumb = [('Acasă', '/'), ('Întrebări', '/intrebari/'), (label, f'/intrebari/{dom}/')]
    title = f'{label}: {len(qs)} de întrebări și răspunsuri pentru firme din România'
    desc = f'Ghidul {label} AiVenture: {len(qs)} de întrebări și răspunsuri despre cum este găsită, citată și recomandată o firmă de ChatGPT, Gemini, Perplexity și Google AI.'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + '#webpage', "url": url, "name": title, "inLanguage": "ro-RO",
         "isPartOf": {"@id": "https://aiventure.ro/#website"}, "publisher": {"@id": ORG},
         "mainEntity": {"@type": "ItemList", "numberOfItems": len(qs), "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "name": q['q'], "url": f'{SITE}/intrebari/{dom}/{q["slug"]}/'} for i, q in enumerate(qs)]}},
        bc_ld(crumb)]}
    intro = f'<main class="qa-main"><div class="eyebrow">GHID {e(label.upper())}</div><h1>{e(title)}</h1>' + \
        f'<div class="qa-ans"><p>Alegeți o întrebare din cuprins. Fiecare răspuns are pagina lui, scris de Dan Ionescu și publicat de AiVenture S.R.L., cu trimitere la articolul sau la sursa din care provine.</p>' + \
        f'<p>Întrebarea dumneavoastră nu e aici? Scrieți-ne pe <a href="https://wa.me/40737123540">WhatsApp</a> (+40 737 123 540) și o adăugăm în ghid.</p></div>' + \
        (f'<div class="qa-nav"><span></span><a class="btn btn-primary" href="/intrebari/{dom}/{qs[0]["slug"]}/">Începeți cu prima întrebare ›</a></div>' if qs else '') + '</main>'
    body = HEADER + crumbs(crumb) + '<div class="qa">' + side(dom, caps, qs) + intro + '</div>' + FOOTER + SCRIPT + '<script src="/assets/site.js"></script>\n</body></html>\n'
    (base / 'index.html').write_text(head(title + ' | AiVenture', desc, url, robots, ld) + body)
    written.append(base / 'index.html')
    return written

if __name__ == '__main__':
    n = 0
    for dom in REG['_meta']['domenii']:
        n += len(build(dom))
    print(n, 'pagini generate')
