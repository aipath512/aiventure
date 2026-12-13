#!/usr/bin/env python3
"""Paginile în engleză traduse din cele românești — AiVenture (v1.0 · 2026-12-13).
Ia pagina românească, înlocuiește fiecare text vizibil cu traducerea din data/en-pages.json (dicționar RO → EN),
mută linkurile interne pe paginile EN existente, pune lang="en", canonical, hreflang ro↔en și un JSON-LD în engleză.
Un text nou din pagina românească, care nu e încă în dicționar, rămâne în română până se adaugă traducerea.
Scrie și legătura hreflang „en” în pagina românească pereche."""
import json, re, pathlib
from bs4 import BeautifulSoup, Comment

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://aiventure.ro'
D = json.loads((ROOT / 'data/en-pages.json').read_text())
PAGES = {  # pagina RO → pagina EN
    'geo': 'en/geo', 'seo': 'en/seo', 'aeo': 'en/aeo', 'aio': 'en/aio',
    'produse': 'en/products', 'produse/3webobs': 'en/products/3webobs', 'produse/ai-lens': 'en/products/ai-lens',
    'produse/ai-ready-edge': 'en/products/ai-ready-edge', 'produse/ai-ready-injector': 'en/products/ai-ready-injector',
    'produse/company-intelligence': 'en/products/company-intelligence', 'produse/eu-ai-act-ready': 'en/products/eu-ai-act-ready',
    'solutii': 'en/solutions', 'solutii/a2a': 'en/solutions/a2a', 'solutii/agent-ready': 'en/solutions/agent-ready',
    'solutii/ai-audit': 'en/solutions/ai-audit', 'solutii/ai-edge': 'en/solutions/ai-edge', 'solutii/ai-lens': 'en/solutions/ai-lens',
}
LINKS = {'/' + k + '/': '/' + v + '/' for k, v in PAGES.items()}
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
    if path in ('/', '/audit/') and frag in ('verifica', 'cerere', '') and (frag or path == '/audit/'):
        return CHECK
    if path in LINKS:
        return LINKS[path] + (('?' + q) if q else '') + (('#' + frag) if frag else '')
    return h


def build(ro, en):
    src = (ROOT / ro / 'index.html').read_text()
    s = BeautifulSoup(src, 'lxml')
    ro_url, en_url = f'{SITE}/{ro}/', f'{SITE}/{en}/'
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
        if tag.name == 'a' and tag.get('href'):
            tag['href'] = link(tag['href'])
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
    for sc in s.find_all('script', type='application/ld+json'):
        sc.decompose()
    title = norm(s.title.string) if s.title and s.title.string else 'AiVenture'
    dm = s.find('meta', attrs={'name': 'description'})
    ld = {"@context": "https://schema.org", "@type": "WebPage", "@id": en_url + '#webpage', "url": en_url, "name": title,
          "description": dm['content'] if dm else '', "inLanguage": "en", "isPartOf": {"@id": f"{SITE}/#website"},
          "publisher": {"@id": "https://5thelement.ai/#organization"}, "translationOfWork": {"@id": ro_url + '#webpage'}}
    j = s.new_tag('script', type='application/ld+json'); j.string = json.dumps(ld, ensure_ascii=False); s.head.append(j)
    out = ROOT / en / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('<!DOCTYPE html>\n' + str(s).replace('<!DOCTYPE html>', '', 1).lstrip())
    # pagina RO: legătura hreflang spre EN
    if f'hreflang="en" href="{en_url}"' not in src:
        src2 = re.sub(r'<link[^>]+hreflang="(ro|en|x-default)"[^>]*>\s*', '', src)
        tag = f'<link rel="alternate" hreflang="ro" href="{ro_url}"><link rel="alternate" hreflang="en" href="{en_url}"><link rel="alternate" hreflang="x-default" href="{ro_url}">'
        (ROOT / ro / 'index.html').write_text(src2.replace('</head>', tag + '\n</head>', 1))
    left = [norm(x) for x in s.body.find_all(string=True) if not isinstance(x, Comment) and x.parent.name not in ('script', 'style')
            and re.search(r'[ăâîșțĂÂÎȘȚ]', x)]
    return left


if __name__ == '__main__':
    for ro, en in PAGES.items():
        left = build(ro, en)
        print(en, 'rămas în română:', len(left), left[:3])
