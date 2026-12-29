#!/usr/bin/env python3
"""Audit temporal JSON-LD properties in source HTML and every published sitemap URL."""
import argparse, concurrent.futures, datetime as dt, json, pathlib, re, urllib.request, xml.etree.ElementTree as ET
from html.parser import HTMLParser
ROOT = pathlib.Path(__file__).resolve().parents[1]
FIELDS = ('dateModified', 'dateCreated', 'datePublished')
ARTICLE_TYPES = {'ProfilePage','Article','BlogPosting','NewsArticle','TechArticle','ScholarlyArticle'}
DATE = re.compile(r'\d{4}-\d{2}-\d{2}')
STAMP = re.compile(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?')
PARTIAL = re.compile(r'\d{4}(?:-\d{2})?')
HEADERS = {'User-Agent':'AiVenture-Schema-Date-Audit/1.1 (+https://aiventure.ro/)', 'Accept':'text/html,application/xhtml+xml,application/xml,text/xml;q=0.9,*/*;q=0.5'}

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

def precision(value):
    """Date and DateTime are valid Schema.org ranges; do not fabricate precision."""
    if not isinstance(value, str): return None
    try:
        if STAMP.fullmatch(value):
            if re.search(r'[+-]\d{2}:\d{2}$', value):
                hh, mm = map(int, value[-5:].split(':'))
                if hh > 23 or mm > 59: return None
            parsed = dt.datetime.fromisoformat(value.replace('Z','+00:00'))
            return 'datetime' if parsed.tzinfo is not None else 'datetime_no_timezone'
        if DATE.fullmatch(value):
            dt.date.fromisoformat(value)
            return 'date'
        if PARTIAL.fullmatch(value):
            dt.date(int(value[:4]), int(value[5:7]) if len(value)==7 else 1, 1)
            return 'reduced_date'
    except ValueError: pass
    return None

def audit(name, html):
    p=Parser(); p.feed(html); issues=[]; warnings=[]; profiles=0; fields=0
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
                    kind=precision(n[k])
                    item={'type':sorted(types),'field':k,'value':n[k]}
                    if kind is None:
                        issues.append({**item,'reason':'invalid_date_or_datetime'})
                    elif kind == 'reduced_date':
                        warnings.append({**item,'reason':'reduced_precision_verify_source_if_available'})
                    elif kind == 'datetime_no_timezone':
                        warnings.append({**item,'reason':'timezone_not_specified'})
                    elif kind == 'date' and types & ARTICLE_TYPES:
                        warnings.append({**item,'reason':'date_valid_time_and_timezone_recommended_if_known'})
            for v in n.values(): walk(v)
    for block in p.blocks:
        try: walk(json.loads(block))
        except (ValueError,TypeError) as e: issues.append({'parse_error':str(e)})
    if p.active: issues.append({'parse_error':'Unclosed JSON-LD script'})
    return {'page':name,'profiles':profiles,'fields':fields,'issues':issues,'warnings':warnings}

def request(url):
    return urllib.request.urlopen(urllib.request.Request(url,headers=HEADERS),timeout=25)
def fetch(url):
    with request(url) as r:
        if 'html' not in r.headers.get('Content-Type','').lower(): raise ValueError('not HTML')
        return r.read().decode('utf-8','replace')
def fetch_failure(url,e):
    return {'page':url,'profiles':0,'fields':0,'issues':[{'fetch_error':str(e)}],'warnings':[]}
def live(url):
    try: return audit(url,fetch(url))
    except Exception as e: return fetch_failure(url,e)
def fetch_xml():
    with request('https://aiventure.ro/sitemap.xml') as r: return r.read()

def main():
    a=argparse.ArgumentParser(); a.add_argument('--live',action='store_true'); a.add_argument('--output',default='schema-dates-report.json'); args=a.parse_args()
    sitemap_error=None
    if args.live:
        try:
            sitemap=ET.fromstring(fetch_xml())
            urls=list(dict.fromkeys(x.text for x in sitemap.findall('.//{*}loc') if x.text and x.text.startswith('https://aiventure.ro/')))
            if not urls: raise RuntimeError('No sitemap URLs')
        except Exception as e:
            sitemap_error=str(e); results=[]
        else:
            with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool: results=list(pool.map(live,urls))
    else:
        results=[audit(str(p.relative_to(ROOT)),p.read_text(encoding='utf-8')) for p in sorted(ROOT.rglob('*.html')) if not any(x in ('.git','node_modules') for x in p.parts)]
    fetch_errors=sum(any('fetch_error' in i for i in r['issues']) for r in results)
    schema_errors=sum(sum('fetch_error' not in i for i in r['issues']) for r in results)
    report={'mode':'live' if args.live else 'source','pages':len(results),'pages_verified':len(results)-fetch_errors,'profile_pages':[r['page'] for r in results if r['profiles']],'fields':sum(r['fields'] for r in results),'failed_pages':sum(bool(r['issues']) for r in results),'schema_errors':schema_errors,'fetch_errors':fetch_errors,'sitemap_error':sitemap_error,'warning_pages':sum(bool(r['warnings']) for r in results),'warnings':sum(len(r['warnings']) for r in results),'results':results}
    pathlib.Path(args.output).write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(json.dumps({k:v for k,v in report.items() if k!='results'},ensure_ascii=False))
    return int(bool(report['failed_pages']) or not results or bool(sitemap_error))
if __name__=='__main__': raise SystemExit(main())
