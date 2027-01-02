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
    if by.get('GEO-00', {}).get('url') != 'https://aiventure.ro/servicii-geo/geo-00/':
        err.append('GEO-00 trebuie să folosească URL-ul canonic al verificării gratuite')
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

import html as _h
CSS_FAZE = """<style>
.gf-grid{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
@media(max-width:1100px){.gf-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.gf-grid{grid-template-columns:1fr}}
.gf-grid li{display:flex;flex-direction:column;background:#131318;border:1px solid #d4ac62;border-radius:14px;padding:20px 16px}
.gf-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.gf-n{font-size:42px;font-weight:800;line-height:1;color:#d4ac62}
.gf-pr{font-size:13px;font-weight:700;color:#e6c487;text-align:right}
.gf-grid h3{margin:8px 0 14px;font-size:15px;letter-spacing:.05em;color:#f6f6f8;text-transform:uppercase}
.gf-k{font-weight:800;margin-right:4px}
.gf-r{margin:0 0 10px;font-size:15px;color:#c8cad1;line-height:1.5}.gf-r .gf-k{color:#e5484d}
.gf-c{margin:0;font-size:15px;color:#f6f6f8;line-height:1.5;font-weight:700}.gf-c .gf-k{color:#3fb37f}
.gf-dt{border-top:1px solid #2a2b33;margin-top:14px;padding-top:14px}
.gf-f{color:#b5b8c1;font-size:14px;margin:0 0 8px;line-height:1.5}.gf-f .gf-k{color:#d4ac62}
.gf-ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;padding-top:12px}
.gf-ch a{font-size:13px;font-weight:600;background:#1c1c22;color:#e4e4ea;border:1px solid #33343c;border-radius:6px;padding:4px 10px;text-decoration:none}
.gf-loop{border:1px dashed #d4ac62;border-radius:12px;padding:14px 18px;margin:22px 0 10px;color:#c8cad1;font-size:17px}
.gf-lead{font-size:19px;color:#e6c487;font-weight:700;margin:0 0 18px}
body.light-mode .gf-grid li{background:#fff}body.light-mode .gf-grid h3,body.light-mode .gf-c{color:#0a0a0a}
body.light-mode .gf-r,body.light-mode .gf-f{color:#33343c}body.light-mode .gf-dt{border-top-color:#e2e2e6}
body.light-mode .gf-ch a{background:#f3f3f5;color:#33343c;border-color:#d8d8de}body.light-mode .gf-f .gf-k{color:#8a6a24}
</style>"""

def render_faze(d):
    """Cele 7 carduri pe faze, generate exclusiv din registru (texte, prețuri, ID-uri)."""
    e = _h.escape; cf = d['carduri_faze']; out = [CSS_FAZE, f'<p class="gf-lead">{e(cf["titlu"])}</p><ol class="gf-grid">']
    for i, f in enumerate(d['faze']):
        sv = [s for s in d['servicii'] if s['faza'] == f['cod']]
        if all(s['pret_lei'] == 0 for s in sv): pr = 'Gratuit'
        else:
            rec = '/lună' if all(s['recurenta'] == 'lunar' for s in sv) else ''
            pr = ' · '.join(f"{s['pret_lei']:,}".replace(',', '.') for s in sv) + ' lei' + rec
        c = f['card']
        chips = ''.join(f'<a href="{e(s["url"])}">{s["id"]}</a>' for s in sv)
        out.append(f'<li><div class="gf-top"><span class="gf-n">{i}</span><span class="gf-pr">{pr}</span></div>'
                   f'<h3>{e(f["verb"])}</h3><p class="gf-r"><b class="gf-k">Riști:</b>{e(c["risti"])}</p>'
                   f'<p class="gf-c"><b class="gf-k">→ Câștigi:</b>{e(c["castigi"])}</p><div class="gf-dt">'
                   f'<p class="gf-f"><b class="gf-k">Facem:</b>{e(c["facem"])}</p><p class="gf-f"><b class="gf-k">Verifici:</b>{e(c["verifici"])}</p></div>'
                   f'<div class="gf-ch">{chips}</div></li>')
    out.append(f'</ol><p class="gf-loop">{e(cf["bucla"])}</p><p class="note">{e(cf["nota"])} Registrul complet: <a href="/servicii-geo.json">servicii-geo.json</a>.</p>')
    return ''.join(out)

def catalog(d):
    """v1.2.0 — fiecare ofertă poartă vânzătorul, aria deservită, disponibilitatea, serviciul oferit și volumul inclus."""
    org = {"@id": "https://aiventure.ro/#organization"}
    tva = bool(d.get('vat_included', False))
    items = []
    for s in d['servicii']:
        desc = s['ce_face'] + (f" Volum inclus: {s['volum']}." if s.get('volum') else '')
        svc = {"@type": "Service", "name": s['nume'], "serviceType": "Generative Engine Optimization (GEO)",
               "description": desc, "provider": org, "areaServed": {"@type": "Country", "name": "România"}}
        o = {"@type": "Offer", "sku": s['id'], "name": s['nume'], "description": desc, "url": s['url'],
             "seller": org, "availability": "https://schema.org/InStock", "itemOffered": svc}
        if s.get('alternate'): o['alternateName'] = s['alternate']
        if s['recurenta'] == 'lunar':
            o['priceSpecification'] = {"@type": "UnitPriceSpecification", "price": s['pret_lei'], "priceCurrency": "RON",
                                       "unitCode": "MON", "referenceQuantity": {"@type": "QuantitativeValue", "value": 1, "unitCode": "MON"},
                                       "valueAddedTaxIncluded": tva}
        else:
            o['price'] = s['pret_lei']; o['priceCurrency'] = 'RON'
            o['priceSpecification'] = {"@type": "PriceSpecification", "price": s['pret_lei'], "priceCurrency": "RON", "valueAddedTaxIncluded": tva}
        if s.get('setup_lei'):   # 2.01.2027: setup-ul se plătește o singură dată, separat de abonament
            o['addOn'] = {"@type": "Offer", "name": f"Setup {s['id']}, o singură dată", "price": s['setup_lei'], "priceCurrency": "RON",
                          "priceSpecification": {"@type": "PriceSpecification", "price": s['setup_lei'], "priceCurrency": "RON", "valueAddedTaxIncluded": tva}}
        items.append(o)
    return items

def auto_band(n):
    """v1.3.0 — pe pagină se afișează doar intervalul, nu procentul (procentele exacte: secțiunea #automatizare și registrul)."""
    if n >= 75: return ('ridicată', '75–95%', 85)
    if n >= 50: return ('medie', '50–74%', 62)
    return ('asistată', 'sub 50%', 35)

def auto_html(s):
    """Blocul „Automatizare / Manual” al cardului, generat din registru (estimarea AiVenture, afișată ca interval)."""
    a = s.get('automatizare'); e = _h.escape
    if not a: return None
    name, rng, w = auto_band(a['procent_estimat'])
    return (f'<p class="auto"><span class="auto-bar" aria-hidden="true"><i style="width:{w}%"></i></span>'
            f'<strong>Automatizare {name} ({rng}):</strong> {e(a["automat"])}.<br><strong>Manual:</strong> {e(a["manual"])}.</p>')

def auto_issues(d, html, fix=False):
    err = []
    for s in d['servicii']:
        if not s.get('card') or not s['comercial']: continue
        want = auto_html(s)
        if want is None: err.append(f"{s['id']}: lipsește automatizare în registru"); continue
        n = s['automatizare']['procent_estimat']
        if not isinstance(n, int) or not 0 <= n <= 100: err.append(f"{s['id']}: procent automatizare invalid")
        if s.get('automation_estimated_pct') not in (None, n): err.append(f"{s['id']}: automation_estimated_pct ≠ automatizare.procent_estimat")
        m = re.search(r'(<article class="card" id="%s">.*?)(<p class="auto">.*?</p>)?(<div class="prices">)' % s['card'], html, re.S)
        if not m: err.append(f"{s['id']}: cardul #{s['card']} lipsește"); continue
        if m.group(2) != want:
            if fix: html = html[:m.end(1)] + want + html[m.start(3):]
            else: err.append(f"{s['id']}: blocul Automat/Manual de pe pagină ≠ registru")
    return err, html

def client_path(d):
    """Gruparea comercială păstrează fazele tehnice F0–F6 și identificatorii."""
    e = _h.escape
    by = {s['id']: s for s in d['servicii']}
    path = d['parcurs_client']
    blocks = []
    ids = []
    for i, stage in enumerate(path['etape'], 1):
        links = []
        for code, label in stage['servicii'].items():
            ids.append(code)
            s = by[code]
            cost = '0 lei' if not s['comercial'] else lei(s['pret_lei'], s['recurenta'])
            links.append(f'<li><a href="{e(s["url"].removeprefix("https://aiventure.ro"))}"><b>{e(code)}</b> · {e(cost)}</a> {e(label)}</li>')
        blocks.append(f'<li><h3><span>{i:02}</span> {e(stage["verb"])}</h3><p>{e(stage["intrebare"])}</p><ul>{"".join(links)}</ul></li>')
    if sorted(ids) != sorted(by) or len(blocks) != 6:
        raise ValueError('Fiecare serviciu trebuie să apară o dată în cele șase etape')
    return '<ol class="geo-steps">' + ''.join(blocks) + '</ol>'


def page_issues(d, html, fix=False):
    err, html = auto_issues(d, html, fix)
    for start, end, expected in [
        ('<!--geo-steps-->', '<!--/geo-steps-->', client_path(d)),
        ('<!--geo-includes-->', '<!--/geo-includes-->', '<script type="application/json" id="geo-includes">'+json.dumps(d['parcurs_client']['include'], separators=(',', ':'))+'</script>')
    ]:
        if html.count(start) != 1 or html.count(end) != 1:
            err.append(f'Marcaj lipsă sau repetat: {start}')
            continue
        left, part = html.split(start)
        actual, right = part.split(end)
        if actual != expected:
            if fix: html = left + start + expected + end + right
            else: err.append(f'Parcursul diferă de registru: {start}')
    for s in d['servicii']:
        if not s.get('card'): continue
        m = re.search(r'(<article class="card" id="%s">.*?<h3>)(.*?)(</h3>.*?<div class="prices">(?:<div><span>Setup, o dată</span><strong>[^<]*</strong></div>)?.*?)(<strong>[^<]*\d[^<]*</strong>)' % s['card'], html, re.S)
        if not m: err.append(f"{s['id']}: cardul #{s['card']} lipsește"); continue
        if m.group(2) != s['nume']: err.append(f"{s['id']}: nume diferit pe pagină: {m.group(2)}")
        want = f"<strong>{lei(s['pret_lei'], s['recurenta'])}</strong>"
        if m.group(4) != want:
            if fix: html = html[:m.start(4)] + want + html[m.end(4):]
            else: err.append(f"{s['id']}: preț pe pagină {m.group(4)} ≠ registru {want}")
        if s.get('setup_lei'):
            ms = re.search(r'(<article class="card" id="%s">(?:(?!</article>).)*?<span>Setup, o dată</span>)(<strong>[^<]*</strong>)' % s['card'], html, re.S)
            ws = f"<strong>{lei(s['setup_lei'], 'unic')}</strong>"
            if not ms: err.append(f"{s['id']}: lipsește setup-ul pe card")
            elif ms.group(2) != ws:
                if fix: html = html[:ms.start(2)] + ws + html[ms.end(2):]
                else: err.append(f"{s['id']}: setup pe pagină {ms.group(2)} ≠ registru {ws}")
    m = re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
    data = json.loads(m.group(1))
    cat = next(g for g in data['@graph'] if g.get('@type') == 'OfferCatalog')
    if cat['itemListElement'] != catalog(d):
        if fix:
            cat['itemListElement'] = catalog(d); cat['provider'] = {"@id": "https://aiventure.ro/#organization"}
            html = html[:m.start(1)] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + html[m.end(1):]
        else: err.append('OfferCatalog (Schema.org) nu e sincronizat cu registrul')
    return err, html

PCAT = ROOT / 'pricing-catalog.json'
PCAT_DESC = 'Catalog oficial de produse și servicii AiVenture. Toate prețurile sunt în lei (RON), fără TVA, rotunjite la leu întreg; afișarea în euro folosește 1 € = 5,2 lei, rotunjit la euro întreg. Serviciile fără preț fix sunt marcate „la ofertă”.'

def pcat_items(d):
    """v1.2.1 — serviciile GEO comerciale în tarifarul oficial, cu aceleași date ca pe /servicii-geo/ (vânzătorul după convenția tarifarului)."""
    out = []
    for o in catalog(d):
        if o['sku'] == 'GEO-00': continue  # verificarea gratuită există deja în tarifar
        o = json.loads(json.dumps(o)); o['seller'] = {"@id": "https://aiventure.ro/#organization"}
        o['itemOffered']['provider'] = {"@id": "https://aiventure.ro/#organization"}
        o['@id'] = f"https://aiventure.ro/servicii-geo/#offer-{o['sku'].lower()}"
        out.append(o)
    return out

def pcat_issues(d, fix=False):
    cat = json.loads(PCAT.read_text())
    keep = [x for x in cat['itemListElement'] if not x['item'].get('url', '').startswith('https://aiventure.ro/servicii-geo/') or x['item'].get('itemOffered', {}).get('identifier') == 'GEO-00']  # GEO-00 rămâne în tarifar, cu adresa paginii sale
    # Sincronizăm și serviciul gratuit, păstrând identificatorul și poziția ofertei.
    free = [x for x in keep if x['item'].get('itemOffered', {}).get('identifier') == 'GEO-00']
    if len(free) != 1:
        return ['pricing-catalog.json: trebuie să existe exact o ofertă GEO-00']
    svc = next(s for s in d['servicii'] if s['id'] == 'GEO-00')
    offer = dict(free[0]['item'], name=svc['nume'], description=svc['ce_face'],
                 url=svc['url'], price=svc['pret_lei'])
    offer['itemOffered'] = dict(offer['itemOffered'], name=svc['nume'])
    keep = [dict(x, item=offer) if x is free[0] else dict(x) for x in keep]
    want = keep + [{"@type": "ListItem", "item": o} for o in pcat_items(d)]
    for i, x in enumerate(want, 1): x['position'] = i
    if cat['itemListElement'] != want or cat.get('description') != PCAT_DESC:
        if fix:
            cat['itemListElement'] = want; cat['description'] = PCAT_DESC
            PCAT.write_text(json.dumps(cat, ensure_ascii=False, indent=2) + '\n'); return []
        return ['pricing-catalog.json: serviciile GEO nu sunt sincronizate cu registrul']
    return []

if __name__ == '__main__':
    if '--preview' in sys.argv:
        dd = json.loads(REG.read_text())
        out = pathlib.Path(sys.argv[sys.argv.index('--preview') + 1])
        out.write_text('<!doctype html><html lang="ro"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Previzualizare carduri faze GEO</title>'
            '<body style="background:#0b0b0e;color:#f6f6f8;font-family:system-ui,sans-serif;margin:0;padding:28px"><p style="color:#e5484d;font-weight:700">PREVIZUALIZARE — nepublicat</p>'
            '<h2>Parcursul: 7 faze</h2>' + render_faze(dd) + '</body></html>', encoding='utf-8'); print('preview:', out); sys.exit(0)
    d = json.loads(REG.read_text())
    errs = validate(d)
    html = PAGE.read_text()
    if '--sync' in sys.argv and not errs:
        _, html = page_issues(d, html, fix=True); PAGE.write_text(html)
        date_issues(d, fix=True)
        pcat_issues(d, fix=True)
    perr, _ = page_issues(d, PAGE.read_text())
    errs += perr + date_issues(d) + pcat_issues(d)
    for e in errs: print('EROARE:', e)
    print('OK: registrul și pagina sunt sincronizate' if not errs else f'{len(errs)} erori')
    sys.exit(1 if errs else 0)
