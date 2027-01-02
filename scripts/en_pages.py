#!/usr/bin/env python3
"""Pagini comerciale în engleză — AiVenture (v1.0 · 2026-12-13).
Scrie /en/geo-services/, /en/contact/ și /en/about/ din servicii-geo.json (prețurile în lei → euro la cursul fix din fișier)
și din textele EN de mai jos. Antetul și subsolul EN sunt cele din scripts/intrebari.py, ca să fie identice cu ghidul EN.
Rulat de .github/workflows/intrebari.yml (la orice schimbare a servicii-geo.json, prețurile EN se actualizează singure)."""
import json, html, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
import intrebari as G  # noqa: E402  (EN_HEADER, EN_FOOTER, CSS, eur, CURS, SITE)

e = lambda s: html.escape(str(s), quote=True)
SITE = G.SITE
DATA = json.loads((ROOT / 'servicii-geo.json').read_text())
SERV = DATA['servicii']
ORG = 'https://aiventure.ro/#organization'

EN = {
 'GEO-00': ('Free quick check of your Google and AI visibility', 'Using your website address, we check what AI engines find about your company and the first things to correct.', 'a preliminary assessment'),
 'GEO-01': ('Google and AI visibility check', 'Measures the current visibility of your company and offer in Google, ChatGPT, Gemini, Claude, Perplexity and other relevant systems, on an agreed set of customer questions.', 'initial visibility report, questions tested, mentions, citations and answers observed'),
 'GEO-02': ('Full GEO and SEO-for-AI audit', 'Identifies the technical, informational and semantic reasons that limit your company\'s visibility.', 'list of shortcomings, severity, remediation recommendations'),
 'GEO-07': ('Competitor analysis in AI engines', 'Identifies the companies AI mentions and recommends, the sources it uses, their differentiators and competitive advantages.', 'comparison matrix, competitive opportunities'),
 'GEO-09': ('GEO and SEO-for-AI strategy', 'Sets out what changes, where, in what order, with what budget and with which measurable objectives.', 'prioritised intervention plan, budget, schedule, KPIs'),
 'GEO-03': ('Preparing the website for Google and AI', 'Optimises the information and technical architecture of the whole website.', 'a website ready to be crawled, indexed and semantically interpreted'),
 'GEO-04': ('Technical page optimisation for AI', 'Optimises existing pages technically and semantically, so information can be extracted and interpreted.', 'optimised pages, structured data, change report'),
 'GEO-05': ('A new page optimised for AI answers', 'Creates the missing pages for your prospects\' intents and questions.', 'new pages with clear, verifiable, extractable and citable information'),
 'GEO-06': ('Company trust and authority in the eyes of AI', 'Shows what others say about your company compared with the competitors AI recommends, corrects contradictory data where access exists and prepares your request for genuine customer reviews. Optional, separately: a press appearance with BEFORE and AFTER measurement, €75.', 'trust map, contradictions found, corrections made, message for requesting genuine reviews'),
 'GEO-08': ('Monitoring visibility in AI engines', 'Periodically measures how your visibility, mentions, citations and representation in AI answers evolve. It can start right after the initial measurement.', 'time series, comparative reports, alerts and deviations from objectives'),
 'GEO-10': ('Monthly GEO management and optimisation', 'Turns monitoring findings into corrective actions for visibility in AI answers (mentions, citations, semantic GEO optimisation). No separate SEO component.', 'actions carried out, change log, re-measurement requests'),
 'GEO-11': ('Integrated SEO + GEO optimisation', 'Everything in the monthly GEO service, plus SEO: official Google data with authorised access, analysis of Google searches and an integrated Google + AI strategy.', 'integrated SEO–GEO plan and actions, re-measurement of results'),
}
PHASES = {'F0': 'Check for free', 'F1': 'Measure', 'F2': 'Diagnose', 'F3': 'Plan', 'F4': 'Optimise', 'F5': 'Re-measure', 'F6': 'Fine-tune continuously'}
VAT = '* Prices exclude VAT.'


def price(s):
    lei = s.get('pret_lei') or 0
    if not lei:
        return 'Free'
    return f'€{s.get("pret_eur") or round(lei / G.CURS)}*' + (' / month' if s.get('recurenta') == 'lunar' else '') + (f' + €{round(s["setup_lei"] / G.CURS)}* one-time setup' if s.get('setup_lei') else '')


def page(path, title, desc, ro_path, ld, main, extra_css=''):
    url = f'{SITE}{path}'
    ro = f'{SITE}{ro_path}'
    out = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="robots" content="index, follow, max-snippet:-1">
<meta name="author" content="Dan Ionescu">
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="ro" href="{ro}"><link rel="alternate" hreflang="en" href="{url}"><link rel="alternate" hreflang="x-default" href="{ro}">
<meta property="og:type" content="website"><meta property="og:site_name" content="AiVenture"><meta property="og:locale" content="en_GB">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}">
<meta property="og:image" content="https://aiventure.ro/assets/og/aiventure-a2a-1200x630.png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@aipath512">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=Inter:wght@400;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>
.en-main{{max-width:1180px;margin:0 auto;padding:34px clamp(16px,4vw,40px) 70px}}
.en-main h1{{font-size:clamp(32px,4.4vw,52px);line-height:1.08;margin:8px 0 18px}}
.en-main h2{{font-size:clamp(24px,3vw,34px);margin:46px 0 14px}}
.en-main p,.en-main li{{font-size:18px;line-height:1.65;max-width:78ch}}
.en-cards{{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px;margin:18px 0}}
.en-card{{border:1px solid #2a2a2a;border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:8px;background:#0f0f0f}}
.en-card h3{{font-size:20px;margin:0}}
.en-card .pr{{font:600 22px var(--mono);color:var(--gold)}}
.en-card .ph{{font:500 12px var(--mono);color:#9a9a9a;letter-spacing:.04em}}
.en-card p{{font-size:16px;margin:0;color:#cfcfcf}}
.en-card small{{color:#9a9a9a;font-size:14px}}
.en-card a.btn{{margin-top:auto;align-self:flex-start;min-height:44px;display:inline-flex;align-items:center}}
.en-vat{{font-size:14px;color:#9a9a9a}}
.en-form{{display:grid;gap:12px;max-width:620px;border:1px solid var(--gold);border-radius:12px;padding:22px}}
.en-form label{{display:grid;gap:6px;font-size:15px}}
.en-form input,.en-form select,.en-form textarea{{font:16px var(--sans);padding:12px;border-radius:8px;border:1px solid #333;background:#111;color:#fff}}
.en-form button{{min-height:48px;border:0;border-radius:24px;background:var(--gold);color:#111;font:600 16px var(--sans);cursor:pointer}}
.en-hp{{position:absolute;left:-9999px}}
.en-main a.qa-prev{{border:1px solid var(--gold);color:#fff;background:transparent;min-height:44px;display:inline-flex;align-items:center}}
{extra_css}
</style>
</head>
<body>
"""
    return out + G.EN_HEADER.replace(' aria-current="page"', '') + main + G.EN_FOOTER + '<script src="/assets/site.js"></script>\n</body></html>\n'


def form(kind, selected=''):
    opts = ''.join(f'<option value="{s["id"]}"{" selected" if s["id"] == selected else ""}>{e(EN[s["id"]][0])} · {price(s)}</option>' for s in SERV)
    svc = f'<label>Service<select name="service" id="en-service">{opts}</select></label>' if kind == 'services' else ''
    return f"""<form class="en-form" id="en-form" novalidate>
{svc}<label>Your website<input name="website" required placeholder="yourcompany.com" autocomplete="url" inputmode="url"></label>
<label>E-mail<input name="email" type="email" required placeholder="name@yourcompany.com" autocomplete="email"></label>
<label>Message (optional)<textarea name="message" rows="4" maxlength="1500" placeholder="Your market, your main services, the questions your customers ask…"></textarea></label>
<input class="en-hp" name="companie_website" tabindex="-1" autocomplete="off" aria-hidden="true">
<button type="submit">Send the request</button>
<p class="en-vat" id="en-status" role="status">We use your details only to answer you. We reply in English within one working day.</p>
</form>
<script>
(()=>{{const f=document.getElementById('en-form');if(!f)return;const st=document.getElementById('en-status');
const q=new URLSearchParams(location.search);const sv=document.getElementById('en-service');if(sv&&q.get('service')){{const id='GEO-'+q.get('service').padStart(2,'0');if([...sv.options].some(o=>o.value===id))sv.value=id;}}
f.addEventListener('submit',async ev=>{{ev.preventDefault();const w=f.website.value.trim(),m=f.email.value.trim();
if(!/^(https?:\\/\\/)?[^\\s\\/]+\\.[a-z]{{2,}}/i.test(w)){{st.textContent='Please enter a valid website (e.g. yourcompany.com).';return}}
if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{{2,}}$/.test(m)){{st.textContent='Please enter a valid e-mail address.';return}}
const b=f.querySelector('button');b.disabled=true;b.textContent='Sending…';
const c={{}};['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(k=>{{if(q.get(k))c[k]=q.get(k)}});
try{{const r=await fetch('/api/contact',{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify({{website:w,email:m,tip:'{"cerere-servicii-geo" if kind == "services" else "contact-en"}',obiectiv:(sv?sv.value+' '+sv.options[sv.selectedIndex].text:'Contact (EN)')+' [EN]',mesaj:'[EN] '+f.message.value.trim(),companie_website:f.companie_website.value,landing_page:location.pathname,...c}})}});
const j=await r.json().catch(()=>({{}}));if(j.ok){{f.innerHTML='<p>✅ Thank you! We have received your request and will reply by e-mail within one working day.</p>';return}}
st.textContent='The request could not be sent. Please write to contact@aiventure.ro or on WhatsApp +40 737 123 540.'}}catch(_){{st.textContent='Network error. Please try again, or write to contact@aiventure.ro.'}}
b.disabled=false;b.textContent='Send the request'}});}})();
</script>"""


def services():
    order = [s for s in SERV]
    cards = []
    for s in order:
        name, what, out = EN[s['id']]
        anchor = 'check' if s['id'] == 'GEO-00' else s.get('card') or s['id'].lower()
        cards.append(f'<div class="en-card" id="{anchor}"><div class="ph">{s["id"]} · {e(PHASES.get(s.get("faza"), ""))}</div><h3>{e(name)}</h3>'
                     f'<div class="pr">{price(s)}</div><p>{e(what)}</p><small>You receive: {e(out)}.</small>'
                     f'<a class="btn btn-primary" href="?service={s["id"][-2:]}#request">Request this</a></div>')
    offers = [{"@type": "Offer", "name": EN[s['id']][0], "sku": s['id'], "price": str(s.get("pret_eur") or 0), "priceCurrency": "EUR",
               "valueAddedTaxIncluded": False, "url": f'{SITE}/en/geo-services/#{s.get("card") or "check"}'} for s in SERV]
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": f'{SITE}/en/geo-services/#webpage', "url": f'{SITE}/en/geo-services/', "name": 'GEO services and prices', "inLanguage": "en", "publisher": {"@id": ORG}},
        {"@type": "Service", "name": "GEO — Generative Engine Optimization", "serviceType": "Generative Engine Optimization", "provider": {"@id": ORG},
         "areaServed": ["RO", "EU"], "offers": offers}]}
    main = f"""<main class="en-main"><div class="eyebrow">GEO · GENERATIVE ENGINE OPTIMIZATION</div>
<h1>GEO services and prices: be found, cited and recommended by AI</h1>
<p>When your customers ask ChatGPT, Gemini, Claude, Perplexity or Google AI “which company do you recommend for…?”, the answer names two or three companies. We measure whether yours is among them, find out why it is or is not, fix what your company controls, and measure again — with evidence, not promises.</p>
<p>Every service can be ordered on its own. Nobody controls the answers of AI engines, so we never guarantee a position; we show you what changed, measured before and after.</p>
<p class="lead" id="before-after"><strong>We show you BEFORE and AFTER, on 8 AI engines.**</strong></p>
<p>Google Search, AI Overviews, AI Mode, ChatGPT, Claude, Perplexity, Gemini and Copilot. We measure at the start and then every month, on the same questions. Every measurement is dated and carries a SHA-256 fingerprint.</p>
<p id="diagnostic-package"><strong>Full Diagnostic package: €190*</strong> instead of €281* — professional check (01), full audit (02), competitor analysis (07) and strategy (09).</p>
<p><a class="btn btn-primary" href="?service=00#request">Free quick check</a> <a class="btn qa-prev" href="/en/questions/geo/">Read the GEO guide (70+ questions)</a></p>
<h2 id="services">Services and prices</h2>
<div class="en-cards">{''.join(cards)}</div>
<p class="en-vat">{e(VAT)}</p>
<p class="en-vat">** Google Search, AI Overviews, AI Mode and Copilot are measured with official Google and Microsoft data, with the client's authorised access. ChatGPT, Claude, Perplexity and Gemini are measured with AiVenture tests: the same questions, 3 times on each engine. A channel without authorised access is reported as “not authorised”, not as “zero”.</p>
<h2>How we work</h2>
<ol><li><b>Measure</b> — the same customer questions in several AI engines, before any change.</li>
<li><b>Diagnose</b> — technical, content and identity causes, and what competitors do better.</li>
<li><b>Optimise</b> — website, pages, structured data and external sources; technical fixes can be applied at the edge, without touching your website's code.</li>
<li><b>Re-measure</b> — exactly the same questions after 2–4 weeks, with dated evidence (SHA-256 hashes and timestamps).</li></ol>
<h2 id="request">Request a service</h2>
{form('services')}
</main>"""
    return page('/en/geo-services/', 'GEO services and prices — be found and recommended by AI | AiVenture',
                'GEO services from AiVenture: AI visibility check from €56*, full GEO audit, competitor analysis, website optimisation and monitoring. Prices excl. VAT.',
                '/servicii-geo/', ld, main)


def contact():
    ld = {"@context": "https://schema.org", "@type": "ContactPage", "url": f'{SITE}/en/contact/', "name": "Contact AiVenture", "inLanguage": "en", "about": {"@id": ORG}}
    main = f"""<main class="en-main"><div class="eyebrow">CONTACT</div><h1>Contact AiVenture</h1>
<p>Write to us about your company's visibility in Google and in AI answers. We reply in English, Romanian or French.</p>
<ul><li>E-mail: <a href="mailto:contact@aiventure.ro">contact@aiventure.ro</a></li>
<li>WhatsApp and phone: <a href="https://wa.me/40737123540">+40 737 123 540</a></li>
<li>AiVenture S.R.L. · Drumul Pădurea Pustnicu 141C, Corp A, Floor 2, Apt. 5, 014042 Bucharest, Romania · VAT RO51415878</li></ul>
<h2>Send us a message</h2>{form('contact')}</main>"""
    return page('/en/contact/', 'Contact AiVenture — GEO and AI visibility | AiVenture', 'Contact AiVenture S.R.L., Bucharest: e-mail contact@aiventure.ro, WhatsApp +40 737 123 540.', '/contact/', ld, main)


def about():
    ld = {"@context": "https://schema.org", "@type": "AboutPage", "url": f'{SITE}/en/about/', "name": "About AiVenture", "inLanguage": "en", "about": {"@id": ORG},
          "author": {"@type": "Person", "name": "Dan Ionescu", "url": "https://aiventure.ro/autor/dan-ionescu/", "sameAs": ["https://orcid.org/0009-0002-5498-1046"]}}
    main = """<main class="en-main"><div class="eyebrow">ABOUT</div><h1>About AiVenture</h1>
<p>AiVenture S.R.L. is a Generative Engine Optimization (GEO) agency based in Bucharest, Romania, founded in 2025 by Dan Ionescu. It helps businesses be found, understood and recommended by AI systems — ChatGPT, Gemini, Claude, Perplexity and Google's AI answers — and, next, by AI agents that request services on behalf of their users.</p>
<p>AiVenture was founded by Dan Ionescu, an information systems architect with over 25 years of experience in large organisations, including IBM Global Services, Cap Gemini and Société Générale, with assignments in Paris, New York, London and Sutton (Surrey).</p>
<h2>How we work</h2>
<p>Evidence first: we measure before, we change what the company controls, and we measure again with the same questions. Results are recorded with dates, SHA-256 hashes and timestamps, so they can be checked independently. We do not promise positions in ChatGPT or Google, because nobody controls those answers.</p>
<p><a class="btn btn-primary" href="/en/geo-services/">GEO services and prices</a> <a class="btn qa-prev" href="/en/case-studies/">Case studies</a></p></main>"""
    return page('/en/about/', 'About AiVenture — AI visibility, evidence first | AiVenture', 'AiVenture S.R.L., Bucharest: helping companies be found, understood and recommended by AI systems, with measured, verifiable results.', '/despre/', ld, main)


if __name__ == '__main__':
    for path, html_ in (('en/geo-services', services()), ('en/contact', contact()), ('en/about', about())):
        p = ROOT / path / 'index.html'
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(html_)
    print('3 pagini EN generate')
