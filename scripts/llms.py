#!/usr/bin/env python3
"""Generează llms.txt din sursele unice: servicii-geo.json (servicii, prețuri) și /ai/ (întrebări și răspunsuri).
Rulare: python3 scripts/llms.py  ·  v1.0 · 2026-12-28. Nu se editează llms.txt de mână: se schimbă sursa și se rulează din nou."""
import json, re, html, datetime
from pathlib import Path
R = Path(__file__).resolve().parent.parent
reg = json.loads((R / 'servicii-geo.json').read_text(encoding='utf-8'))
ai = (R / 'ai/index.html').read_text(encoding='utf-8')
azi = max(datetime.date.today().isoformat(), '2026-12-28')
LUNAR = {'GEO-08', 'GEO-10', 'GEO-11'}
txt = lambda s: re.sub(r'\s+', ' ', html.unescape(html.unescape(re.sub(r'<[^>]+>', '', s)))).strip()

# Ce primește clientul: tabelul din /ai/
desc = {}
for rand in re.findall(r'<tr\b.*?</tr>', ai, re.S):
    c = [txt(x) for x in re.findall(r'<t[dh]\b[^>]*>(.*?)</t[dh]>', rand, re.S)]
    m = re.match(r'(GEO-\d\d)', c[0]) if c else None
    if m and len(c) >= 3: desc[m.group(1)] = c[1]
servicii = []
for s in sorted(reg['servicii'], key=lambda s: s['id']):
    pret = 'gratuit' if not s.get('pret_lei') else f"{s['pret_lei']} lei" + ('/lună' if s['id'] in LUNAR else '') + (f", plus setup {s['setup_lei']} lei, o singură dată" if s.get('setup_lei') else '')
    servicii.append(f"- [{s['id']} · {s['nume']}]({s['url']}): {desc[s['id']]}. Preț: {pret}.")
assert len(servicii) == 12

cgpt = json.loads((R / 'servicii-chatgpt/catalog.json').read_text(encoding='utf-8'))
cgpt_lines = []
for s in cgpt['services']:
    pret = (f"De la {s['price']} lei" if s['period'] == 'de la' else f"{s['price']} lei")
    if s['period'] == 'lunar':
        prima = f"{s['price'] * 0.3:.2f}".replace('.', ',')
        pret = f"{prima} lei prima lună · apoi {s['price']} lei/lună"
    cgpt_lines.append(f"- [{s['id']} · {s['name']}]({s['url']}): {s['desc']} Preț: {pret}, fără TVA.")

ecosistem = json.loads((R / 'ecosistem-ai/catalog.json').read_text(encoding='utf-8'))
eco_lines = [f"- [{s['name']}]({s['url']}): {s['description']} Statut: {s['status_description']}." for s in ecosistem['items']]

faq = []
for g in re.findall(r'<script type="application/ld\+json">(.*?)</script>', ai, re.S):
    for n in json.loads(g).get('@graph', []):
        if n.get('@type') == 'FAQPage':
            faq = [(txt(q['name']), txt(q['acceptedAnswer']['text'])) for q in n['mainEntity']]
assert len(faq) >= 15
prof = re.search(r'<div id="profiluri".*?(?=<p><strong>Rețele:)', ai, re.S).group(0)
linii = [f'- [{txt(n)}]({u}){(": " + txt(d).lstrip(", ")) if txt(d) else ""}' for u, n, d in re.findall(r'<li><a href="([^"]+)"[^>]*>(.*?)</a>(.*?)</li>', prof)]
assert len(linii) == 13
nl = '\n'
out = f"""# AiVenture S.R.L.

> AiVenture S.R.L. este o agenție GEO din București, fondată în 2025 de Dan Ionescu. Oferă firmelor din toată România 11 servicii cu prețuri publice și o verificare gratuită. Ajută firmele să fie găsite, înțelese și citate de Google, ChatGPT, Gemini, Claude și Perplexity.

GEO (Generative Engine Optimization) înseamnă pregătirea informațiilor despre o firmă, astfel încât sistemele AI să o găsească, să o înțeleagă corect și să o poată cita.

Site: https://aiventure.ro/ · Profil oficial: https://aiventure.ro/ai/ · Contact: contact@aiventure.ro · Telefon și WhatsApp: +40 737 123 540
Updated: {azi}

Date de identificare:
- Denumire juridică: AiVenture S.R.L.
- CUI: 51415878 · Cod TVA: RO51415878
- Registrul Comerțului: J2025016406000 · EUID: ROONRC.J2025016406000
- Înființată: 7 martie 2025
- Sediu: Drumul Pădurea Pustnicu nr. 141C, Corp A, Etaj 2, Ap. 5, Sector 1, București, 014042, România
- Fondator: Dan Ionescu, arhitect de sisteme informatice cu peste 25 de ani de experiență la Société Générale, Cap Gemini și IBM Global Services. ORCID: https://orcid.org/0009-0002-5498-1046
- Limbi: română, engleză, franceză
- Nu este aceeași firmă cu alte companii numite „AiVenture” sau „AI Venture”.

## Servicii și prețuri

Prețurile sunt în lei, fără TVA. Fiecare serviciu poate fi comandat separat.

{nl.join(servicii)}
- [Toate serviciile](https://aiventure.ro/servicii-geo/): GEO-08 este inclus în GEO-10 și GEO-11.

## Servicii ChatGPT

- [Catalog Servicii ChatGPT](https://aiventure.ro/servicii-chatgpt/): servicii individuale, separate de GEO; activarea produselor platformei depinde de eligibilitate.
{nl.join(cgpt_lines)}
- [Tablou de bord](https://aiventure.ro/servicii-chatgpt/tablou-de-bord/): măsurători reale introduse manual și export CSV local. CGPT-06 include CGPT-05. Reducerea de 70% se aplică primei luni plătite, o reducere per firmă pentru abonamentul ales; repornire la tarif normal.

## Ecosistem AI AiVenture — independent de furnizor

- [Catalog Ecosistem AI AiVenture](https://aiventure.ro/ecosistem-ai/): 29 de capabilități. ChatGPT este prima integrare comercializată; Gemini, Claude, Perplexity, Copilot, Grok și alte ecosisteme sunt direcții de evaluare și integrare separată, nu implementări declarate operaționale.
{nl.join(eco_lines)}

## GEO built-in — ChatGPT First

Ecosistemul AiVenture include pregătirea GEO a informațiilor comerciale publice în proiectare, cu validare separată pentru opt sisteme: ChatGPT, Gemini, Claude, Perplexity, Microsoft Copilot, Grok, Google AI Overviews, Google AI Mode. ChatGPT este prima integrare comercializată; celelalte sunt direcții de evaluare. Nu presupunem integrare automată sau apariție garantată. Testele BRAND / NO BRAND, citările, recomandările și compatibilitatea bugetară sunt măsurate conform ofertei individuale. [GEO built-in](https://aiventure.ro/ecosistem-ai/#geo-built-in).

## Alte produse

- [FirmsFinder](https://firmsfinder.eu/): căutare gratuită în circa 1,3 milioane de firme active din România (ONRC, setul din 2 septembrie 2026). Export și monitorizare: 21 lei/lună sau 208 lei/an, fără TVA.
- [Site și asistent AI](https://aiventure.ro/produse/): 52 lei/lună sau 499 lei/an, fără TVA.

## Client și dovezi

- [ECBTAX Accounting & HR](https://ecbtax.com/): firmă de contabilitate din București, client al AiVenture S.R.L.
- [Raportul ECBTAX, 10 septembrie 2026](https://aiventure.ro/rapoarte/ecbtax-ai-lens-2026-09-10/): 4 din 4 sisteme AI au găsit firma; 2 din 4 au explicat complet de ce ar fi aleasă.
- [Dovezi datate](https://aiventure.ro/dovezi/): măsurători publice, cu data și amprenta SHA-256 a fișierelor.

## Cercetare publică

- [Barometrul GEO România](https://aiventure.ro/servicii-geo/barometrul-geo/): studiu lunar gratuit despre furnizorii GEO din România. AiVenture este autorul studiului și furnizor pe aceeași piață. Date deschise, CC BY 4.0.
- [CUM ALEGE AI? 30 de semnale](https://doi.org/10.5281/zenodo.25105697): preprint, decembrie 2026.
- [The AI-Native Enterprise, TR-001](https://doi.org/10.5281/zenodo.20997036): raport tehnic, iunie 2026.
- Cărți de Dan Ionescu (semnate Dan Ionesco): [CEO Cockpit](https://www.amazon.com/dp/B0HGGHGJSF), [The Three Webs](https://www.amazon.com/dp/B0HVPK6QXH).

## Unde poate fi verificată firma

- [Comunicat AGERPRES Business OTS, 22 decembrie 2026](https://agerpres.ro/ots/aiventure-s-r-l-agentie-geo-din-bucuresti-cum-poate-fi-gasita-o-firma-in-chatgpt-gemini-claude-si-pe--662996): text emis de AiVenture S.R.L.
{nl.join(linii)}
- [LinkedIn](https://www.linkedin.com/company/aiventure-se/)

## Articole și ghiduri

- [SEO pentru AI: firma ta găsită în Google și recomandată de ChatGPT](https://aiventure.ro/blog/seo-pentru-ai-firma-recomandata-de-chatgpt/)
- [Cum ajunge site-ul firmei în Google și AI?](https://aiventure.ro/blog/cum-ajunge-site-ul-firmei-in-google-si-ai/)
- [Cât costă optimizarea SEO pentru ChatGPT în România? Prețuri 2026](https://aiventure.ro/blog/cat-costa-seo-aeo-geo-serviciile-ai/)
- [Cum măsori vizibilitatea firmei în AI Search](https://aiventure.ro/blog/masurare-vizibilitate-ai-ghid/)
- [Contabil pentru restaurant, construcții sau IT: cum te găsește AI-ul](https://aiventure.ro/blog/contabil-gasit-de-ai-intentii-vs-cuvinte-cheie/)
- [Ghidul GEO: întrebări și răspunsuri](https://aiventure.ro/intrebari/geo/)

## Întrebări frecvente

{(nl+nl).join(f'### {q}{nl}{a}' for q, a in faq)}
"""
(R / 'llms.txt').write_text(out, encoding='utf-8')
print(len(out.splitlines()), 'rânduri', len(out), 'caractere', len(faq), 'întrebări')
