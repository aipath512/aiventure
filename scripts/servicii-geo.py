#!/usr/bin/env python3
"""Registrul servicii-geo.json = sursa unică (Single Source of Truth).

  python3 scripts/servicii-geo.py --check   # validează registrul și pagina (folosit de GitHub Actions)
  python3 scripts/servicii-geo.py --sync    # rescrie în pagină prețurile cardurilor și OfferCatalog (Schema.org)
"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
REG = ROOT / 'servicii-geo.json'
PAGE = ROOT / 'servicii-geo' / 'index.html'

def lei(n, rec):
    t = f"{n:,}".replace(',', '.') + ' lei'
    return t + ('/lună' if rec == 'lunar' else '')

def validate(d):
    err = []
    ids = [s['id'] for s in d['servicii']]
    by = {s['id']: s for s in d['servicii']}
    faze = {f['cod'] for f in d['faze']}
    if len(ids) != len(set(ids)): err.append('ID-uri duplicate')
    if sorted(i for i in ids if by[i]['comercial']) != [f'GEO-{n:02d}' for n in range(1, 12)]:
        err.append('Trebuie exact 11 servicii comerciale GEO-01..GEO-11')
    if 'GEO-00' not in by or by['GEO-00']['comercial'] or by['GEO-00']['pret_lei'] != 0:
        err.append('GEO-00 trebuie să existe, gratuit și necomercial')
    for s in d['servicii']:
        if s['faza'] not in faze: err.append(f"{s['id']}: fază necunoscută {s['faza']}")
        if not isinstance(s['pret_lei'], int) or s['pret_lei'] < 0: err.append(f"{s['id']}: preț invalid")
        for a in s['amont']:
            if a['id'] not in by: err.append(f"{s['id']}: amont inexistent {a['id']}")
            elif s['id'] not in by[a['id']]['aval']: err.append(f"{s['id']}: {a['id']} e în amont, dar {s['id']} lipsește din avalul lui")
            if a['tip'] not in d['tipuri_dependenta']: err.append(f"{s['id']}: tip dependență {a['tip']}")
        for b in s['aval']:
            if b not in by: err.append(f"{s['id']}: aval inexistent {b}")
            elif s['id'] not in [a['id'] for a in by[b]['amont']]: err.append(f"{s['id']}: {b} e în aval, dar {s['id']} lipsește din amontele lui")
    return err

def catalog(d):
    items = []
    for s in d['servicii']:
        o = {"@type": "Offer", "sku": s['id'], "name": s['nume'], "description": s['ce_face'], "url": s['url']}
        if s.get('alternate'): o['alternateName'] = s['alternate']
        if s['recurenta'] == 'lunar':
            o['priceSpecification'] = {"@type": "UnitPriceSpecification", "price": s['pret_lei'], "priceCurrency": "RON", "unitCode": "MON"}
        else:
            o['price'] = s['pret_lei']; o['priceCurrency'] = 'RON'
        items.append(o)
    return items

def page_issues(d, html, fix=False):
    err = []
    for s in d['servicii']:
        if not s.get('card'): continue
        m = re.search(r'(<article class="card" id="%s">.*?<h3>)(.*?)(</h3>.*?<div class="prices">.*?)(<strong>[^<]*\d[^<]*</strong>)' % s['card'], html, re.S)
        if not m: err.append(f"{s['id']}: cardul #{s['card']} lipsește"); continue
        if m.group(2) != s['nume']: err.append(f"{s['id']}: nume diferit pe pagină: {m.group(2)}")
        want = f"<strong>{lei(s['pret_lei'], s['recurenta'])}</strong>"
        if m.group(4) != want:
            if fix: html = html[:m.start(4)] + want + html[m.end(4):]
            else: err.append(f"{s['id']}: preț pe pagină {m.group(4)} ≠ registru {want}")
    m = re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
    data = json.loads(m.group(1))
    cat = next(g for g in data['@graph'] if g.get('@type') == 'OfferCatalog')
    if cat['itemListElement'] != catalog(d):
        if fix:
            cat['itemListElement'] = catalog(d)
            html = html[:m.start(1)] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + html[m.end(1):]
        else: err.append('OfferCatalog (Schema.org) nu e sincronizat cu registrul')
    return err, html

if __name__ == '__main__':
    d = json.loads(REG.read_text())
    errs = validate(d)
    html = PAGE.read_text()
    if '--sync' in sys.argv and not errs:
        _, html = page_issues(d, html, fix=True); PAGE.write_text(html)
    perr, _ = page_issues(d, PAGE.read_text())
    errs += perr
    for e in errs: print('EROARE:', e)
    print('OK: registrul și pagina sunt sincronizate' if not errs else f'{len(errs)} erori')
    sys.exit(1 if errs else 0)
