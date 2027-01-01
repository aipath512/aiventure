#!/usr/bin/env python3
"""Generator ghid întrebări AiVenture (v1.6 · 2027-01-01). v1.6: întrebările scurte stau pe câteva pagini consistente (_meta.pagini), nu câte una pe pagină; adresele vechi → functions/_lib/redirects-intrebari.js. v1.5: ghid complet (câmpul „ghid”) și referințe externe numerotate [n] cu listă de surse (câmpul „surse”). v1.4: întrebări secundare pe aceeași pagină (câmpul „secundare”: H2 + răspuns + FAQPage) și data reală a modificării (câmpul „data_modificare”). v1.3: versiunea engleză /en/questions/<domeniu>/ din câmpul „en” al fiecărei întrebări, cu hreflang ro↔en și prețuri în euro. v1.2: desktop 1/4–3/4 cu filtru în cuprins; pe telefon chat (assets/ghid-chat.js) + index.json. v1.1: folosește titlu_seo, descriere, cuvinte_cheie din registru (le pune botul Telegram).
Citește data/intrebari.json (registrul unic) și scrie:
  /intrebari/<domeniu>/index.html            cuprinsul domeniului
  /intrebari/<domeniu>/<pagină>/index.html   paginile din _meta.pagini, cu întrebările lor ca secțiuni (#slug)
  functions/_lib/redirects-intrebari.js      adresele vechi, una pe întrebare → pagina și secțiunea nouă
Antetul și subsolul se iau din /intrebari/index.html, ca să rămână identice cu restul site-ului.
publicat=false → <meta robots noindex>; sitemap.py le exclude singur.
Rulat automat de .github/workflows/intrebari.yml la orice modificare a registrului."""
import json, re, html, pathlib, unicodedata, datetime, shutil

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
    # Întrebările deja prezente în șablonul RO rămân în FAQ JSON-LD, fără repetare vizibilă.
    in_ghid = {x['q'] for x in q.get('secundare', []) if x.get('in_ghid')} if lang == 'ro' and q.get('ghid') else set()
    return ''.join(f'<h2 style="font-size:clamp(23px,2.6vw,30px);line-height:1.2;margin:30px 0 12px">{e(sq)}</h2>{para(sa)}' for sq, sa in secundare(q, lang) if sq not in in_ghid)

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
.qa-ans h2[id],.qa-ans h3[id]{scroll-margin-top:84px}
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

def chat(dom, auto, lang='ro'):
    label = REG['_meta']['domenii'][dom]
    if lang == 'en':
        return (f'<button type="button" class="gc-bar gc-open">💬 Ask the guide</button>'
                f'<section id="gc" data-lang="en" data-base="/en/questions/{dom}/" data-dom="{dom}" data-label="{e(label)}" data-send="/api/intrebare-vizitator" data-auto="{1 if auto else 0}" aria-label="{e(label)} guide chat">'
                f'<div class="gc-head"><div>{e(label)} guide · AiVenture<small>Answers written by Dan Ionescu</small></div><button type="button" class="gc-close" aria-label="Close">×</button></div>'
                '<div class="gc-log" aria-live="polite"></div>'
                '<form class="gc-form"><button type="button" class="gc-mic" aria-label="Speak your question" hidden>🎤</button><input class="gc-in" type="text" placeholder="Type or speak your question…" aria-label="Your question" maxlength="300"><button class="gc-go" aria-label="Send">➤</button></form></section>'
                '<script src="/assets/ghid-chat.js?v=1.4" defer></script>')
    return (f'<button type="button" class="gc-bar gc-open">💬 Întrebați ghidul</button>'
            f'<section id="gc" data-dom="{dom}" data-label="{e(label)}" data-send="/api/intrebare-vizitator" data-auto="{1 if auto else 0}" aria-label="Chat ghid {e(label)}">'
            f'<div class="gc-head"><div>Ghid {e(label)} · AiVenture<small>Răspunsuri scrise de Dan Ionescu</small></div><button type="button" class="gc-close" aria-label="Închide">×</button></div>'
            '<div class="gc-log" aria-live="polite"></div>'
            '<form class="gc-form"><button type="button" class="gc-mic" aria-label="Vorbiți întrebarea" hidden>🎤</button><input class="gc-in" type="text" placeholder="Scrieți sau vorbiți întrebarea…" aria-label="Întrebarea" maxlength="300"><button class="gc-go" aria-label="Trimite">➤</button></form></section>'
            '<script src="/assets/ghid-chat.js?v=1.4" defer></script>')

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

# ---------------------------------------------------------------- pagini de grup (v1.6)
# Întrebările fără ghid propriu nu mai au pagină separată: stau pe pagina capitolului lor (_meta.pagini), cu ancoră.
TXT = {
 'ro': dict(home=[('Acasă', '/'), ('Întrebări', '/intrebari/')], base='/intrebari/{}/', prev='‹ Anterioara', next='Următoarea ›', toc='Pe această pagină', alte='Alte întrebări pe această temă',
            det='Detalii în articolul complet', src='Sursă', cta='Vreți să știți dacă AI-ul recomandă firma dumneavoastră?', vat='* Prețurile sunt fără TVA.', cup='Cuprins', pag='pagina {} din {}'),
 'en': dict(home=[('Home', '/en/')], base='/en/questions/{}/', prev='‹ Previous', next='Next ›', toc='On this page', alte='More questions on this topic',
            det='Details in the full article (Romanian)', src='Source', cta='Would you like to know whether AI recommends your company?', vat='* Prices exclude VAT.', cup='Contents', pag='page {} of {}')}

def L(q, lang):
    """Întrebarea în limba cerută: (slug, întrebare, răspuns)."""
    x = q if lang == 'ro' else q['en']
    return x['slug'], x['q'], x['a']

def intrebari(dom, lang):
    qs = [q for q in REG['intrebari'] if q['domeniu'] == dom and (lang == 'ro' or (q.get('en') and q.get('publicat')))]
    qs = [q for q in qs if q.get('publicat')]
    return sorted(qs, key=lambda q: q['capitol'])

def pagini(dom, lang):
    """Paginile domeniului: [{url, titlu, intro, desc, gazda, intrebari}]. Capitol nemenționat în _meta.pagini → eroare, nu întrebare pierdută."""
    qs, base, out, pus = intrebari(dom, lang), TXT[lang]['base'].format(dom), [], set()
    for p in REG['_meta']['pagini'][dom]:
        g = next((q for q in qs if q['slug'] == p.get('gazda')), None)
        x = p if lang == 'ro' else p['en']
        sub = [q for q in qs if q['capitol'] in p['capitole'] and q is not g and not (q.get('ghid'))]
        pus |= {id(q) for q in sub} | ({id(g)} if g else set())
        slug = L(g, lang)[0] if g else x['slug']
        out.append(dict(url=f'{base}{slug}/' if slug else base, slug=slug, titlu=L(g, lang)[1] if g else x['titlu'], meniu=x.get('meniu') or x.get('titlu'), intro=x.get('intro', ''), desc=x.get('desc', ''), gazda=g, intrebari=sub))
    lipsa = [q['slug'] for q in qs if id(q) not in pus]
    assert not lipsa, f'întrebări fără pagină: {lipsa}'
    return out

def harta(dom, lang):
    """adresa întrebării: slug → pagină sau pagină#ancoră."""
    return {L(q, lang)[0]: (p['url'] if q is p['gazda'] else f"{p['url']}#{L(q, lang)[0]}") for p in pagini(dom, lang) for q in ([p['gazda']] if p['gazda'] else []) + p['intrebari']}

def lateral(dom, lang, ps, cur):
    out = [f'<aside class="qa-side" id="qa-side" aria-label="{TXT[lang]["cup"]}">', f'<h2>{e(REG["_meta"]["domenii"][dom])}</h2>']
    for p in ps:
        out.append(f'<a href="{p["url"]}"{" aria-current=" + chr(34) + "page" + chr(34) if p is cur else ""}>{e(p["meniu"])}</a>')
    return ''.join(out) + '</aside>'

def raspuns(q, lang, h):
    slug, qq, a = L(q, lang)
    lo = q.get('link_oferta') if lang == 'ro' else None
    src = q.get('sursa', '')
    extra = f'<p>{e(lo["intro"])} Vedeți <a href="{e(lo["url"])}">{e(lo["text"])}</a>.</p>' if lo else ''
    extra += ''.join(f'<h{h + 1}>{e(sq)}</h{h + 1}>{para(sa)}' for sq, sa in secundare(q, lang))
    if src.startswith('https://aiventure.ro/blog/'):
        extra += f'<p class="qa-src"><a href="{e(src)}">{TXT[lang]["det"]} →</a></p>'
    elif src and not src.startswith('https://aiventure.ro/'):
        extra += f'<p class="qa-src">{TXT[lang]["src"]}: <a href="{e(src)}" rel="noopener">{e(src.replace("https://", ""))}</a></p>'
    return f'<h{h} id="{slug}">{e(qq)}</h{h}>{para(a)}{extra}'

def intreb_ld(q, lang):
    _, qq, a = L(q, lang)
    return [{"@type": "Question", "name": qq, "acceptedAnswer": {"@type": "Answer", "text": plain(a)}}] + sec_ld(q, lang)

def scurt(t):
    return t[:155].rsplit(' ', 1)[0] + '…' if len(t) > 158 else t

def construieste(dom, lang):
    T, label = TXT[lang], REG['_meta']['domenii'][dom]
    ps = pagini(dom, lang)
    are_en = bool(intrebari(dom, 'en')); altl = 'en' if lang == 'ro' else 'ro'
    ap = pagini(dom, altl) if are_en else []
    base = ROOT / T['base'].format(dom).strip('/')
    antet, subsol = (HEADER, FOOTER + SCRIPT) if lang == 'ro' else (EN_HEADER, EN_FOOTER)
    written, cuprins = [], T['base'].format(dom)
    for i, p in enumerate(ps):
        g, url, este_index = p['gazda'], SITE + p['url'], p['url'] == cuprins
        toate = ([g] if g else []) + p['intrebari']
        d = max((q.get('data_modificare') or q['data'] for q in toate), default='')
        dd = min(q['data'] for q in toate)
        s = SERV.get((g or {}).get('serviciu', 'GEO-05' if dom == 'aeo' else 'GEO-01'), SERV['GEO-01'])
        crumb = T['home'] + ([] if este_index else [(label, cuprins)]) + [(p['titlu'], p['url'])]
        desc = (g.get('descriere') if g and lang == 'ro' else None) or p['desc'] or scurt(plain(L(g, lang)[2]) if g else p['intro'])
        w = {"@type": "WebPage", "@id": url + '#webpage', "url": url, "name": p['titlu'], "inLanguage": "ro-RO" if lang == 'ro' else "en",
             "isPartOf": {"@id": "https://aiventure.ro/#website"}, "publisher": {"@id": ORG},
             "author": {"@type": "Person", "name": "Dan Ionescu", "url": "https://aiventure.ro/autor/dan-ionescu/"},
             **date_pagina({'data': dd, 'data_modificare': d}), "isAccessibleForFree": True, **(citation_ld(g) if g and lang == 'ro' else {})}
        kw = g.get('cuvinte_cheie') if g and lang == 'ro' else None
        if kw: w['keywords'] = ', '.join(kw)
        ld = {"@context": "https://schema.org", "@graph": [w, {"@type": "FAQPage", "@id": url + '#faq', "mainEntity": [x for q in toate for x in intreb_ld(q, lang)]}, bc_ld(crumb)]}
        pv, nx = (ps[i - 1] if i else None), (ps[i + 1] if i < len(ps) - 1 else None)
        nav = '' if len(ps) < 2 else '<div class="qa-nav">' + (f'<a class="btn qa-prev" href="{pv["url"]}">{T["prev"]}</a>' if pv else '<span></span>') + (f'<a class="btn btn-primary" href="{nx["url"]}">{T["next"]}</a>' if nx else '') + '</div>'
        if g:
            ro_g = lang == 'ro'
            lo = g.get('link_oferta') if ro_g else None
            oferta = f'<p class="qa-oferta">{e(lo["intro"])} Vedeți <a href="{e(lo["url"])}">{e(lo["text"])}</a>.</p>' if lo else ''
            sus = (g.get('primul_ecran', '') if ro_g else '') + oferta
            corp = para(L(g, lang)[2]) + (ghid_html(g) if ro_g else '') + sec_html(g, lang) + (f'<h2>{T["alte"]}</h2>' + ''.join(raspuns(q, lang, 3) for q in p['intrebari']) if p['intrebari'] else '') + (surse_html(g) + autor_html(g) if ro_g else '')
        else:
            sus = ''
            corp = f'<p>{e(p["intro"])}</p><h2>{T["toc"]}</h2><ul>' + ''.join(f'<li><a href="#{L(q, lang)[0]}">{e(L(q, lang)[1])}</a></li>' for q in p['intrebari']) + '</ul>' + ''.join(raspuns(q, lang, 2) for q in p['intrebari'])
        if lang == 'ro':
            cta = f'<a class="btn btn-primary" href="/servicii-geo/?serviciu={s["id"][-2:]}&amp;utm_source=intrebari&amp;utm_medium=ghid&amp;utm_campaign={dom}#cerere">{e(s.get("alternate") or s["nume"])} · {s.get("pret_lei")} lei*</a>'
        else:
            cta = f'<a class="btn btn-primary" href="/en/geo-services/?service={s["id"][-2:]}&amp;utm_source=questions&amp;utm_medium=guide&amp;utm_campaign={dom}-en#request">Professional GEO check · {eur(SERV["GEO-01"]["pret_lei"])}*</a>'
        sup = f'{e(label)} · ' + T['pag'].format(i + 1, len(ps)) if len(ps) > 1 else e(label)
        body = antet + crumbs(crumb) + '<div class="qa">' + lateral(dom, lang, ps, p) + f'<main class="qa-main"><div class="eyebrow">{sup}</div><h1>{e(p["titlu"])}</h1>{sus}<div class="qa-ans">{corp}</div>{nav}' + \
            f'<div class="qa-cta"><div>{T["cta"]}</div>{cta}</div><p class="qa-vat">{T["vat"]}</p></main></div>' + chat(dom, False, lang) + subsol + '<script src="/assets/site.js"></script>\n</body></html>\n'
        alturl = SITE + ap[i]['url'] if ap else None
        f = ROOT / p['url'].strip('/') / 'index.html'
        f.parent.mkdir(parents=True, exist_ok=True)
        titlu = (g.get('titlu_seo') if g and lang == 'ro' else None) or p['titlu']
        f.write_text(head(f'{titlu} | AiVenture', desc, url, 'index, follow, max-snippet:-1', ld, kw, lang, alturl) + body)
        written.append(f)
    nq, H = sum(len(p['intrebari']) + bool(p['gazda']) for p in ps), harta(dom, lang)
    if not any(p['url'] == cuprins for p in ps):   # cuprinsul domeniului
        url = SITE + cuprins
        crumb = T['home'] + [(label, cuprins)]
        if lang == 'ro':
            nt = f'{nq} de' if nq % 100 >= 20 or nq % 100 == 0 else str(nq)
            title, desc = f'{label}: {nt} întrebări și răspunsuri pentru firme din România', f'Ghidul {label} AiVenture: {nt} întrebări și răspunsuri despre cum este găsită, citată și recomandată o firmă de ChatGPT, Gemini, Perplexity și Google AI.'
            intro = f'<p>{len(ps)} pagini, scrise de Dan Ionescu și publicate de AiVenture S.R.L. Începeți cu întrebarea care vă doare.</p>'
            final = '<p>Întrebarea dumneavoastră nu e aici? Scrieți-ne pe <a href="https://wa.me/40737123540">WhatsApp</a> (+40 737 123 540) și o adăugăm în ghid.</p><p>Căutați un furnizor? Vedeți <a href="/agentie-geo-romania/">cum alegeți o agenție GEO în România</a>.</p>'
        else:
            title, desc = f'{label}: {nq} questions and answers on being found by AI', f'The AiVenture {label} guide: {nq} questions and answers on how a company is found, cited and recommended by ChatGPT, Gemini, Perplexity and Google AI.'
            intro = f'<p>{len(ps)} pages, written by Dan Ionescu and published by AiVenture S.R.L.</p>'
            final = '<p>Your question is not here? Message us on <a href="https://wa.me/40737123540">WhatsApp</a> (+40 737 123 540) and we will add it to the guide.</p>'
        lista = ''.join(f'<h2><a href="{p["url"]}">{e(p["titlu"])}</a></h2><ul>' + ''.join(f'<li><a href="{H[L(q, lang)[0]]}">{e(L(q, lang)[1])}</a></li>' for q in p['intrebari']) + '</ul>' for p in ps)
        ld = {"@context": "https://schema.org", "@graph": [{"@type": "CollectionPage", "@id": url + '#webpage', "url": url, "name": title, "inLanguage": "ro-RO" if lang == 'ro' else "en",
              "isPartOf": {"@id": "https://aiventure.ro/#website"}, "publisher": {"@id": ORG},
              "mainEntity": {"@type": "ItemList", "numberOfItems": len(ps), "itemListElement": [{"@type": "ListItem", "position": k + 1, "name": p['titlu'], "url": SITE + p['url']} for k, p in enumerate(ps)]}}, bc_ld(crumb)]}
        body = antet + crumbs(crumb) + '<div class="qa">' + lateral(dom, lang, ps, None) + f'<main class="qa-main"><h1>{e(title)}</h1><div class="qa-ans">{intro}{lista}{final}</div></main></div>' + chat(dom, True, lang) + subsol + '<script src="/assets/site.js"></script>\n</body></html>\n'
        (base / 'index.html').write_text(head(title + ' | AiVenture', desc, url, 'index, follow, max-snippet:-1', ld, None, lang, SITE + TXT[altl]['base'].format(dom) if are_en else None) + body)
        written.append(base / 'index.html')
    (base / 'index.json').write_text(json.dumps({'domeniu': dom, 'capitole': [[k, v] for k, v in sorted(REG['_meta']['capitole' if lang == 'ro' else 'capitole_en'][dom].items())], 'intrebari': [
        {'slug': L(q, lang)[0], 'url': H[L(q, lang)[0]], 'q': L(q, lang)[1], 'a': L(q, lang)[2], 'c': q['capitol']} for q in intrebari(dom, lang) if q.get('publicat')]}, ensure_ascii=False))
    for d in base.iterdir():   # paginile vechi, una pe întrebare, dispar; adresele lor trec în redirecționări
        if d.is_dir() and d / 'index.html' not in written:
            shutil.rmtree(d)
    return written

def redirectionari():
    R = {}
    for dom in REG['_meta']['domenii']:
        for lang in ('ro', 'en'):
            for slug, tinta in harta(dom, lang).items():
                veche = f"{TXT[lang]['base'].format(dom)}{slug}"
                if tinta != veche + '/':
                    R[veche + '/'] = R[veche] = tinta
    (ROOT / 'functions/_lib/redirects-intrebari.js').write_text('// Generat de scripts/intrebari.py din data/intrebari.json. Nu se editează manual.\nexport default ' + json.dumps(R, ensure_ascii=False, indent=0) + ';\n')
    return len(R) // 2

if __name__ == '__main__':
    n = sum(len(construieste(dom, lang)) for dom in REG['_meta']['domenii'] for lang in ('ro', 'en') if intrebari(dom, lang))
    print(n, 'pagini generate,', redirectionari(), 'adrese vechi redirecționate')
