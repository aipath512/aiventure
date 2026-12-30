#!/usr/bin/env python3
"""Paginile în engleză traduse din cele românești — AiVenture (v1.1 · 2026-12-20: linkuri relative, date JSON și scripturi traduse).
Ia pagina românească, înlocuiește fiecare text vizibil cu traducerea din data/en-pages.json (dicționar RO → EN),
mută linkurile interne pe paginile EN existente, pune lang="en", canonical, hreflang ro↔en și un JSON-LD în engleză.
Un text nou din pagina românească, care nu e încă în dicționar, rămâne în română până se adaugă traducerea.
Scrie și legătura hreflang „en” în pagina românească pereche."""
import json, re, pathlib
from bs4 import BeautifulSoup, Comment

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://aiventure.ro'
D = json.loads((ROOT / 'data/en-pages.json').read_text())
# descrieri scurtate (≤ 158 caractere) pentru meta description / og / twitter, când traducerea completă e prea lungă
SHORT = json.loads((ROOT / 'data/en-descriptions-short.json').read_text())
# v1.1 (20.12.2026): înlocuiri în scripturile inline ale unor pagini (etichete afișate de JavaScript), pe pagina EN
_SF = ROOT / 'data/en-scripts.json'
SCRIPTS = json.loads(_SF.read_text()) if _SF.exists() else {}
# câmpuri din datele JSON ale paginii care sunt folosite de cod (filtre), nu doar afișate: rămân în română, cu o copie _en pentru afișare
KEEP_FIELDS = {'id', 'url', 'brand', 'firma', 'cui', 'motoare', 'f', 'data_colectarii', 'pret_public', 'tip', 'care'}


def tr_data(o, key=None):
    if isinstance(o, dict):
        out = {}
        for k, v in o.items():
            if k in KEEP_FIELDS:
                out[k] = v
                if k in ('pret_public', 'tip') and isinstance(v, str):
                    out[k + '_en'] = D.get(norm(v), v)
            else:
                out[k] = tr_data(v, k)
        return out
    if isinstance(o, list):
        return [tr_data(x, key) for x in o]
    if isinstance(o, str):
        return D.get(norm(o), o)
    return o


def rel(h, ro):
    """Linkurile relative (fișierele paginii românești: article.txt, raport.pdf, .ots…) trimit la folderul paginii RO."""
    if not h or h.startswith(('/', '#', '?', 'http:', 'https:', 'mailto:', 'tel:', 'data:', 'javascript:', '{', '$', "'")):
        return h
    return '/' + (ro + '/' if ro else '') + h
PAGES = {  # pagina RO → pagina EN
    'geo': 'en/geo', 'seo': 'en/seo', 'aeo': 'en/aeo', 'aio': 'en/aio',
    'produse': 'en/products', 'produse/3webobs': 'en/products/3webobs', 'produse/ai-lens': 'en/products/ai-lens',
    'produse/ai-ready-edge': 'en/products/ai-ready-edge', 'produse/ai-ready-injector': 'en/products/ai-ready-injector',
    'produse/company-intelligence': 'en/products/company-intelligence', 'produse/eu-ai-act-ready': 'en/products/eu-ai-act-ready',
    'solutii': 'en/solutions', 'solutii/a2a': 'en/solutions/a2a', 'solutii/agent-ready': 'en/solutions/agent-ready',
    'solutii/ai-audit': 'en/solutions/ai-audit', 'solutii/ai-edge': 'en/solutions/ai-edge', 'solutii/ai-lens': 'en/solutions/ai-lens',
    # tranșa 3 (13.12.2026)
    '': 'en', 'wao': 'en/wao', 'strategie': 'en/strategy', 'viziune': 'en/vision', 'three-webs': 'en/three-webs', 'tehnologie': 'en/technology',
    'niveluri': 'en/levels', 'rezultate': 'en/results', 'servicii-geo/barometrul-geo': 'en/geo-services/geo-barometer',
    'rapoarte': 'en/reports', 'rapoarte/ecbtax-3webobs-2026-11-23': 'en/reports/ecbtax-3webobs-2026-11-23',
    'rapoarte/ecbtax-ai-lens-2026-09-10': 'en/reports/ecbtax-ai-lens-2026-09-10', 'rapoarte/ecbtax-verificare-tehnica-ai-2026-11-23': 'en/reports/ecbtax-ai-technical-check-2026-11-23',
    'exemple': 'en/examples', 'exemple/ecbtax-inainte': 'en/examples/ecbtax-before', 'exemple/instalatii-apa-calda': 'en/examples/plumbing-no-hot-water',
    'exemple/service-auto': 'en/examples/car-service', 'exemple/unde-pierd-clienti-google': 'en/examples/where-companies-lose-customers-on-google',
    'cum': 'en/how', 'cum/a2a': 'en/how/a2a', 'cum/actiune': 'en/how/action', 'cum/descoperire': 'en/how/discovery', 'cum/intelegere': 'en/how/understanding',
    'de-ce-ai': 'en/why-ai', 'de-ce-acum': 'en/why-now',
    # tranșa 4 (13.12.2026): articolele de blog netraduse și paginile mici
    'blog/ai-signals-perplexity-taxonomy-versioning': 'en/blog/ai-signals-perplexity-taxonomy-versioning',
    'blog/aio-ai-optimization-26-signals': 'en/blog/aio-ai-optimization-26-signals',
    'blog/aio-inter-ai-daily-before-after': 'en/blog/aio-inter-ai-daily-before-after',
    'blog/audit-aio-aiventure-ce-functioneaza-ce-corectam': 'en/blog/audit-aio-aiventure-ce-functioneaza-ce-corectam',
    'blog/blog-ai-knowledge-corpus': 'en/blog/blog-ai-knowledge-corpus',
    'blog/geo-economics': 'en/blog/geo-economics',
    'blog/cat-costa-seo-aeo-geo-serviciile-ai': 'en/blog/cat-costa-seo-aeo-geo-serviciile-ai',
    'blog/ce-face-aiventure-diferit-control-loop-crestere-digitala': 'en/blog/ce-face-aiventure-diferit-control-loop-crestere-digitala',
    'blog/ce-inseamna-aio-assessment-98-08-100': 'en/blog/ce-inseamna-aio-assessment-98-08-100',
    'blog/ce-inseamna-geo-readiness-100-100': 'en/blog/ce-inseamna-geo-readiness-100-100',
    'blog/cine-cumpara-de-la-firma-ta-in-era-ai-umani-agentii': 'en/blog/cine-cumpara-de-la-firma-ta-in-era-ai-umani-agentii',
    'blog/contabil-gasit-de-ai-intentii-vs-cuvinte-cheie': 'en/blog/contabil-gasit-de-ai-intentii-vs-cuvinte-cheie',
    'blog/cum-ajunge-site-ul-firmei-in-google-si-ai': 'en/blog/cum-ajunge-site-ul-firmei-in-google-si-ai',
    'blog/cum-interpretezi-corect-scorul-audit-ai': 'en/blog/cum-interpretezi-corect-scorul-audit-ai',
    'blog/cum-se-calculeaza-scorul-geo-audit-ai': 'en/blog/cum-se-calculeaza-scorul-geo-audit-ai',
    'blog/de-la-chatbot-simplu-vs-top-cum-alegi-nivel-potrivit-de-ai': 'en/blog/de-la-chatbot-simplu-vs-top-cum-alegi-nivel-potrivit-de-ai',
    'blog/geo-gold-readiness-92-98-100-verified': 'en/blog/geo-gold-readiness-92-98-100-verified',
    'blog/geo-princeton-cum-creste-vizibilitatea-in-raspunsuri-ai': 'en/blog/geo-princeton-cum-creste-vizibilitatea-in-raspunsuri-ai',
    'blog/implementare-web-ai-firma': 'en/blog/implementare-web-ai-firma',
    'blog/instrumente-externe-audit-aeo-geo-aio-ai-seo': 'en/blog/instrumente-externe-audit-aeo-geo-aio-ai-seo',
    'blog/masurare-vizibilitate-ai-ghid': 'en/blog/masurare-vizibilitate-ai-ghid',
    'blog/prima-verificare-aio-chatgpt-aiventure-ro': 'en/blog/prima-verificare-aio-chatgpt-aiventure-ro',
    'blog/prompt-a2a-audit-aio-live-26-semne': 'en/blog/prompt-a2a-audit-aio-live-26-semne',
    'blog/search-console-masoara-vizibilitatea-in-ai-1-dec-2026': 'en/blog/search-console-masoara-vizibilitatea-in-ai-1-dec-2026',
    'blog/seo-pentru-ai-firma-recomandata-de-chatgpt': 'en/blog/seo-pentru-ai-firma-recomandata-de-chatgpt',
    'blog/servicii-bugete-orientative-agent-ai': 'en/blog/servicii-bugete-orientative-agent-ai',
    'blog/serviciu-b2b-agent-ready': 'en/blog/serviciu-b2b-agent-ready',
    'blog/site-gasit-in-google-si-in-ai': 'en/blog/site-gasit-in-google-si-in-ai',
    'blog/test-repetabil-vizibilitate-ai': 'en/blog/test-repetabil-vizibilitate-ai',
    'autor/dan-ionescu': 'en/author/dan-ionescu',
    'presa': 'en/press',
    'contabili': 'en/accountants',
    'automatizari': 'en/automation',
    'intentii': 'en/intents',
    'ai-signals': 'en/ai-signals',
    'ai-key-maker': 'en/ai-key-maker',
    'bot96': 'en/bot96',
}
LINKS = {('/' + k + '/' if k else '/'): '/' + v + '/' for k, v in PAGES.items()}
LINKS.update({'/': '/en/', '/servicii-geo/': '/en/geo-services/', '/contact/': '/en/contact/', '/despre/': '/en/about/',
              '/intrebari/geo/': '/en/questions/geo/', '/intrebari/': '/en/questions/geo/', '/studii-de-caz/': '/en/case-studies/',
              '/audit/': '/en/geo-services/', '/blog/': '/en/blog/'})
CHECK = '/en/geo-services/?service=00#request'


def norm(t):
    return re.sub(r'\s+', ' ', t).strip()


def tr(t):
    n = norm(t)
    if n in D:
        lead = ' ' if t[:1].isspace() else ''
        tail = ' ' if t[-1:].isspace() else ''
        return lead + D[n] + tail
    return None


def link(h):
    if not h or not h.startswith('/') or h.startswith('//'):
        return h
    path, _, frag = h.partition('#')
    path, _, q = path.partition('?')
    if path in ('/', '/audit/') and frag in ('verifica', 'cerere', 'audit', '') and (frag or path == '/audit/'):
        return CHECK
    if path in LINKS:
        return LINKS[path] + (('?' + q) if q else '') + (('#' + frag) if frag else '')
    return h


def build(ro, en):
    rofile = ROOT / ro / 'index.html' if ro else ROOT / 'index.html'
    src = rofile.read_text()
    s = BeautifulSoup(src, 'lxml')
    ro_url, en_url = (f'{SITE}/{ro}/' if ro else f'{SITE}/'), f'{SITE}/{en}/'
    for el in s.find_all(string=True):
        if isinstance(el, Comment) or el.parent.name in ('script', 'style', 'noscript'):
            continue
        t = tr(str(el))
        if t is not None:
            el.replace_with(t)
    for tag in s.find_all(True):
        for a in ('alt', 'title', 'aria-label', 'placeholder'):
            v = tag.get(a)
            if isinstance(v, str) and norm(v) in D:
                tag[a] = D[norm(v)]
        if tag.name == 'meta' and tag.get('content') and norm(tag['content']) in D:
            tag['content'] = D[norm(tag['content'])]
        if tag.name == 'meta' and tag.get('content') in SHORT and (tag.get('name') in ('description', 'twitter:description') or tag.get('property') == 'og:description'):
            tag['content'] = SHORT[tag['content']]
        if tag.name == 'a' and tag.get('href'):
            tag['href'] = link(rel(tag['href'], ro))
        for a in ('src', 'href'):
            if tag.name in ('img', 'source', 'link', 'iframe') and isinstance(tag.get(a), str):
                tag[a] = rel(tag[a], ro)
    # pe paginile EN prețurile sunt deja în euro: scoatem comutatorul LEI / EURO și legătura prețurilor cu el
    for v in s.select('#valuta'):
        v.decompose()
    for t in s.select('[data-lei]'):
        del t['data-lei']
    s.html['lang'] = 'en'
    for l in s.find_all('link', rel='alternate'):
        if l.get('hreflang'):
            l.decompose()
    for m in s.find_all('meta', property='og:locale'):
        m['content'] = 'en_GB'
    for m in s.find_all('meta', property='og:url'):
        m['content'] = en_url
    can = s.find('link', rel='canonical')
    if not can:
        can = s.new_tag('link', rel='canonical'); s.head.append(can)
    can['href'] = en_url
    for lang, url in (('ro', ro_url), ('en', en_url), ('x-default', ro_url)):
        l = s.new_tag('link', rel='alternate', hreflang=lang, href=url); can.insert_after(l)
    if not ro:  # prima pagină are și versiunea franceză
        l = s.new_tag('link', rel='alternate', hreflang='fr', href=f'{SITE}/fr/'); can.insert_after(l)
    for sc in s.find_all('script', type='application/json'):
        try:
            sc.string = json.dumps(tr_data(json.loads(sc.string or '')), ensure_ascii=False, indent=1)
        except ValueError:
            pass
    for sc in s.find_all('script', type='application/ld+json'):
        sc.decompose()
    title = norm(s.title.string) if s.title and s.title.string else 'AiVenture'
    dm = s.find('meta', attrs={'name': 'description'})
    ld = {"@context": "https://schema.org", "@type": "WebPage", "@id": en_url + '#webpage', "url": en_url, "name": title,
          "description": dm['content'] if dm else '', "inLanguage": "en", "isPartOf": {"@id": f"{SITE}/#website"},
          "publisher": {"@id": "https://aiventure.ro/#organization"}, "translationOfWork": {"@id": ro_url + '#webpage'}}
    j = s.new_tag('script', type='application/ld+json'); j.string = json.dumps(ld, ensure_ascii=False); s.head.append(j)
    out = ROOT / en / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    html_out = str(s).replace('<!DOCTYPE html>', '', 1).lstrip()
    for a, b in SCRIPTS.get(en, []):
        html_out = html_out.replace(a, b)
    # scripturi inline: textele vizibile și un meniu care poate lipsi pe paginile EN (antetul e pus de middleware)
    for a, b in (("menu.addEventListener('click'", "if(menu)menu.addEventListener('click'"),
                 ("panel.querySelectorAll('a').forEach(", "if(panel)panel.querySelectorAll('a').forEach("),
                 ("if(e.key==='Escape'){panel.classList", "if(e.key==='Escape'&&panel){panel.classList"),
                 ("'Închide meniul'", "'Close the menu'"),
                 ("'Deschide meniul'", "'Open the menu'"), ("'Mod întunecat'", "'Dark mode'"), ("'Mod luminos'", "'Light mode'"), ("'Versiunea în această limbă este în pregătire. Disponibil acum: română.'", "'This language version is in preparation. Available now: English and Romanian.'")):
        html_out = html_out.replace(a, b)
    # const x=document.querySelector('#id');x.addEventListener(…) → cu verificare, pentru elementele de antet înlocuite de middleware
    html_out = re.sub(r"const (\w+)=document\.querySelector\('(#[\w-]+)'\);\1\.addEventListener\(",
                      r"const \1=document.querySelector('\2');if(\1)\1.addEventListener(", html_out)
    html_out = re.sub(r"document\.querySelector\('(#[\w-]+)'\)\.addEventListener\(",
                      r"(document.querySelector('\1')||{addEventListener(){}}).addEventListener(", html_out)
    out.write_text('<!DOCTYPE html>\n' + html_out)
    # pagina RO: legătura hreflang spre EN
    if f'hreflang="en" href="{en_url}"' not in src:
        src2 = re.sub(r'<link[^>]+hreflang="(ro|en|x-default)"[^>]*>\s*', '', src)
        tag = f'<link rel="alternate" hreflang="ro" href="{ro_url}"><link rel="alternate" hreflang="en" href="{en_url}"><link rel="alternate" hreflang="x-default" href="{ro_url}">'
        rofile.write_text(src2.replace('</head>', tag + '\n</head>', 1))
    left = [norm(x) for x in s.body.find_all(string=True) if not isinstance(x, Comment) and x.parent.name not in ('script', 'style')
            and re.search(r'[ăâîșțĂÂÎȘȚ]', x)]
    return left


if __name__ == '__main__':
    for ro, en in PAGES.items():
        if not (ROOT / ro / 'index.html' if ro else ROOT / 'index.html').exists():
            print(en, 'sărit: pagina RO nu mai există (redirecționată)')
            continue
        left = build(ro, en)
        print(en, 'rămas în română:', len(left), left[:3])
