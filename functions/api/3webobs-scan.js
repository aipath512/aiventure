/** 3WEBOBS Web X-Ray — public technical scan, bounded and read-only.
 *  v0.2 (2026-12-20): GEO-00 fără plafon de 50/100 — fapte suplimentare pe pagină (structură, FAQ, cifre, surse,
 *  identitate juridică, autor, sameAs, prospețime, TTFB) și verificări la nivel de site (robots.txt, llms.txt, sitemap.xml).
 *  Fiecare fapt are dovadă; ce nu se poate verifica rămâne NV în pagină, nu 0.
 *  v0.3 (2026-12-21): paginile mari se analizează parțial (primii 1,5 MB), nu se mai resping; redirecționarea
 *  domeniu ↔ www este acceptată; firma paginii = organizația de pe același domeniu.
 *  v0.4 (2026-12-21): o reîncercare la 429/5xx temporare; prima pagină poate redirecționa spre domeniul nou al firmei
 *  (ex. firma.ro → firma.com), iar scanarea continuă pe domeniul final.
 *  v0.5 (2026-12-21): pasul 2 GEO-00 — SITE: paginile 2–5 sunt alese întâi dintre studii, dovezi, resurse,
 *  metodologie, despre, contact și termeni, iar fiecare pagină raportează conținutul de cercetare, studii de caz,
 *  metodologie și limite (cu adresa dovezii). ENTITY: CUI-ul găsit pe site se confirmă în registrul public ANAF
 *  (denumire, adresă, stare, TVA) și se compară denumirea și adresa cu cele de pe site. Registrul indisponibil = NV.
 */
const MAX_PAGES = 5;
const MAX_BYTES = 1500000; // peste limită: se analizează doar începutul paginii (truncated), nu se respinge
const TIMEOUT_MS = 12000; // v0.4: site-uri lente (TTFB 4–5 s pe găzduiri ieftine)
const AI_BOTS = ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'CCBot'];

const bareHost = h => String(h || '').toLowerCase().replace(/^www\./, '');
const json = (value, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': 'https://aiventure.ro' } });
const forbiddenHost = host => {
  const h = host.toLowerCase().replace(/\.$/, '');
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.test') || h.endsWith('.invalid') || h.endsWith('.onion')) return true;
  if (/^(?:\d+\.){3}\d+$/.test(h)) {
    const n = h.split('.').map(Number);
    return n.some(v => v > 255) || n[0] === 0 || n[0] === 10 || n[0] === 127 || n[0] >= 224 || (n[0] === 169 && n[1] === 254) || (n[0] === 172 && n[1] >= 16 && n[1] <= 31) || (n[0] === 192 && n[1] === 168) || (n[0] === 100 && n[1] >= 64 && n[1] <= 127) || (n[0] === 192 && n[1] === 0 && n[2] === 0);
  }
  // Reject IPv6, IPv4-in-IPv6 and unusual numeric/encoded host representations.
  return h.includes(':') || /^\d+$/.test(h) || /^(?:0x|0[0-9])[0-9a-f.]+$/i.test(h) || !/^[a-z0-9.-]+$/.test(h) || !h.includes('.');
};
function safeUrl(input, base) {
  let u;
  try { u = new URL(input, base); } catch { return null; }
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password || forbiddenHost(u.hostname) || (u.port && !['80', '443'].includes(u.port))) return null;
  u.hash = '';
  return u;
}
async function readCapped(response) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Răspuns fără conținut');
  let total = 0; const chunks = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (total + value.byteLength > MAX_BYTES) { chunks.push(value.slice(0, MAX_BYTES - total)); total = MAX_BYTES; await reader.cancel(); break; }
    total += value.byteLength;
    chunks.push(value);
  }
  const bytes = new Uint8Array(total); let at = 0;
  for (const chunk of chunks) { bytes.set(chunk, at); at += chunk.byteLength; }
  return new TextDecoder().decode(bytes);
}
const RETRY = [429, 500, 502, 503, 504, 520, 521, 522, 523, 524];
async function fetchPage(url, { accept = 'text/html,application/xhtml+xml', html = true, crossDomain = false } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    let current = url;
    let retried = false;
    for (let redirects = 0; redirects <= 3; redirects++) {
      const t0 = Date.now();
      let response = await fetch(current, { redirect: 'manual', signal: controller.signal, headers: { 'Accept': accept, 'User-Agent': 'AiVenture-3WEBOBS/1.0 (+https://aiventure.ro/three-webs/)' } });
      if (RETRY.includes(response.status) && !retried) {
        retried = true; await new Promise(r => setTimeout(r, 1200)); redirects--;
        continue;
      }
      const ttfbMs = Date.now() - t0;
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const next = safeUrl(response.headers.get('location') || '', current);
        if (!next || (!crossDomain && bareHost(next.hostname) !== bareHost(url.hostname))) throw new Error('Redirecționare în afara domeniului');
        current = next;
        continue;
      }
      if (!html) {
        if (!response.ok) return { status: response.status, text: '', finalUrl: current.href };
        return { status: response.status, text: await readCapped(response), finalUrl: current.href, contentType: response.headers.get('content-type') || '' };
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (!/html/i.test(response.headers.get('content-type') || '')) throw new Error('Conținutul nu este HTML');
      return { html: await readCapped(response), finalUrl: current.href, status: response.status, ttfbMs, lastModified: response.headers.get('last-modified') || '' };
    }
    throw new Error('Prea multe redirecționări');
  } finally { clearTimeout(timer); }
}
const strip = s => (s || '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&(?:nbsp|amp|lt|gt|quot|#\d+);/g, ' ').replace(/\s+/g, ' ').trim();
const first = (html, re) => html.match(re)?.[1]?.trim() || '';
const tag = (html, name) => first(html, new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'));
const metaTags = html => [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]);
const metaContent = (html, key) => { const m = metaTags(html).find(t => new RegExp(`(?:name|property)=["']${key}["']`, 'i').test(t)); return m ? (m.match(/content=["']([^"']*)["']/i)?.[1] || '') : null; };
const hasMeta = (html, key, value) => { const c = metaContent(html, key); return c !== null && (!value || new RegExp(value, 'i').test(c)); };
const linkHref = (html, rel) => { const m = [...html.matchAll(/<link\b[^>]*>/gi)].map(x => x[0]).find(t => new RegExp(`rel=["'][^"']*\\b${rel}\\b[^"']*["']`, 'i').test(t)); return m ? (m.match(/href=["']([^"']*)["']/i)?.[1] || '') : null; };
const words = s => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;

// JSON-LD: toate nodurile (inclusiv din @graph și liste), cu tipurile lor.
function ldNodes(parsed) {
  const out = [];
  const walk = n => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== 'object') return;
    if (n['@type']) out.push(n);
    for (const [k, v] of Object.entries(n)) if (k !== '@context' && v && typeof v === 'object') walk(v);
  };
  parsed.forEach(walk);
  return out;
}
const isType = (n, re) => [].concat(n['@type'] || []).some(t => re.test(String(t)));

function analyze(raw, finalUrl, status, meta = {}) {
  const body = strip(raw);
  const title = strip(tag(raw, 'title'));
  const h1 = [...raw.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(x => strip(x[1]));
  const h2 = [...raw.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map(x => strip(x[1]));
  const h3 = [...raw.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi)].map(x => strip(x[1]));
  const scripts = [...raw.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const parsed = scripts.map(x => { try { return JSON.parse(x[1]); } catch { return null; } });
  const structured = parsed.filter(Boolean).length;
  const nodes = ldNodes(parsed.filter(Boolean));
  const types = [...new Set(nodes.flatMap(n => [].concat(n['@type'])).map(String))];
  const orgs = nodes.filter(n => isType(n, /^(?:Organization|LocalBusiness|Corporation|ProfessionalService|.*Business)$/));
  // v0.3 (2026-12-21): firma paginii = organizația de pe același domeniu (url sau @id); altfel cea mai completă.
  // Înainte se lua prima organizație cu nume + url, adică uneori o sursă citată (ex. Ahrefs ca editor al unui studiu).
  const host = (() => { try { return new URL(finalUrl).hostname.replace(/^www\./, ''); } catch { return ''; } })();
  const sameHost = (v) => { try { return !!v && new URL(String(v)).hostname.replace(/^www\./, '') === host; } catch { return false; } };
  const orgScore = (o) => ['name', 'url', 'logo', 'address', 'telephone', 'email', 'sameAs', 'taxID', 'vatID', 'legalName', 'contactPoint'].filter(k => o[k]).length;
  const org = orgs.filter(o => sameHost(o.url) || sameHost(o['@id'])).sort((a, b) => orgScore(b) - orgScore(a))[0]
    || [...orgs].sort((a, b) => orgScore(b) - orgScore(a))[0] || null;
  const orgSameAs = org ? [...new Set([].concat(org.sameAs || []).filter(Boolean))].length : 0;
  const orgFields = org ? ['name', 'url', 'logo', 'address', 'telephone', 'email', 'sameAs', 'taxID', 'vatID', 'legalName', 'contactPoint'].filter(k => org[k]).length : 0;
  const persons = nodes.filter(n => isType(n, /^Person$/));
  const personCreds = persons.some(p => p.name && (p.sameAs || p.jobTitle || p.hasCredential || p.knowsAbout));
  const faqQuestions = nodes.filter(n => isType(n, /^Question$/) && n.acceptedAnswer).length;
  const dates = nodes.map(n => n.dateModified).filter(Boolean).map(d => Date.parse(d)).filter(Number.isFinite);
  const ldDateModified = dates.length ? new Date(Math.max(...dates)).toISOString() : '';

  // Paragrafe: primul <p> după H1 = răspunsul direct; paragrafe de 40–120 de cuvinte = blocuri autonome.
  const paras = [...raw.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(x => strip(x[1])).filter(Boolean);
  const afterH1 = raw.search(/<\/h1>/i);
  const lead = afterH1 >= 0 ? strip(first(raw.slice(afterH1), /<p\b[^>]*>([\s\S]*?)<\/p>/i)) : (paras[0] || '');
  const leadWords = words(lead);
  const autonomousParas = paras.filter(p => { const w = words(p); return w >= 40 && w <= 120; }).length;
  const definitions = (body.match(/\b(?:este|reprezintă|înseamnă|se numește|is an?|refers to|means|est une?|désigne)\b/gi) || []).length + (raw.match(/<dfn\b/gi) || []).length;
  const numbers = (body.match(/\b\d+(?:[.,]\d+)?\s?(?:%|lei|€|eur|ron|ani|zile|ore|firme|clienți|clients)?/gi) || []).length;
  const origin = new URL(finalUrl).origin;
  const hrefs = [...raw.matchAll(/<a\b[^>]*href\s*=\s*["']([^"'#][^"']*)["']/gi)].map(m => { try { return new URL(m[1], finalUrl); } catch { return null; } }).filter(u => u && /^https?:$/.test(u.protocol));
  const externalLinks = new Set(hrefs.filter(u => u.origin !== origin).map(u => u.hostname)).size;
  const internalLinkCount = new Set(hrefs.filter(u => u.origin === origin).map(u => u.pathname)).size;
  const cuiText = body.match(/\b(?:CUI|CIF|cod fiscal|VAT|TVA|SIREN|SIRET)\s*[:#]?\s*(?:RO\s?)?(\d{6,14})/i)?.[1] || '';
  const canonical = linkHref(raw, 'canonical');
  const imgs = [...raw.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
  const lastModifiedHeader = meta.lastModified && Number.isFinite(Date.parse(meta.lastModified)) ? new Date(meta.lastModified).toISOString() : '';
  const headings = [...h1, ...h2].filter(Boolean);
  // v0.5: tipuri de conținut ON-SITE — 2 = pagină dedicată (adresă, titlu sau H1), 1 = menționat în titlurile secțiunilor.
  const path = (() => { try { return decodeURIComponent(new URL(finalUrl).pathname).toLowerCase(); } catch { return ''; } })();
  const head1 = (title + ' ' + (h1[0] || '')).toLowerCase();
  const subheads = [...h2, ...h3].join(' ').toLowerCase();
  const KINDS = {
    research: /studi[iu]|cercet|barometr|research|study|studies|survey|raport|report|étude|recherche/,
    caseStudy: /studi[iu] de caz|studii-de-caz|case[- ]stud|cazul|exemple?|client|înainte|before|étude de cas|references?|portofoliu|portfolio/,
    methodology: /metodolog|methodolog|metodă|metoda|method|cum calcul|cum verific|how we|méthod/,
    limits: /limit|condiți|conditi|termeni|terms|garanți|garanti|disclaimer|conditions|mentions légales/
  };
  const kinds = {};
  for (const [k, re] of Object.entries(KINDS)) kinds[k] = (re.test(path) || re.test(head1)) ? 2 : re.test(subheads) ? 1 : 0;
  const addrNode = org && org.address ? (typeof org.address === 'string' ? org.address : [org.address.streetAddress, org.address.addressLocality, org.address.postalCode].filter(Boolean).join(', ')) : '';
  const sameAsHosts = org ? [...new Set([].concat(org.sameAs || []).map(x => { try { return new URL(String(x)).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } }).filter(Boolean))] : [];
  const textLength = body.length;
  const facts = {
    h1Count: h1.length, title: title.slice(0, 140), titleLength: title.length, h1: h1[0] || '',
    h2Count: h2.length, h3Count: h3.length, textCharacters: textLength, wordCount: words(body),
    canonical: canonical !== null, canonicalSelf: canonical ? (() => { try { const c = new URL(canonical, finalUrl); return c.origin + c.pathname.replace(/\/$/, '') === origin + new URL(finalUrl).pathname.replace(/\/$/, ''); } catch { return false; } })() : false,
    description: hasMeta(raw, 'description'), descriptionLength: (metaContent(raw, 'description') || '').length,
    robotsNoindex: hasMeta(raw, 'robots', 'noindex'), viewport: hasMeta(raw, 'viewport'),
    openGraph: hasMeta(raw, 'og:title') && hasMeta(raw, 'og:description'), ogImage: hasMeta(raw, 'og:image'), twitterCard: hasMeta(raw, 'twitter:card'),
    hreflang: (raw.match(/<link\b[^>]*hreflang=/gi) || []).length,
    jsonLdBlocks: structured, jsonLdInvalid: parsed.length - structured, jsonLdTypes: types.slice(0, 40),
    hasOrganization: !!org, orgFields, orgSameAs, orgTaxId: org ? String(org.taxID || org.vatID || '') : '',
    personWithCredentials: personCreds, personCount: persons.length, breadcrumb: types.includes('BreadcrumbList'),
    faqQuestions, ldDateModified, lastModifiedHeader,
    questions: (body.match(/\?/g) || []).length, questionHeadings: [...h2, ...h3].filter(x => /\?\s*$/.test(x)).length,
    leadWords, autonomousParas, definitions, numbers,
    tables: (raw.match(/<table\b/gi) || []).length, lists: (raw.match(/<(?:ul|ol)\b/gi) || []).length,
    externalLinkDomains: externalLinks, internalLinkCount, cuiText,
    images: imgs.length, imagesWithAlt: imgs.filter(t => /\balt=["'][^"']+["']/i.test(t)).length,
    https: finalUrl.startsWith('https://'), ttfbMs: meta.ttfbMs ?? null,
    hasForm: /<form\b/i.test(raw), hasContact: /mailto:|tel:|whatsapp|\/contact\b/i.test(raw),
    hasPrice: /(?:€|EUR|RON|lei|preț|pret|tarif|price)/i.test(body),
    hasServices: /(?:servicii|serviciile|services|prestări|ofertă|offer)/i.test(body),
    hasAgentSignals: /agent-card|agent\.json|ai\.json|application\/json|api\//i.test(raw),
    kinds, orgName: org ? String(org.legalName || org.name || '').slice(0, 160) : '', orgAddress: String(addrNode).slice(0, 240), orgSameAsHosts: sameAsHosts.slice(0, 40),
  };
  const perspectives = [
    { id: 'om', label: 'OM', checks: [
      ['Titlu principal identificabil', h1.length === 1, 'H1 detectate: ' + h1.length],
      ['Conținut explicativ suficient pentru prima lectură', textLength >= 450, `${textLength} caractere text extrase`],
      ['Punct de contact sau formular identificabil', facts.hasContact || facts.hasForm, 'Detectare din HTML; nu este un test de funcționare'],
      ['Informații comerciale despre servicii', facts.hasServices, 'Indicator lexical orientativ']
    ] },
    { id: 'google', label: 'GOOGLE', checks: [
      ['Titlu HTML prezent', !!title, title || 'Lipsă'],
      ['Un singur H1', h1.length === 1, `Detectate: ${h1.length}`],
      ['Canonical declarat', facts.canonical, 'Prezență, fără confirmarea indexării'],
      ['Meta description declarată', facts.description, 'Prezență în sursa HTML'],
      ['Date structurate JSON-LD parsabile', structured > 0 && facts.jsonLdInvalid === 0, `${structured} blocuri valide`]
    ] },
    { id: 'ai', label: 'AI', checks: [
      ['Text accesibil prin HTML', textLength >= 300, `${textLength} caractere text`],
      ['Întrebare sau titluri explicite', headings.length >= 2 || facts.questions >= 2, `${headings.length} titluri H1/H2`],
      ['Date structurate disponibile', structured > 0, `${structured} blocuri JSON-LD`],
      ['Identitate și servicii descrise', facts.hasServices, 'Test lexical, nu răspuns ChatGPT']
    ] },
    { id: 'a2a', label: 'A2A', checks: [
      ['Formular sau interfață de contact', facts.hasForm || facts.hasContact, 'Nu implică execuție automată'],
      ['Semnale sau legături către capabilități pentru agenți', facts.hasAgentSignals, 'Indiciu, nu interoperabilitate demonstrată'],
      ['Condiții comerciale detectabile', facts.hasPrice, 'Indicator lexical orientativ']
    ] }
  ].map(p => ({ ...p, passed: p.checks.filter(x => x[1]).length, total: p.checks.length, checks: p.checks.map(([name,ok,evidence]) => ({ name, status: ok ? 'detectat' : 'neverificat', evidence })) }));
  return { url: finalUrl, status, title, h1: h1[0] || '', facts, perspectives, _text: body.slice(0, 60000) };
}

// robots.txt: grupuri User-agent → reguli; blocat = „Disallow: /” în grupul botului (sau în „*” dacă botul nu are grup propriu).
function robotsFacts(text) {
  const groups = []; let cur = null, lastWasAgent = false;
  for (const line of text.split(/\r?\n/)) {
    const l = line.replace(/#.*/, '').trim(); if (!l) continue;
    const [k, ...rest] = l.split(':'); const key = k.trim().toLowerCase(), val = rest.join(':').trim();
    if (key === 'user-agent') { if (!lastWasAgent) { cur = { agents: [], disallowAll: false, allowAll: false }; groups.push(cur); } cur.agents.push(val.toLowerCase()); lastWasAgent = true; continue; }
    lastWasAgent = false; if (!cur) continue;
    if (key === 'disallow' && val === '/') cur.disallowAll = true;
    if (key === 'allow' && val === '/') cur.allowAll = true;
  }
  const groupFor = bot => groups.find(g => g.agents.includes(bot.toLowerCase())) || groups.find(g => g.agents.includes('*'));
  const blocked = AI_BOTS.filter(b => { const g = groupFor(b); return g && g.disallowAll && !g.allowAll; });
  const explicit = AI_BOTS.filter(b => groups.some(g => g.agents.includes(b.toLowerCase())));
  const star = groups.find(g => g.agents.includes('*'));
  return { blockedBots: blocked, explicitBots: explicit, disallowAllForStar: !!(star && star.disallowAll && !star.allowAll), sitemapDeclared: /^\s*sitemap\s*:/im.test(text) };
}
async function siteFacts(origin, pageUrl) {
  const get = path => fetchPage(new URL(path, origin), { accept: 'text/plain,application/xml,text/xml,*/*', html: false }).catch(e => ({ status: 0, text: '', error: String(e.message || e).slice(0, 120) }));
  const [robots, llms, sitemap] = await Promise.all([get('/robots.txt'), get('/llms.txt'), get('/sitemap.xml')]);
  const out = {};
  out.robots = robots.status ? { status: robots.status, ...(robots.status === 200 ? robotsFacts(robots.text) : {}) } : { status: 0, error: robots.error };
  out.llms = llms.status ? { status: llms.status, characters: llms.text.length, hasHeading: /^#\s+\S/m.test(llms.text), isHtml: /<html\b/i.test(llms.text.slice(0, 500)) } : { status: 0, error: llms.error };
  if (sitemap.status === 200) {
    const locs = [...sitemap.text.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map(m => m[1]);
    const norm = u => { try { const x = new URL(u); return x.origin + x.pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, ''); } catch { return u; } };
    const target = norm(pageUrl);
    const entry = [...sitemap.text.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)].map(m => m[1]).find(e => norm(e.match(/<loc>\s*([^<]+?)\s*<\/loc>/i)?.[1] || '') === target);
    out.sitemap = { status: 200, isIndex: /<sitemapindex\b/i.test(sitemap.text), locs: locs.length, containsPage: !!entry, pageLastmod: entry?.match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/i)?.[1] || '' };
  } else out.sitemap = sitemap.status ? { status: sitemap.status } : { status: 0, error: sitemap.error };
  return out;
}
function internalLinks(raw, base) {
  const origin = new URL(base).origin; const out = [];
  for (const m of raw.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["']/gi)) {
    const u = safeUrl(m[1], base);
    if (!u || u.origin !== origin || !/^https?:/.test(u.href) || /\.(?:pdf|jpg|png|webp|svg|zip|xml|json)$/i.test(u.pathname)) continue;
    u.search = '';
    if (!out.includes(u.href)) out.push(u.href);
    if (out.length >= 60) break;
  }
  // v0.5: întâi paginile care pot purta dovezi pentru firmă (studii, dovezi, metodologie, despre, contact, termeni).
  const PRIO = /studi|caz|case|dovez|proof|evidence|resurse|resource|metodolog|method|despre|about|contact|termeni|terms|legal|cercet|research|raport|report|barometr/i;
  return out.map((h, i) => ({ h, i, p: PRIO.test(decodeURIComponent(new URL(h).pathname)) ? 0 : 1 })).sort((a, b) => a.p - b.p || a.i - b.i).map(x => x.h).slice(0, 35);
}

// v0.5: confirmarea firmei în registrul public ANAF (gratuit, fără cheie). Orice eroare = NV, nu „firmă inexistentă”.
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const coreName = s => fold(s).replace(/\b(s\.?\s?r\.?\s?l\.?|s\.?\s?a\.?|srl|sa|pfa|ii|snc|scs)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
async function registryRo(cui, pagesOut) {
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const day = new Date().toISOString().slice(0, 10);
    const r = await fetch('https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva', { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json', 'User-Agent': 'AiVenture-3WEBOBS/1.0 (+https://aiventure.ro/three-webs/)' }, body: JSON.stringify([{ cui: Number(cui), data: day }]) });
    if (!r.ok) return { source: 'ANAF', status: 'error', cui, reason: 'HTTP ' + r.status };
    const j = await r.json();
    const f = j?.found?.[0];
    if (!f) return { source: 'ANAF', status: 'notFound', cui, checkedOn: day };
    const g = f.date_generale || {}, a = f.adresa_sediu_social || {}, st = f.stare_inactiv || {};
    const active = !st.statusInactivi && !st.dataRadiere;
    const siteNames = pagesOut.map(p => p.facts.orgName).filter(Boolean);
    const regName = coreName(g.denumire);
    const nameMatch = regName ? (siteNames.some(n => { const c = coreName(n); return c && (c === regName || c.includes(regName) || regName.includes(c)); }) || pagesOut.some(p => coreName(p._text).includes(regName)) ) : null;
    // Registrul are uneori două grafii ale străzii (câmpul structurat și adresa completă): oricare se acceptă.
    const cleanStreet = x => fold(x).replace(/^(str|strada|drm|drumul|bd|bdul|bulevardul|cal|calea|sos|soseaua|al|aleea|spl|splaiul|p-ta|piata)\.?\s+/, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    const streets = [...new Set([a.sdenumire_Strada, (String(g.adresa || '').match(/,\s*([^,]+?),\s*NR\.?/i) || [])[1]].map(cleanStreet).filter(Boolean))];
    const street = streets[0] || '';
    const number = fold(a.snumar_Strada).replace(/[^a-z0-9]/g, '');
    const texts = pagesOut.map(p => fold(p.facts.orgAddress + ' ' + p._text).replace(/[^a-z0-9 ]+/g, ' '));
    const addressMatch = streets.length ? texts.some(t => { const tt = t.replace(/\s+/g, ' '); return streets.some(st => tt.includes(st)) && (!number || t.replace(/\s+/g, '').includes(number)); }) : null;
    return { source: 'ANAF', status: 'found', cui: String(g.cui || cui), checkedOn: day, name: g.denumire || '', address: g.adresa || '', registrationNo: g.nrRegCom || '', caen: g.cod_CAEN || '', registeredOn: g.data_inregistrare || '', active, vat: !!f.inregistrare_scop_Tva?.scpTVA, nameMatch, addressMatch, street: a.sdenumire_Strada || '', number: a.snumar_Strada || '' };
  } catch (e) { return { source: 'ANAF', status: 'error', cui, reason: String(e.name === 'AbortError' ? 'timeout' : (e.message || e)).slice(0, 80) }; }
  finally { clearTimeout(timer); }
}
export async function onRequestPost({ request }) {
  let data;
  try { data = await request.json(); } catch { return json({ error: 'Cerere JSON invalidă' }, 400); }
  const initial = safeUrl(String(data?.url || '').trim());
  if (!initial) return json({ error: 'Introdu un URL public HTTP(S) valid, fără IP privat sau port personalizat.' }, 400);
  const start = Date.now();
  const queue = [initial.href], visited = new Set(), pages = [], errors = [];
  let siteOrigin = initial.origin, siteHref = initial.href;
  while (queue.length && pages.length < MAX_PAGES && visited.size < MAX_PAGES + 3) {
    const url = queue.shift(); if (visited.has(url)) continue; visited.add(url);
    try {
      const first = pages.length === 0;
      const result = await fetchPage(safeUrl(url), { crossDomain: first });
      const finalU = new URL(result.finalUrl);
      if (first) { siteOrigin = finalU.origin; siteHref = finalU.href; }
      else if (bareHost(finalU.hostname) !== bareHost(new URL(siteOrigin).hostname)) throw new Error('Domeniul final diferă');
      pages.push(analyze(result.html, result.finalUrl, result.status, { ttfbMs: result.ttfbMs, lastModified: result.lastModified }));
      if (first) queue.push(...internalLinks(result.html, result.finalUrl).filter(x => !visited.has(x)));
    } catch (error) { errors.push({ url, reason: String(error.message || error).slice(0, 160) }); }
  }
  const sitePromise = siteFacts(siteOrigin, siteHref);
  const site = await sitePromise;
  // v0.5: SITE — cel mai bun nivel găsit pentru fiecare tip de conținut, cu pagina-dovadă și perimetrul citit.
  const content = { pagesRead: pages.length, urls: pages.map(p => p.url) };
  for (const k of ['research', 'caseStudy', 'methodology', 'limits']) {
    const best = pages.map(p => ({ url: p.url, level: p.facts.kinds?.[k] || 0 })).sort((a, b) => b.level - a.level)[0];
    content[k] = best || { url: '', level: 0 };
  }
  site.content = content;
  // v0.5: ENTITY — CUI din pagina introdusă, apoi din celelalte pagini citite; doar coduri fiscale românești.
  const cuiRaw = [pages[0]?.facts.cuiText, pages[0]?.facts.orgTaxId, ...pages.slice(1).flatMap(p => [p.facts.cuiText, p.facts.orgTaxId])].find(x => x && /^(?:RO)?\s?\d{2,10}$/i.test(String(x).trim()));
  const cui = cuiRaw ? String(cuiRaw).replace(/\D/g, '') : '';
  const entity = cui ? await registryRo(cui, pages) : { source: 'ANAF', status: 'noCui' };
  pages.forEach(p => { delete p._text; });
  return json({ product: '3WEBOBS Web X-Ray', version: '0.5', target: siteOrigin, requested: initial.origin, redirected: bareHost(new URL(siteOrigin).hostname) !== bareHost(initial.hostname), scannedAt: new Date().toISOString(), durationMs: Date.now()-start, maxPages: MAX_PAGES, pages, site, entity, errors, limitations: ['Analiză publică, fără acces la Google Search Console', 'AI: evaluare a semnalelor accesibile, nu test real de răspuns ChatGPT', 'A2A: semnale detectate, fără execuție de acțiuni și fără tranzacții', 'Rezultatele sunt indicii tehnice, nu poziții garantate în Google sau AI'] });
}
export function onRequestGet() { return json({ error: 'Folosește POST cu JSON {url}.' }, 405); }
