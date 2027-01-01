#!/usr/bin/env python3
"""Generator ghid întrebări AiVenture (v1.5 · 2027-01-01). v1.5: ghid complet (câmpul „ghid”) și referințe externe numerotate [n] cu listă de surse (câmpul „surse”). v1.4: întrebări secundare pe aceeași pagină (câmpul „secundare”: H2 + răspuns + FAQPage) și data reală a modificării (câmpul „data_modificare”). v1.3: versiunea engleză /en/questions/<domeniu>/ din câmpul „en” al fiecărei întrebări, cu hreflang ro↔en și prețuri în euro. v1.2: desktop 1/4–3/4 cu filtru în cuprins; pe telefon chat (assets/ghid-chat.js) + index.json. v1.1: folosește titlu_seo, descriere, cuvinte_cheie din registru (le pune botul Telegram).
Citește data/intrebari.json (registrul unic) și scrie:
  /intrebari/<domeniu>/index.html            cuprinsul domeniului
  /intrebari/<domeniu>/<slug>/index.html     o pagină pe întrebare (cuprins 1/3 stânga, răspuns 2/3 dreapta)
Antetul și subsolul se iau din /intrebari/index.html, ca să rămână identice cu restul site-ului.
publicat=false → <meta robots noindex>; sitemap.py le exclude singur.
Rulat automat de .github/workflows/intrebari.yml la orice modificare a registrului."""
import json, re, html, pathlib, unicodedata, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://aiventure.ro'
REG = json.loads((ROOT / 'data/intrebari.json').read_text())
SERV = {s['id']: s for s in json.loads((ROOT / 'servicii-geo.json').read_text())['servicii']}
SHELL = (ROOT / 'intrebari/index.html').read_text()
HEADER = SHELL[SHELL.find('<body>') + 6:SHELL.find('</header>') + 9]
FOOTER = SHELL[SHELL.rfind('<footer'):SHELL.rfind('</body>')]
ORG = 'https://aiventure.ro/#organization'
e = lambda s: html.escape(str(s), quote=True)

def valid_web_date(value):
    """Preserve genuine ISO calendar dates for WebPage; omit unknown/invalid dates."""
    if not isinstance(value, str):
        return {}
    try:
        if re.fullmatch(r'\d{4}-\d{2}-\d{2}', value):
            datetime.date.fromisoformat(value)
        elif re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})', value):
            datetime.datetime.fromisoformat(value.replace('Z', '+00:00'))
        else:
            return {}
    except ValueError:
        return {}
    return {"datePublished": value, "dateModified": value}

def date_pagina(q):
    """datePublished = data; dateModified = data_modificare, dacă există."""
    d = valid_web_date(q.get('data'))
    m = valid_web_date(q.get('data_modificare'))
    return {**d, "dateModified": m["dateModified"]} if d and m else d

def secundare(q, lang='ro'):
    """Întrebările secundare ale paginii, ca perechi (întrebare, răspuns), în limba cerută."""
    src = [x if lang == 'ro' else x.get('en') for x in q.get('secundare', [])]
    return [(x['q'], x['a']) for x in src if x]

def sec_html(q, lang='ro'):
    return ''.join(f'<h2 style="font-size:clamp(23px,2.6vw,30px);line-height:1.2;margin:30px 0 12px">{e(sq)}</h2>{para(sa)}' for sq, sa in secundare(q, lang))

def sec_ld(q, lang='ro'):
    return [{"@type": "Question", "name": sq, "acceptedAnswer": {"@type": "Answer", "text": plain(sa)}} for sq, sa in secundare(q, lang)]


CSS = """<style>
.qa{display:grid;grid-template-columns:minmax(260px,1fr) minmax(0,3fr);gap:0;max-width:1640px;margin:0 auto;border-top:1px solid #222}
.qa-side{border-right:1px solid #222;padding:22px 0;position:sticky;top:0;align-self:start;max-height:100vh;overflow-y:auto}
.qa-side h2{font:600 12px/1.3 var(--mono);color:var(--gold);margin:20px 22px 6px;letter-spacing:.02em}
.qa-side a{display:block;padding:8px 22px;font-size:15px;line-height:1.35;color:#cfcfcf;text-decoration:none;border-left:3px solid transparent}
.qa-side a:hover{color:#fff;background:#141414}
.qa-side a[aria-current]{color:#fff;background:#161616;border-left-color:var(--gold);font-weight:600}
.qa-side .gol{color:#666;font-size:14px;padding:6px 22px}
.qa-main{padding:30px clamp(16px,4vw,54px) 60px}
.qa-main .eyebrow{margin-bottom:8px}
.qa-main h1{font-size:clamp(30px,4vw,44px);line-height:1.1;margin:0 0 20px}
.qa-ans p{font-size:18px;line-height:1.65;margin:0 0 16px;max-width:80ch}
.qa-nav{display:flex;justify-content:space-between;gap:12px;margin:22px 0}
.qa-nav a{min-height:44px;display:inline-flex;align-items:center}
.qa-nav a.qa-prev{border:1px solid var(--gold);color:#fff;background:transparent}
.qa-src{font-size:14px;color:#9a9a9a;margin-top:18px}
.qa-cta{border:1px solid var(--gold);padding:20px;margin-top:30px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between}
.qa-vat{font-size:13px;color:#9a9a9a;margin-top:8px}
.qa-filter{display:block;width:calc(100% - 44px);margin:4px 22px 8px;padding:10px 12px;font:16px var(--sans);background:#111;color:#fff;border:1px solid #333;border-radius:8px}
.gc-bar{display:none}
#gc{display:none}
@media(max-width:820px){.qa{grid-template-columns:1fr}.qa-side{display:none}.qa-main{padding-bottom:110px}
.gc-bar{display:flex;position:fixed;left:84px;right:84px;bottom:14px;z-index:50;min-height:52px;align-items:center;justify-content:center;gap:8px;background:var(--gold);color:#111;border:0;border-radius:26px;font:600 15px var(--sans);box-shadow:0 6px 24px #0008}
#gc.open{display:flex;flex-direction:column;position:fixed;inset:0;z-index:5000;background:#0b0b0b}
body.gc-on{overflow:hidden}body.gc-on #aiv-contact-float,body.gc-on #aiv-global-help{display:none!important}}
.gc-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #222;font:600 16px var(--sans);color:#fff}
.gc-head small{display:block;color:var(--gold);font:500 12px var(--mono)}
.gc-close{background:none;border:1px solid #333;color:#fff;border-radius:50%;width:44px;height:44px;font-size:22px}
.gc-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px}
.gc-msg{max-width:88%;padding:12px 14px;border-radius:16px;font-size:16px;line-height:1.5;color:#eee;background:#181818}
.gc-msg a{color:var(--gold)}
.gc-me{align-self:flex-end;background:#2a2410;color:#fff}
.gc-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.gc-chip{text-align:left;background:#0b0b0b;color:#fff;border:1px solid var(--gold);border-radius:18px;padding:9px 13px;font:15px/1.3 var(--sans);min-height:44px}
.gc-link{background:none;border:0;color:#aaa;text-decoration:underline;padding:8px 0;font:14px var(--sans)}
.gc-form{display:flex;gap:8px;padding:12px;border-top:1px solid #222;padding-bottom:max(12px,env(safe-area-inset-bottom))}
.gc-in{flex:1;font:16px var(--sans);padding:12px 14px;border-radius:24px;border:1px solid #333;background:#111;color:#fff}
.gc-mic{min-width:48px;border-radius:24px;border:1px solid var(--gold);background:#111;color:#fff;font-size:20px}
.gc-mic.on{background:#b3261e;border-color:#b3261e;animation:gcp 1s infinite}
@keyframes gcp{50%{opacity:.6}}
.gc-say{margin-top:8px;background:none;border:1px solid #444;color:#fff;border-radius:16px;padding:6px 12px;font:14px var(--sans);min-height:36px}
.gc-go{min-width:52px;border-radius:24px;border:0;background:var(--gold);color:#111;font:600 16px var(--sans)}
.gc-send{display:grid;gap:8px;margin-top:10px}
.gc-send textarea,.gc-send input{font:16px var(--sans);padding:10px;border-radius:10px;border:1px solid #333;background:#0b0b0b;color:#fff}
.gc-send button{min-height:46px;border:0;border-radius:23px;background:var(--gold);color:#111;font:600 16px var(--sans)}
.gc-send small{color:#888}
.qa-ans h2{font-size:clamp(23px,2.6vw,30px);line-height:1.2;margin:34px 0 12px}
.qa-ans ul,.qa-ans ol{font-size:18px;line-height:1.6;max-width:80ch;padding-left:22px;margin:0 0 16px}
.qa-ans li{margin:0 0 10px}
.qa-ans .cit{font:600 12px/1 var(--mono);vertical-align:super;color:var(--gold);text-decoration:none;padding:4px 1px 4px 2px}
.qa-ans .cit:hover,.qa-ans .cit:focus{text-decoration:underline}
.qa-main{min-width:0}
.qa-ans{overflow-wrap:break-word}
.g-tab{overflow-x:auto;margin:0 0 18px}
.g-tab table{border-collapse:collapse;width:100%;max-width:900px;font-size:16px;line-height:1.45}
.g-tab th,.g-tab td{border:1px solid #333;padding:10px 12px;text-align:left;vertical-align:top}
.g-tab thead th{color:var(--gold)}
.qa-ans a:not(.btn),.qa-main .qa-src a,.qa-main .qa-oferta a{color:var(--gold)}
.qa-ans h3{font-size:20px;margin:24px 0 8px}
.qa-ans h2[id]{scroll-margin-top:84px}
.qa-ans .g-cod{background:#161616;border:1px solid #333;padding:14px;font:14px/1.6 var(--mono);white-space:pre-wrap}
.g-sus{border:1px solid var(--gold);padding:18px;margin:16px 0 22px;max-width:80ch}
.g-sus p{font-size:18px;line-height:1.5;margin:0 0 12px}
.g-sus .btn{display:block;text-align:center;margin:0 0 14px}
.g-sus ul{list-style:none;padding:0;margin:0}
.g-sus li a{display:block;padding:13px 2px;border-top:1px solid #333;color:var(--gold);font-size:17px;text-decoration:none}
.qa-ans .g-srv{display:block;margin:8px 0 0;padding:8px 12px;border-left:3px solid var(--gold);font-size:16px;line-height:1.45}
.qa-ans .g-surse{font-size:15px;overflow-wrap:anywhere}
</style>"""

def para(a):
    return ''.join(f'<p>{e(p.strip())}</p>' for p in re.split(r';;\s*', a) if p.strip())

def plain(a):
    return re.sub(r';;\s*', ' ', a).strip()

def head(title, desc, url, robots, ld, kw=None, lang='ro', alt=None):
    kwtag = f'\n<meta name="keywords" content="{e(", ".join(kw))}">' if kw else ""
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="robots" content="{robots}">
<meta name="author" content="Dan Ionescu">
<meta name="description" content="{e(desc)}">{kwtag}
<link rel="canonical" href="{url}">{hreflang(lang, url, alt)}
<meta property="og:type" content="article"><meta property="og:site_name" content="AiVenture"><meta property="og:locale" content="{'en_GB' if lang == 'en' else 'ro_RO'}">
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

def hreflang(lang, url, alt):
    if not alt:
        return ''
    ro, en = (url, alt) if lang == 'ro' else (alt, url)
    return f'\n<link rel="alternate" hreflang="ro" href="{ro}"><link rel="alternate" hreflang="en" href="{en}"><link rel="alternate" hreflang="x-default" href="{ro}">'

def crumbs(items):
    parts = []
    for i, (name, url) in enumerate(items):
        parts.append(f'<span aria-current="page">{e(name)}</span>' if i == len(items) - 1 else f'<a href="{url}">{e(name)}</a>')
    return '<nav class="crumbs" aria-label="Breadcrumb"><div class="wrap">' + ' <span class="sep">/</span> '.join(parts) + '</div></nav>'

def bc_ld(items):
    return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(items)]}

def side(dom, caps, qs, cur=None):
    out = [f'<aside class="qa-side" id="qa-side" aria-label="Cuprins {e(REG["_meta"]["domenii"][dom])}">',
           f'<input class="qa-filter" type="search" placeholder="Caută în {len(qs)} întrebări…" aria-label="Caută în cuprins">']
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

def chat(dom, auto, lang='ro'):
    label = REG['_meta']['domenii'][dom]
    if lang == 'en':
        return (f'<button type="button" class="gc-bar gc-open">💬 Ask the guide</button>'
                f'<section id="gc" data-lang="en" data-base="/en/questions/{dom}/" data-dom="{dom}" data-label="{e(label)}" data-send="/api/intrebare-vizitator" data-auto="{1 if auto else 0}" aria-label="{e(label)} guide chat">'
                f'<div class="gc-head"><div>{e(label)} guide · AiVenture<small>Answers written by Dan Ionescu</small></div><button type="button" class="gc-close" aria-label="Close">×</button></div>'
                '<div class="gc-log" aria-live="polite"></div>'
                '<form class="gc-form"><button type="button" class="gc-mic" aria-label="Speak your question" hidden>🎤</button><input class="gc-in" type="text" placeholder="Type or speak your question…" aria-label="Your question" maxlength="300"><button class="gc-go" aria-label="Send">➤</button></form></section>'
                '<script src="/assets/ghid-chat.js?v=1.3" defer></script>')
    return (f'<button type="button" class="gc-bar gc-open">💬 Întrebați ghidul</button>'
            f'<section id="gc" data-dom="{dom}" data-label="{e(label)}" data-send="/api/intrebare-vizitator" data-auto="{1 if auto else 0}" aria-label="Chat ghid {e(label)}">'
            f'<div class="gc-head"><div>Ghid {e(label)} · AiVenture<small>Răspunsuri scrise de Dan Ionescu</small></div><button type="button" class="gc-close" aria-label="Închide">×</button></div>'
            '<div class="gc-log" aria-live="polite"></div>'
            '<form class="gc-form"><button type="button" class="gc-mic" aria-label="Vorbiți întrebarea" hidden>🎤</button><input class="gc-in" type="text" placeholder="Scrieți sau vorbiți întrebarea…" aria-label="Întrebarea" maxlength="300"><button class="gc-go" aria-label="Trimite">➤</button></form></section>'
            '<script src="/assets/ghid-chat.js?v=1.3" defer></script>')

SCRIPT = ""

def ghid_html(q):
    """Ghidul complet: fragment HTML cu marcaje [[n]] → trimitere numerotată care deschide direct sursa n."""
    if not q.get('ghid'):
        return ''
    src = q.get('surse', [])
    def cit(m):
        n = int(m.group(1))
        x = src[n - 1]   # o trimitere fără sursă oprește generarea
        return f'<a class="cit" href="{e(x["url"])}" target="_blank" rel="noopener" title="{e(x["autor"])}: {e(x["titlu"])}" aria-label="Sursa {n}: {e(x["autor"])}">[{n}]</a>'
    # {{pret:GEO-01}} → prețul din registrul servicii-geo.json, ca ghidul să nu rămână cu un preț vechi
    t = re.sub(r'\{\{pret:(GEO-\d\d)\}\}', lambda m: f"{SERV[m.group(1)]['pret_lei']} lei*", (ROOT / q['ghid']).read_text())
    # {{srv:GEO-03|ce facem}} → rândul comercial de sub un pas: serviciul, prețul din registru și pagina de comandă
    def srv(m):
        x = SERV[m.group(1)]
        pret = 'gratuit' if not x['pret_lei'] else f"{x['pret_lei']} lei*" + ('/lună' if x.get('recurenta') == 'lunar' else '')
        return f'<span class="g-srv"><strong>Facem noi:</strong> {m.group(2)}. <a href="/servicii-geo/{m.group(1).lower()}/">{m.group(1)} · {pret}</a></span>'
    t = re.sub(r'\{\{srv:(GEO-\d\d)\|([^}]+)\}\}', srv, t)
    return re.sub(r'\s?\[\[(\d+)\]\]', cit, t)

LUNI = 'ianuarie februarie martie aprilie mai iunie iulie august septembrie octombrie noiembrie decembrie'.split()
def autor_html(q):
    if not q.get('ghid'):
        return ''
    a, l, z = q.get('data_modificare', q['data']).split('-')
    return f'<p class="qa-src">Scris de <a href="/autor/dan-ionescu/">Dan Ionescu</a>, AiVenture S.R.L. · actualizat la {int(z)} {LUNI[int(l) - 1]} {a}</p>'

def surse_html(q):
    if not q.get('surse'):
        return ''
    li = ''.join(f'<li id="sursa-{n}">{e(x["autor"])}, <a href="{e(x["url"])}" target="_blank" rel="noopener">{e(x["titlu"])}</a>, {e(x["publicat"])}. Consultat la {e(x["accesat"])}.</li>' for n, x in enumerate(q['surse'], 1))
    return f'<h2 id="surse">Surse</h2><ol class="g-surse">{li}</ol>'

def citation_ld(q):
    return {"citation": [{"@type": "CreativeWork", "name": x['titlu'], "url": x['url'], "author": x['autor']} for x in q['surse']]} if q.get('surse') else {}

def build(dom):
    caps = dict(sorted(REG['_meta']['capitole'][dom].items()))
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
             **date_pagina(q), "isAccessibleForFree": True, **citation_ld(q)},
            {"@type": "FAQPage", "@id": url + '#faq', "mainEntity": [{"@type": "Question", "name": q['q'],
             "acceptedAnswer": {"@type": "Answer", "text": plain(q['a'])}}] + sec_ld(q)},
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
        lo = q.get('link_oferta')  # link opțional spre pagina care vinde, sus, înainte de răspuns
        oferta = f'<p class="qa-oferta">{e(lo["intro"])} Vedeți <a href="{e(lo["url"])}">{e(lo["text"])}</a>.</p>' if lo else ''
        body = HEADER + crumbs(crumb) + '<div class="qa">' + side(dom, caps, qs, q) + \
            f'<main class="qa-main"><div class="eyebrow">{q["capitol"]} · {e(caps[q["capitol"]])} · întrebarea {i + 1} din {len(qs)}</div>' + \
            f'<h1>{e(q["q"])}</h1>' + q.get('primul_ecran', '') + ('' if q.get('primul_ecran') else nav) + oferta + f'<div class="qa-ans">{para(q["a"])}{ghid_html(q)}{sec_html(q)}{surse_html(q)}{autor_html(q)}</div>' + srcline + nav + \
            f'<div class="qa-cta"><div>Vreți să știți dacă AI-ul recomandă firma dumneavoastră?</div>' + \
            f'<a class="btn btn-primary" href="/servicii-geo/?serviciu={s["id"][-2:]}&amp;utm_source=intrebari&amp;utm_medium=ghid&amp;utm_campaign={dom}#cerere">{e(sname)} · {price} lei*</a></div>' + \
            '<p class="qa-vat">* Prețurile sunt fără TVA.</p></main></div>' + chat(dom, False) + FOOTER + SCRIPT + '<script src="/assets/site.js"></script>\n</body></html>\n'
        p = base / q['slug'] / 'index.html'
        p.parent.mkdir(parents=True, exist_ok=True)
        if q.get('cuvinte_cheie'):
            ld['@graph'][0]['keywords'] = ', '.join(q['cuvinte_cheie'])
        alt = f'{SITE}/en/questions/{dom}/{q["en"]["slug"]}/' if q.get('en') and q.get('publicat') else None
        p.write_text(head(f'{q.get("titlu_seo") or q["q"]} | Ghid {label} AiVenture', desc, url, robots, ld, q.get('cuvinte_cheie'), 'ro', alt) + body)
        written.append(p)
    # cuprinsul domeniului
    url = f'{SITE}/intrebari/{dom}/'
    anypub = any(q.get('publicat') for q in qs)
    robots = 'index, follow, max-snippet:-1' if anypub else 'noindex, follow'
    crumb = [('Acasă', '/'), ('Întrebări', '/intrebari/'), (label, f'/intrebari/{dom}/')]
    nq = f'{len(qs)} de' if len(qs) % 100 >= 20 or (len(qs) and len(qs) % 100 == 0) else str(len(qs))
    title = f'{label}: {nq} întrebări și răspunsuri pentru firme din România'
    desc = f'Ghidul {label} AiVenture: {nq} întrebări și răspunsuri despre cum este găsită, citată și recomandată o firmă de ChatGPT, Gemini, Perplexity și Google AI.'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + '#webpage', "url": url, "name": title, "inLanguage": "ro-RO",
         "isPartOf": {"@id": "https://aiventure.ro/#website"}, "publisher": {"@id": ORG},
         "mainEntity": {"@type": "ItemList", "numberOfItems": len(qs), "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "name": q['q'], "url": f'{SITE}/intrebari/{dom}/{q["slug"]}/'} for i, q in enumerate(qs)]}},
        bc_ld(crumb)]}
    intro = f'<main class="qa-main"><div class="eyebrow">GHID {e(label.upper())}</div><h1>{e(title)}</h1>' + \
        f'<div class="qa-ans"><p>Alegeți o întrebare din cuprins. Fiecare răspuns are pagina lui, scris de Dan Ionescu și publicat de AiVenture S.R.L., cu trimitere la articolul sau la sursa din care provine.</p>' + \
        f'<p>Întrebarea dumneavoastră nu e aici? Scrieți-ne pe <a href="https://wa.me/40737123540">WhatsApp</a> (+40 737 123 540) și o adăugăm în ghid.</p>' + \
        ('<p>Căutați un furnizor? Vedeți <a href="/agentie-geo-romania/">cum alegeți o agenție GEO în România</a>.</p>' if dom == 'geo' else '') + '</div>' + \
        (f'<div class="qa-nav"><span></span><a class="btn btn-primary" href="/intrebari/{dom}/{qs[0]["slug"]}/">Începeți cu prima întrebare ›</a></div>' if qs else '') + '</main>'
    body = HEADER + crumbs(crumb) + '<div class="qa">' + side(dom, caps, qs) + intro + '</div>' + chat(dom, True) + FOOTER + SCRIPT + '<script src="/assets/site.js"></script>\n</body></html>\n'
    (base / 'index.html').write_text(head(title + ' | AiVenture', desc, url, robots, ld, None, 'ro', f'{SITE}/en/questions/{dom}/' if any(q.get('en') for q in qs) else None) + body)
    (base / 'index.json').write_text(json.dumps({'domeniu': dom, 'capitole': [[k, v] for k, v in caps.items()], 'intrebari': [
        {'slug': q['slug'], 'q': q['q'], 'a': q['a'], 'c': q['capitol']} for q in qs if q.get('publicat')]}, ensure_ascii=False))
    written.append(base / 'index.html')
    return written

# ---------------------------------------------------------------- versiunea engleză (v1.3)
CURS = json.loads((ROOT / 'servicii-geo.json').read_text()).get('curs_afisare_eur', 5.2)
EN_HEADER = """<header><div class="wrap">
  <a class="logo" href="/en/">Ai<em>Venture</em></a>
  <button class="navtoggle" aria-expanded="false" aria-label="Menu">☰</button>
  <nav>
    <a href="/en/">Home</a>
    <a href="/en/geo-services/">GEO services</a>
    <a href="/en/questions/geo/" aria-current="page">GEO guide</a>
    <a href="/en/case-studies/">Case studies</a>
    <a href="/en/blog/">Journal</a>
    <a href="/en/contact/">Contact</a>
    <select class="langsel" aria-label="Language">
      <option value="ro">RO</option>
      <option value="en" selected>EN</option>
      <option value="fr">FR</option>
    </select>
    <a class="btn btn-primary btn-sm" href="/en/geo-services/#check">CHECK YOUR COMPANY</a>
  </nav>
</div></header>"""
EN_FOOTER = """<footer><div class="wrap">
  <p class="footquote">You do not need to become an AI company. You need to make your company ready for a world in which AI can discover, understand, recommend and use it.</p>
  <div class="footgrid"><div><h4>GEO</h4><a href="/en/geo/">What is GEO?</a><a href="/en/geo-services/">GEO services and prices</a><a href="/en/questions/geo/">GEO guide: questions and answers</a><a href="/en/case-studies/">Case studies</a></div><div><h4>Solutions</h4><a href="/en/solutions/">The AI maturity ladder</a><a href="/en/products/">Products</a><a href="/en/seo/">SEO</a><a href="/en/aeo/">AEO</a><a href="/en/aio/">AIO</a></div><div><h4>AiVenture</h4><a href="/en/about/">About</a><a href="/en/contact/">Contact</a><a href="/en/blog/">Journal</a><a href="/legal/">Legal &amp; GDPR (Romanian)</a></div><div><h4>Contact</h4><a href="mailto:contact@aiventure.ro">contact@aiventure.ro</a><a href="https://wa.me/40737123540">WhatsApp +40 737 123 540</a><span>AiVenture S.R.L. · Bucharest, Romania</span></div></div>
  <div class="footbottom"><span>© 2026 AiVenture S.R.L. · VAT RO51415878</span></div>
</div></footer>"""

def eur(lei):
    # 13.12.2026: prețurile EN sunt în euro întregi (pret_eur din servicii-geo.json), nu conversii cu zecimale
    return f'€{round(lei / CURS)}'

def build_en(dom):
    caps = dict(sorted(REG['_meta']['capitole_en'][dom].items()))
    label = REG['_meta'].get('domenii_en', {}).get(dom) or REG['_meta']['domenii'][dom]
    qs = sorted([q for q in REG['intrebari'] if q['domeniu'] == dom and q.get('en') and q.get('publicat')], key=lambda q: q['capitol'])
    if not qs:
        return []
    base = ROOT / 'en' / 'questions' / dom
    burl = f'/en/questions/{dom}/'
    written = []
    def side_en(cur=None):
        out = [f'<aside class="qa-side" id="qa-side" aria-label="{e(label)} contents">',
               f'<input class="qa-filter" type="search" placeholder="Search {len(qs)} questions…" aria-label="Search the contents">']
        for code, name in caps.items():
            out.append(f'<h2>{code} · {e(name)}</h2>')
            sub = [q for q in qs if q['capitol'] == code]
            if not sub:
                out.append('<div class="gol">In progress</div>')
            for q in sub:
                ac = ' aria-current="page"' if cur is q else ''
                out.append(f'<a href="{burl}{q["en"]["slug"]}/"{ac}>{e(q["en"]["q"])}</a>')
        out.append('</aside>')
        return ''.join(out)
    for i, q in enumerate(qs):
        E = q['en']
        url = f'{SITE}{burl}{E["slug"]}/'
        ro_url = f'{SITE}/intrebari/{dom}/{q["slug"]}/'
        s = SERV.get(q.get('serviciu', 'GEO-01'), SERV['GEO-01'])
        crumb = [('Home', '/en/'), (f'{label} guide', burl), (E['q'], f'{burl}{E["slug"]}/')]
        pa = plain(E['a'])
        desc = pa[:155].rsplit(' ', 1)[0] + '…' if len(pa) > 158 else pa
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "WebPage", "@id": url + '#webpage', "url": url, "name": E['q'], "inLanguage": "en",
             "isPartOf": {"@id": "https://aiventure.ro/#website"}, "publisher": {"@id": ORG},
             "author": {"@type": "Person", "name": "Dan Ionescu", "url": "https://aiventure.ro/autor/dan-ionescu/"},
             **date_pagina(q), "isAccessibleForFree": True,
             "translationOfWork": {"@id": ro_url + '#webpage'}},
            {"@type": "FAQPage", "@id": url + '#faq', "mainEntity": [{"@type": "Question", "name": E['q'],
             "acceptedAnswer": {"@type": "Answer", "text": pa}}] + sec_ld(q, 'en')},
            {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": k + 1, "name": n, "item": SITE + u} for k, (n, u) in enumerate(crumb)]}]}
        prev = qs[i - 1] if i > 0 else None
        nxt = qs[i + 1] if i < len(qs) - 1 else None
        nav = '<div class="qa-nav">' + (f'<a class="btn qa-prev" href="{burl}{prev["en"]["slug"]}/">‹ Previous</a>' if prev else '<span></span>') + \
              (f'<a class="btn btn-primary" href="{burl}{nxt["en"]["slug"]}/">Next ›</a>' if nxt else '') + '</div>'
        src = q.get('sursa', '')
        srcline = ''
        if src.startswith('https://aiventure.ro/blog/'):
            srcline = f'<p class="qa-src">Details in the full article (Romanian): <a href="{e(src)}" hreflang="ro">{e(src.replace("https://", ""))}</a></p>'
        elif src and not src.startswith('https://aiventure.ro/'):
            srcline = f'<p class="qa-src">Source: <a href="{e(src)}" rel="noopener">{e(src.replace("https://", ""))}</a></p>'
        body = EN_HEADER + crumbs(crumb) + '<div class="qa">' + side_en(q) + \
            f'<main class="qa-main"><div class="eyebrow">{q["capitol"]} · {e(caps[q["capitol"]])} · question {i + 1} of {len(qs)}</div>' + \
            f'<h1>{e(E["q"])}</h1>' + nav + f'<div class="qa-ans">{para(E["a"])}{sec_html(q, "en")}</div>' + srcline + \
            f'<p class="qa-src">Also in Romanian: <a href="{ro_url}" hreflang="ro" lang="ro">{e(q["q"])}</a></p>' + nav + \
            '<div class="qa-cta"><div>Would you like to know whether AI recommends your company?</div>' + \
            f'<a class="btn btn-primary" href="/en/geo-services/?service={s["id"][-2:]}&amp;utm_source=questions&amp;utm_medium=guide&amp;utm_campaign={dom}-en#request">Professional GEO check · {eur(s.get("pret_lei") or 49)}*</a></div>' + \
            '<p class="qa-vat">* Prices exclude VAT.</p></main></div>' + chat(dom, False, 'en') + EN_FOOTER + '<script src="/assets/site.js"></script>\n</body></html>\n'
        pth = base / E['slug'] / 'index.html'
        pth.parent.mkdir(parents=True, exist_ok=True)
        pth.write_text(head(f'{E["q"]} | AiVenture {label} guide', desc, url, 'index, follow, max-snippet:-1', ld, None, 'en', ro_url) + body)
        written.append(pth)
    url = f'{SITE}{burl}'
    crumb = [('Home', '/en/'), (f'{label} guide', burl)]
    title = f'{label}: {len(qs)} questions and answers on being found by AI'
    desc = f'The AiVenture {label} guide: {len(qs)} questions and answers on how a company is found, cited and recommended by ChatGPT, Gemini, Perplexity and Google AI.'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + '#webpage', "url": url, "name": title, "inLanguage": "en",
         "isPartOf": {"@id": "https://aiventure.ro/#website"}, "publisher": {"@id": ORG},
         "mainEntity": {"@type": "ItemList", "numberOfItems": len(qs), "itemListElement": [
             {"@type": "ListItem", "position": k + 1, "name": q['en']['q'], "url": f'{SITE}{burl}{q["en"]["slug"]}/'} for k, q in enumerate(qs)]}},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": k + 1, "name": n, "item": SITE + u} for k, (n, u) in enumerate(crumb)]}]}
    intro = f'<main class="qa-main"><div class="eyebrow">{e(label.upper())} GUIDE</div><h1>{e(title)}</h1>' + \
        '<div class="qa-ans"><p>Choose a question from the contents. Each answer has its own page, written by Dan Ionescu and published by AiVenture S.R.L., with a reference to the article or source it comes from. New questions are added every day.</p>' + \
        '<p>On your phone, the guide is a chat: type or speak your question 🎤, and listen to the answer 🔊.</p>' + \
        '<p>Your question is not here? Message us on <a href="https://wa.me/40737123540">WhatsApp</a> (+40 737 123 540) and we will add it to the guide.</p></div>' + \
        f'<div class="qa-nav"><span></span><a class="btn btn-primary" href="{burl}{qs[0]["en"]["slug"]}/">Start with the first question ›</a></div></main>'
    body = EN_HEADER + crumbs(crumb) + '<div class="qa">' + side_en() + intro + '</div>' + chat(dom, True, 'en') + EN_FOOTER + '<script src="/assets/site.js"></script>\n</body></html>\n'
    (base / 'index.html').write_text(head(title + ' | AiVenture', desc, url, 'index, follow, max-snippet:-1', ld, None, 'en', f'{SITE}/intrebari/{dom}/') + body)
    (base / 'index.json').write_text(json.dumps({'domeniu': dom, 'capitole': [[k, v] for k, v in caps.items()], 'intrebari': [
        {'slug': q['en']['slug'], 'q': q['en']['q'], 'a': q['en']['a'], 'c': q['capitol']} for q in qs]}, ensure_ascii=False))
    written.append(base / 'index.html')
    return written

if __name__ == '__main__':
    n = 0
    for dom in REG['_meta']['domenii']:
        n += len(build(dom))
        if REG['_meta'].get('capitole_en', {}).get(dom):
            n += len(build_en(dom))
    print(n, 'pagini generate')
