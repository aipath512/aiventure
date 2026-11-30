#!/usr/bin/env python3
"""Registrul servicii-geo.json = sursa unică (Single Source of Truth).

  python3 scripts/servicii-geo.py --check   # validează registrul și pagina (folosit de GitHub Actions)
  python3 scripts/servicii-geo.py --sync    # rescrie în pagină prețurile cardurilor și OfferCatalog (Schema.org)
                                            # + data registrului în pagină, llms.txt și ai.json (NC-02, NC-03, NC-04)
"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
REG = ROOT / 'servicii-geo.json'
PAGE = ROOT / 'servicii-geo' / 'index.html'
LLMS = ROOT / 'llms.txt'
AIJSON = ROOT / 'ai.json'
LUNI = ['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie']

def data_ro(iso):
    y, m, d = iso.split('-'); return f"{int(d)} {LUNI[int(m)-1]} {y}"

def date_issues(d, fix=False):
    """Data registrului trebuie să apară în pagină (data tarifelor), llms.txt (Updated) și ai.json (generated_at).
    Nicio dată nu poate rămâne mai veche decât registrul."""
    err, data = [], d['data']
    html = PAGE.read_text()
    m = re.search(r'Tarifele sunt valorile aprobate la ([^.]+)\.', html)
    want = data_ro(data)
    if not m: err.append('pagina: lipsește fraza cu data tarifelor')
    elif m.group(1) != want:
        if fix: PAGE.write_text(html[:m.start(1)] + want + html[m.end(1):])
        else: err.append(f'pagina: tarife datate {m.group(1)} ≠ registru {want}')
    t = LLMS.read_text()
    m = re.search(r'^Updated: (\d{4}-\d{2}-\d{2})$', t, re.M)
    if not m: err.append('llms.txt: lipsește linia Updated')
    elif m.group(1) < data:
        if fix: LLMS.write_text(t[:m.start(1)] + data + t[m.end(1):])
        else: err.append(f'llms.txt: Updated {m.group(1)} < registru {data}')
    j = AIJSON.read_text()
    m = re.search(r'"generated_at": "(\d{4}-\d{2}-\d{2})[^"]*"', j)
    if not m: err.append('ai.json: lipsește generated_at')
    elif m.group(1) < data:
        if fix: AIJSON.write_text(j[:m.start()] + f'"generated_at": "{data}T00:00:00+02:00"' + j[m.end():])
        else: err.append(f'ai.json: generated_at {m.group(1)} < registru {data}')
    return err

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
    # v1.1.0 — contracte informaționale: artefactele trebuie să fie coerente cu serviciile
    arts = {a['artifact_id']: a for a in d.get('artefacte', [])}
    for s in d['servicii']:
        o = s.get('output_artifact')
        if o not in arts: err.append(f"{s['id']}: output_artifact inexistent {o}")
        elif arts[o]['produced_by'] != s['id']: err.append(f"{s['id']}: {o} e produs de {arts[o]['produced_by']}")
        for i in s.get('input_artifacts', []):
            a = arts.get(i['artifact_id'])
            if not a: err.append(f"{s['id']}: input_artifact inexistent {i['artifact_id']}")
            elif s['id'] not in a['consumed_by']: err.append(f"{s['id']}: lipsește din consumed_by al {i['artifact_id']}")
        mand = {aid['id'] for aid in s['amont'] if aid['tip'] == 'DEP-M'}
        got = {arts[i['artifact_id']]['produced_by'] for i in s.get('input_artifacts', []) if i['artifact_id'] in arts and i['required']}
        if mand - got: err.append(f"{s['id']}: dependențe obligatorii fără artefact obligatoriu: {sorted(mand - got)}")
    for a in arts.values():
        for c in a['consumed_by']:
            if c not in by: err.append(f"{a['artifact_id']}: consumator inexistent {c}")
    for s in d['servicii']:  # v1.1.2 — fișa individuală completă
        for k in ('beneficiaries','business_problem','risk_if_omitted','expected_benefits','verification_method','verification_schedule','evidence_required','limitations'):
            if not s.get(k): err.append(f"{s['id']}: lipsește {k}")
    if 'artefacte' in d and not isinstance(d.get('vat_included'), bool): err.append('tva_inclus lipsește sau nu e boolean')
    try:
        import jsonschema
        jsonschema.Draft7Validator.check_schema(d['plic_artefact']['schema'])
        for a in arts.values(): jsonschema.Draft7Validator.check_schema(a['continut_schema'])
    except ImportError: pass
    except Exception as e: err.append(f'schemă JSON invalidă: {e}')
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
        date_issues(d, fix=True)
    perr, _ = page_issues(d, PAGE.read_text())
    errs += perr + date_issues(d)
    for e in errs: print('EROARE:', e)
    print('OK: registrul și pagina sunt sincronizate' if not errs else f'{len(errs)} erori')
    sys.exit(1 if errs else 0)
