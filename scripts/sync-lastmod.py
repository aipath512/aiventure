#!/usr/bin/env python3
"""Synchronize existing sitemap entries with tracked HTML content history."""
import subprocess, re, pathlib, datetime, urllib.parse, json
root=pathlib.Path(__file__).resolve().parents[1]
def git(*args):
    return subprocess.check_output(['git',*args],cwd=root,text=True).strip()
# Commiturile cu [fara-lastmod] în mesaj (linkuri de meniu, curățenie) nu schimbă data paginilor.
# 21.12.2026: paginile ghidului de întrebări au un cuprins comun, care se schimbă în toate la fiecare întrebare nouă.
# Pentru ele lastmod = ultimul commit în care s-a schimbat chiar întrebarea/răspunsul din registru, nu cuprinsul.
def date_intrebari():
    REG='data/intrebari.json'
    CAMPURI=('q','a','capitol','sursa','publicat','titlu_seo','descriere','cuvinte_cheie')
    vechi,data={},{}
    for linie in reversed(git('log','--format=%H %cI','--',REG).splitlines()):
        h,stamp=linie.split(' ',1)
        try: reg=json.loads(git('show',f'{h}:{REG}'))
        except (subprocess.CalledProcessError,ValueError): continue
        for q in reg.get('intrebari',[]):
            chei={f"intrebari/{q['domeniu']}/{q['slug']}/":[q.get(c) for c in CAMPURI]}
            if q.get('en'): chei[f"en/questions/{q['domeniu']}/{q['en']['slug']}/"]=[q['en'],q.get('capitol'),q.get('sursa')]
            for k,v in chei.items():
                if vechi.get(k)!=v: vechi[k]=v; data[k]=stamp
    return data
INTREBARI=date_intrebari()
sitemap=root/'sitemap.xml'
xml=sitemap.read_text(encoding='utf-8')
def update(m):
    entry=m.group(0)
    loc=re.search(r'<loc>([^<]+)</loc>',entry)
    if not loc: return entry
    u=urllib.parse.urlsplit(loc.group(1))
    if u.hostname!='aiventure.ro': return entry
    p=urllib.parse.unquote(u.path).lstrip('/')
    candidates=[p+'index.html'] if not p or p.endswith('/') else [p,p+'/index.html']
    for f in candidates:
        if not (root/f).is_file() or not f.endswith('.html'): continue
        stamp=INTREBARI.get(p)
        if not stamp:
            history=git('log','-1','--format=%cI','-F','--invert-grep','--grep=[fara-lastmod]','--',f).splitlines()
            if not history: continue
            stamp=history[0]
        if re.search(r'<lastmod>[^<]*</lastmod>',entry):
            return re.sub(r'<lastmod>[^<]*</lastmod>', '<lastmod>'+stamp+'</lastmod>',entry)
        return entry.replace('</url>','<lastmod>'+stamp+'</lastmod>\n</url>')
    return entry
new=re.sub(r'<url(?:\s[^>]*)?>[\s\S]*?</url>',update,xml)
if new!=xml: sitemap.write_text(new,encoding='utf-8')
