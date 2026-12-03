#!/usr/bin/env python3
"""OAI-AUDITOR-01: read-only repository and public navigation audit."""
import argparse, csv, json, re, sys, hashlib, subprocess
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote
from xml.etree import ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from urllib.error import HTTPError

class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links=[]; self.ids=set(); self.base=None
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if a.get('id'): self.ids.add(a['id'])
        if tag=='a' and a.get('name'): self.ids.add(a['name'])
        if tag=='base' and a.get('href') and self.base is None: self.base=a['href']
        for k in ('href','src','action','poster'):
            if a.get(k) and tag!='base': self.links.append((self.getpos()[0],tag,k,a[k]))
    handle_startendtag=handle_starttag

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('repository',type=Path)
    ap.add_argument('--site',default='https://aiventure.ro')
    ap.add_argument('--output',type=Path,required=True)
    ap.add_argument('--live',action='store_true')
    a=ap.parse_args()
    root=a.repository.resolve(); output=a.output.resolve()
    if not root.is_dir(): ap.error('repository directory missing')
    if output==root or root in output.parents: ap.error('output must be outside repository')
    output.mkdir(parents=True,exist_ok=True)
    site=a.site.rstrip('/'); host=urlsplit(site).netloc.lower()
    issues=[]; links=[]; pages={}; redirects=[]; live_targets=set(); files={}
    def add(kind,file,line,raw,target,detail='',severity='error'):
        issues.append(dict(severity=severity,kind=kind,file=file,line=line,raw=raw,target=target,detail=detail))
    tracked=subprocess.check_output(['git','-C',str(root),'ls-files','-z']).decode().split('\0')
    for p in filter(None,tracked):
        f=root/p
        if f.is_file(): files[p]=f
    def page_url(p):
        if p=='index.html': return site+'/'
        if p.endswith('/index.html'): return site+'/'+p[:-10]
        if p.endswith('.html') and p!='404.html': return site+'/'+p[:-5]
        return site+'/'+p
    for p,f in files.items():
        if p.lower().endswith(('.html','.htm')):
            try:
                h=Parser(); h.feed(f.read_text(encoding='utf-8')); pages[p]=h
            except Exception as e: add('parse_failure',p,0,'','',str(e))
    if '_redirects' in files:
        for i,line in enumerate(files['_redirects'].read_text().splitlines(),1):
            v=line.strip().split()
            if not v or v[0].startswith('#') or len(v)<2: continue
            src,dst=v[:2]; code=v[2] if len(v)>2 else '302'
            if not src.startswith('/'): continue
            pattern=re.escape(src).replace(r'\*','(.*)')
            pattern=re.sub(r':([A-Za-z][A-Za-z0-9_]*)',r'([^/]+)',pattern)
            redirects.append((re.compile('^'+pattern+'$'),dst,code,i,src))
    def find(path):
        p=unquote(path).lstrip('/')
        candidates=[p,p+'index.html'] if path.endswith('/') else [p,p+'.html',p+'/index.html']
        return next((x for x in candidates if x in files),None)
    def resolve(path):
        seen=set(); chain=[]
        for _ in range(20):
            if path in seen: return None,chain,'redirect_loop'
            seen.add(path)
            rule=next(((m,d,c,i,s) for rx,d,c,i,s in redirects if (m:=rx.fullmatch(path))),None)
            if not rule: return find(path),chain,None
            m,d,c,i,s=rule
            if not c.startswith('3'): return find(path),chain,'non_redirect_rule'
            if ':splat' in d and m.groups(): d=d.replace(':splat',m.group(1))
            chain.append((i,s,d,c)); u=urlsplit(urljoin(site+'/',d))
            if u.netloc.lower()!=host: return None,chain,'external_redirect'
            path=u.path
        return None,chain,'redirect_limit'
    def check(file,line,raw,base,tag='a',attr='href'):
        if not raw or raw.startswith(('mailto:','tel:','data:','javascript:','blob:','sms:')): return
        try: u=urlsplit(urljoin(base,raw))
        except ValueError as e: add('invalid_url',file,line,raw,'',str(e)); return
        if u.scheme not in ('http','https') or u.netloc.lower()!=host: return
        target=u.geturl()
        # Public navigation only; never submit forms, call APIs or send query strings.
        if (tag in ('a','sitemap','js-literal') and attr in ('href','loc') and
            not u.query and not u.path.startswith(('/api/','/cdn-cgi/','/.well-known/'))):
            live_targets.add(target.split('#')[0])
        dest,chain,state=resolve(u.path)
        links.append(dict(file=file,line=line,tag=tag,attribute=attr,raw=raw,resolved=target,local_file=dest,redirects=chain))
        if chain: add('internal_redirect',file,line,raw,target,str(chain),'warning')
        if state in ('redirect_loop','redirect_limit'): add(state,file,line,raw,target,str(chain)); return
        if state in ('external_redirect','non_redirect_rule'): return
        if dest is None:
            add('unresolved_static_target',file,line,raw,target,'Static route approximation; verify live','warning' if u.path.startswith('/api/') else 'error'); return
        if u.fragment and dest in pages and unquote(u.fragment) not in pages[dest].ids and not chain:
            add('anchor_not_static',file,line,raw,target,'May be injected dynamically','warning')
    for p,h in pages.items():
        base=urljoin(page_url(p),h.base) if h.base else page_url(p)
        for line,tag,attr,raw in h.links: check(p,line,raw,base,tag,attr)
    sitemap_count=0
    if 'sitemap.xml' in files:
        try:
            for e in ET.parse(files['sitemap.xml']).getroot().iter():
                if e.tag.split('}')[-1]=='loc' and e.text:
                    sitemap_count+=1; check('sitemap.xml',0,e.text,site+'/','sitemap','loc')
        except Exception as e: add('sitemap_parse','sitemap.xml',0,'','',str(e))
    else: add('sitemap_missing','sitemap.xml',0,'','','No sitemap')
    for p,f in files.items():
        if p.lower().endswith(('.js','.mjs','.ts','.jsx','.tsx')):
            try:
                for i,line in enumerate(f.read_text(encoding='utf-8').splitlines(),1):
                    for m in re.finditer(r"""\bhref\s*[:=]\s*["']([^"'\n]+)["']""",line):
                        raw=m[1]
                        if '$'+'{' in raw or raw.startswith(('#','mailto:','tel:','javascript:')): continue
                        if not raw.startswith(('/','http:','https:')):
                            add('js_relative_href_candidate',p,i,raw,'','Runtime base must be verified','warning')
                        else: check(p,i,raw,site+'/','js-literal','href')
            except Exception as e: add('js_parse_failure',p,0,'','',str(e),'warning')
    live=[]
    reconciled=[]
    anchor_checks=[]
    anchor_targets={}
    for issue in issues:
        if issue['kind']=='anchor_not_static':
            u=urlsplit(issue['target'])
            anchor_targets.setdefault(issue['target'].split('#')[0],set()).add(unquote(u.fragment))
    if a.live:
        def probe(url):
            try:
                with urlopen(Request(url,headers={'User-Agent':'AiVenture-Link-Audit/1.0'}),timeout=15) as r:
                    result=dict(url=url,status=r.status,final=r.geturl())
                    if url in anchor_targets:
                        result['anchor_evidence']='unverified'
                        if urlsplit(r.geturl()).netloc.lower()==host and r.headers.get_content_type()=='text/html':
                            try:
                                body=r.read(8*1024*1024+1)
                                if len(body)<=8*1024*1024:
                                    h=Parser(); h.feed(body.decode(r.headers.get_content_charset() or 'utf-8',errors='replace')); h.close()
                                    result['anchor_evidence']='served_html'
                                    result['anchors_found']=sorted(h.ids & anchor_targets[url])
                                else: result['anchor_evidence']='body_limit'
                            except Exception as e: result['anchor_evidence']='parse_error'; result['anchor_error']=str(e)
                    return result
            except HTTPError as e: return dict(url=url,status=e.code,final=e.geturl())
            except Exception as e: return dict(url=url,status=None,error=str(e))
        with ThreadPoolExecutor(max_workers=4) as pool:
            live=list(pool.map(probe,sorted(live_targets)))
        live_by_url={r['url']:r for r in live}
        retained=[]
        for issue in issues:
            u=urlsplit(issue['target'])
            r=live_by_url.get(issue['target'].split('#')[0],{})
            ok=isinstance(r.get('status'),int) and 200<=r['status']<300 and urlsplit(r.get('final','')).netloc.lower()==host
            if issue['kind']=='unresolved_static_target' and ok and not u.fragment and r.get('final')==issue['target']:
                # Evidence-based reconciliation, never an allowlist; keep original observation.
                reconciled.append(dict(issue, evidence='same URL final 2xx',http=r))
                continue
            if issue['kind']=='anchor_not_static':
                evidence=r.get('anchor_evidence','not_tested')
                found=ok and evidence=='served_html' and unquote(u.fragment) in r.get('anchors_found',[])
                result='present_in_served_html' if found else ('absent_in_served_html' if ok and evidence=='served_html' else 'unverified')
                anchor_checks.append(dict(issue,result=result,http_status=r.get('status'),final=r.get('final'),evidence=evidence))
                if found:
                    reconciled.append(dict(issue,evidence='anchor found in served HTML',http=r))
                    continue
                issue=dict(issue,detail='Anchor '+result+'; client-side DOM not executed')
            retained.append(issue)
        issues=retained
        for r in live:
            if r['status'] is None or r['status']>=400:
                add('live_failure','',0,r['url'],r['url'],str(r))
            elif r.get('final')!=r['url']:
                add('live_redirect','',0,r['url'],r['final'],'Final URL differs','warning')
    commit=subprocess.check_output(['git','-C',str(root),'rev-parse','HEAD'],text=True).strip()
    report=dict(commit=commit,files=len(files),html=len(pages),sitemap_urls=sitemap_count,internal_links=len(links),live_checked=len(live),errors=sum(x['severity']=='error' for x in issues),warnings=sum(x['severity']=='warning' for x in issues),limitations=['Static routing approximation; Cloudflare runtime, generated DOM and redirect precedence require verification.','Only literal JS hrefs inspected; no browser execution.','Live probes follow redirects; no full chains.','Live probes use ordinary audit user agent, not OAI-SearchBot.','Live probes exclude form actions, APIs, query strings and embedded assets.'],issues=issues,links=links,live=live,reconciled=reconciled,anchor_checks=anchor_checks,reconciled_count=len(reconciled),anchor_checks_count=len(anchor_checks))
    data=json.dumps(report,ensure_ascii=False,indent=2).encode()
    (output/'report.json').write_bytes(data)
    (output/'report.sha256').write_text(hashlib.sha256(data).hexdigest()+'  report.json\n')
    with (output/'issues.csv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=['severity','kind','file','line','raw','target','detail'])
        w.writeheader(); w.writerows(issues)
    print(json.dumps({k:v for k,v in report.items() if k not in ('issues','links','live','reconciled','anchor_checks')},ensure_ascii=False,indent=2))
    from collections import Counter
    print('Issue counts:',json.dumps(Counter(x['kind'] for x in issues)))
    print('Reconciled counts:',json.dumps(Counter(x['kind'] for x in reconciled)))
    print('Anchor checks:',json.dumps(Counter(x['result'] for x in anchor_checks)))
    for (target,result),count in sorted(Counter((x['target'],x['result']) for x in anchor_checks).items()): print('ANCHOR',count,result,target)
    return 1 if report['errors'] else 0
if __name__=='__main__': sys.exit(main())
