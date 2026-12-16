#!/usr/bin/env python3
"""Synchronize existing sitemap entries with tracked HTML content history."""
import subprocess, re, pathlib, datetime, urllib.parse
root=pathlib.Path(__file__).resolve().parents[1]
def git(*args):
    return subprocess.check_output(['git',*args],cwd=root,text=True).strip()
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
        history=git('log','--format=%cI','--',f).splitlines()
        if not history: continue
        stamp=history[0]
        if re.search(r'<lastmod>[^<]*</lastmod>',entry):
            return re.sub(r'<lastmod>[^<]*</lastmod>', '<lastmod>'+stamp+'</lastmod>',entry)
        return entry.replace('</url>','<lastmod>'+stamp+'</lastmod>\n</url>')
    return entry
new=re.sub(r'<url(?:\s[^>]*)?>[\s\S]*?</url>',update,xml)
if new!=xml: sitemap.write_text(new,encoding='utf-8')
