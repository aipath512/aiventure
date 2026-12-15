#!/usr/bin/env python3
"""Audit temporal JSON-LD properties in source HTML and optionally every sitemap URL."""
import argparse, concurrent.futures, datetime as dt, json, pathlib, re, urllib.request, xml.etree.ElementTree as ET
from html.parser import HTMLParser
ROOT = pathlib.Path(__file__).resolve().parents[1]
FIELDS = ('dateModified', 'dateCreated', 'datePublished')
STRICT = {'ProfilePage','Article','BlogPosting','NewsArticle','TechArticle','ScholarlyArticle'}
DATE = re.compile(r'\d{4}-\d{2}-\d{2}')
STAMP = re.compile(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})')
class Parser(HTMLParser):
    def __init__(self):
        super().__init__(); self.active=False; self.buf=[]; self.blocks=[]
    def handle_starttag(self, tag, attrs):
        if tag=='script' and dict(attrs).get('type','').lower()=='application/ld+json':
            self.active=True; self.buf=[]
    def handle_data(self, data):
        if self.active: self.buf.append(data)
    def handle_endtag(self, tag):
        if tag=='script' and self.active:
            self.blocks.append(''.join(self.buf)); self.active=False
def valid(value, strict):
    if not isinstance(value,str): return False
    try:
        if STAMP.fullmatch(value):
            dt.datetime.fromisoformat(value.replace('Z','+00:00')); return True
        if not strict and DATE.fullmatch(value):
            dt.date.fromisoformat(value); return True
    except ValueError: pass
    return False
def audit(name, html):
    p=Parser(); p.feed(html); issues=[]; profiles=0; fields=0
    def walk(n):
        nonlocal profiles,fields
        if isinstance(n,list):
            for x in n: walk(x)
        elif isinstance(n,dict):
            types=n.get('@type',[]); types=[types] if isinstance(types,str) else types
            types={str(t).rsplit('/',1)[-1].rsplit(':',1)[-1] for t in (types or [])}
            if 'ProfilePage' in types: profiles+=1
            for k in FIELDS:
                if k in n:
                    fields+=1
                    if not valid(n[k], bool(types & STRICT) and (k!='dateCreated' or 'ProfilePage' in types)):
                        issues.append({'type':sorted(types),'field':k,'value':n[k]})
            for v in n.values(): walk(v)
    for block in p.blocks:
        try: walk(json.loads(block))
        except (ValueError,TypeError) as e: issues.append({'parse_error':str(e)})
    return {'page':name,'profiles':profiles,'fields':fields,'issues':issues}
def fetch(url):
    req=urllib.request.Request(url,headers={'User-Agent':'AiVenture-Schema-Date-Audit/1.0'})
    with urllib.request.urlopen(req,timeout=25) as r:
        if 'html' not in r.headers.get('Content-Type','').lower(): raise ValueError('not HTML')
        return r.read().decode('utf-8','replace')
def live(url):
    try: return audit(url,fetch(url))
    except Exception as e: return {'page':url,'profiles':0,'fields':0,'issues':[{'fetch_error':str(e)}]}
def main():
    a=argparse.ArgumentParser(); a.add_argument('--live',action='store_true'); a.add_argument('--output',default='schema-dates-report.json'); args=a.parse_args()
    if args.live:
        sitemap=ET.fromstring(fetch_xml())
        urls=list(dict.fromkeys(x.text for x in sitemap.findall('.//{*}loc') if x.text and x.text.startswith('https://aiventure.ro/')))
        if not urls: raise RuntimeError('No sitemap URLs')
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool: results=list(pool.map(live,urls))
    else:
        results=[audit(str(p.relative_to(ROOT)),p.read_text(encoding='utf-8')) for p in sorted(ROOT.rglob('*.html')) if not any(x in ('.git','node_modules') for x in p.parts)]
    report={'mode':'live' if args.live else 'source','pages':len(results),'profile_pages':[r['page'] for r in results if r['profiles']],'fields':sum(r['fields'] for r in results),'failed_pages':sum(bool(r['issues']) for r in results),'results':results}
    pathlib.Path(args.output).write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(json.dumps({k:v for k,v in report.items() if k!='results'},ensure_ascii=False))
    return int(bool(report['failed_pages']) or not results)
def fetch_xml():
    with urllib.request.urlopen('https://aiventure.ro/sitemap.xml',timeout=25) as r: return r.read()
if __name__=='__main__': raise SystemExit(main())
