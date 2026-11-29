/**
 * AiVenture — WAO™ agent în timp real · /api/wao
 * v1.3 · 2026-11-29 — Firecrawl ca rezervă când TinyFish atinge cota zilnică (FIRECRAWL_API_KEY, max 40 pagini/zi).
 * v1.2 · 2026-11-29 — răspunsul include pagini_urls (paginile citite), folosite de urmărire.
 * v1.1 · 2026-11-29 — fiecare rulare păstrată tehnic 1 oră (pentru trimiterea raportului pe email); cu acord 30 de zile.
 * v1.0 · 2026-11-29
 *
 * Ce face:
 *   POST /api/wao   { sarcina, acord, id_vizitator? }
 *     1. Dacă sarcina cere un browser care apasă butoane / se autentifică (profil Google, formulare, cerere de ofertă)
 *        → răspunde { mod: "whatsapp" } — acele rulări costă și se fac la cerere.
 *     2. Altfel: căutare web + citirea paginilor (gratuite la furnizor, în cota zilnică) → rezumat AI Cloudflare
 *        → { vazut, lipsa, corectii, surse, data, sha256 }.
 *     3. Dacă vizitatorul a bifat acordul: înregistrarea completă în R2 (sursa de adevăr) + index în D1, păstrare 30 de zile.
 *   DELETE /api/wao?id=…  → șterge înregistrarea (id-ul îl are doar vizitatorul, în istoricul de pe telefonul lui).
 *
 * Limite: 3 rulări gratuite / zi / vizitator (amprentă IP + zi, nu IP-ul în clar); max 5 pagini citite pe rulare.
 *
 * Legături (wrangler.toml): AI (Workers AI), WAODB (D1 aiventure-wao), WAOR2 (R2 aiventure-wao-jurnal, opțional până e creat).
 * Secret (Cloudflare Pages → Settings → Variables and Secrets): TINYFISH_API_KEY.
 */

const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const LIMITA_ZI = 3;
const PASTRARE_ZILE = 30;
const MAX_PAGINI = 5;
const CUVINTE_BROWSER = [
  'profil google', 'profilul google', 'google business', 'google maps', 'harta google',
  'formular', 'completeaz', 'cere ofert', 'cerere de ofert', 'să-mi ceară ofert', 'sa-mi ceara ofert',
  'autentific', 'login', 'logheaz', 'parol', 'contul meu', 'rezerv', 'programare', 'trimite mesaj', 'cumpără', 'plătește'
];

const json = (o, s = 200) => new Response(JSON.stringify(o), {
  status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

async function sha256(text) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

function domenii(text) {
  const re = /\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:ro|eu|com|net|org|info|biz|io|ai|fr|de|it|es|uk|md|dev|app|shop|store|online|site)(?:\/[^\s,;)]*)?)/gi;
  const out = [];
  for (const m of text.matchAll(re)) {
    let u = m[1].replace(/[.,;:!?]+$/, '');
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    try { const x = new URL(u); if (!out.some(o => new URL(o).hostname === x.hostname)) out.push(x.origin + (x.pathname === '/' ? '/' : x.pathname)); } catch (_) {}
  }
  return out.slice(0, 2);
}

async function tf(env, url, init) {
  const r = await fetch(url, { ...init, headers: { 'X-API-Key': env.TINYFISH_API_KEY, 'content-type': 'application/json', ...(init?.headers || {}) } });
  if (!r.ok) { const t = await r.text(); const e = new Error('furnizor ' + r.status); e.status = r.status; e.body = t.slice(0, 300); throw e; }
  return r.json();
}

// Firecrawl = rezervă pentru citiri în masă: intră doar când TinyFish își atinge cota gratuită zilnică (402/429).
// Plafon propriu: FC_ZI pagini/zi, ca să nu consume tot abonamentul lunar (1.000 credite/lună, 1 credit = 1 pagină).
const FC_ZI = 40;
async function firecrawl(env, urls) {
  if (!env.FIRECRAWL_API_KEY || !env.WAODB || !urls.length) return null;
  const zi = new Date().toISOString().slice(0, 10), cheie = 'firecrawl|' + zi;
  const r0 = await env.WAODB.prepare('SELECT numar FROM wao_limita WHERE cheie = ?').bind(cheie).first();
  const ramase = FC_ZI - (r0?.numar || 0);
  if (ramase <= 0) return null;
  const lot = urls.slice(0, ramase);
  const rez = await Promise.all(lot.map(async url => {
    try {
      const r = await fetch('https://api.firecrawl.dev/v2/scrape', {
        method: 'POST', headers: { Authorization: 'Bearer ' + env.FIRECRAWL_API_KEY, 'content-type': 'application/json' },
        body: JSON.stringify({ url, formats: ['markdown'], onlyMainContent: true, maxAge: 0 })
      });
      if (!r.ok) return null;
      const j = await r.json();
      return j?.data ? { url: j.data.metadata?.sourceURL || url, final_url: j.data.metadata?.url || url, title: j.data.metadata?.title || '', text: j.data.markdown || '' } : null;
    } catch (_) { return null; }
  }));
  await env.WAODB.prepare('INSERT INTO wao_limita (cheie, zi, numar) VALUES (?, ?, ?) ON CONFLICT(cheie) DO UPDATE SET numar = numar + ?').bind(cheie, zi, lot.length, lot.length).run();
  return { results: rez.filter(Boolean), sursa: 'firecrawl' };
}

async function ruleaza(env, sarcina) {
  const site = domenii(sarcina);
  const gazde = site.map(u => new URL(u).hostname.replace(/^www\./, ''));
  const interogare = sarcina.replace(/site-ul meu:\s*/i, '').replace(/(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+\S*/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);

  const q = new URLSearchParams({ query: interogare || sarcina.slice(0, 300), location: 'RO', language: 'ro', purpose: 'Sarcină de afaceri cerută de un vizitator: ' + sarcina.slice(0, 500) });
  if (gazde.length) q.set('exclude_domains', gazde.join(','));
  const cautare = await tf(env, 'https://api.search.tinyfish.ai?' + q.toString(), { method: 'GET' });
  const rezultate = (cautare.results || []).slice(0, 8);

  const deCitit = [...site, ...rezultate.map(r => r.url)].filter((u, i, a) => u && a.indexOf(u) === i).slice(0, MAX_PAGINI);
  let pagini = [];
  if (deCitit.length) {
    let f;
    try {
      f = await tf(env, 'https://api.fetch.tinyfish.ai', {
        method: 'POST',
        body: JSON.stringify({ urls: deCitit, format: 'markdown', ttl: 86400, per_url_timeout_ms: 25000, purpose: 'Sarcină de afaceri: ' + sarcina.slice(0, 500) })
      });
    } catch (e) {
      if (e.status !== 402 && e.status !== 429) throw e;
      f = await firecrawl(env, deCitit);
      if (!f) throw e;
    }
    pagini = (f.results || []).map(p => ({ url: p.final_url || p.url, titlu: p.title || '', text: String(p.text || '').slice(0, 5000) }));
  }

  const context = [
    'REZULTATE CĂUTARE:',
    ...rezultate.map((r, i) => `[C${i + 1}] ${r.title} — ${r.url}\n${(r.snippet || '').slice(0, 400)}`),
    '',
    'PAGINI CITITE:',
    ...pagini.map((p, i) => `[P${i + 1}] ${p.titlu} — ${p.url}${gazde.some(g => p.url.includes(g)) ? ' (SITE-UL VIZITATORULUI)' : ''}\n${p.text}`)
  ].join('\n').slice(0, 24000);

  const sistem = `Ești agentul WAO al AiVenture. Răspunzi în română, formal (dumneavoastră), concis.
Folosești EXCLUSIV informațiile din CONTEXT. Nu inventa cifre, nume sau fapte. Dacă informația lipsește, spune că nu a fost găsită.
Nu numi concurenți pe nume; descrie-i generic („un concurent”, „3 din 5 site-uri”). Prețurile le poți da ca interval.
Răspunde DOAR cu JSON valid: {"vazut":["…"],"lipsa":["…"],"corectii":["…"],"surse":["URL-uri din context folosite"]}.
Fiecare listă: 1–5 propoziții scurte și concrete.`;
  const ai = await env.AI.run(MODEL, {
    messages: [{ role: 'system', content: sistem }, { role: 'user', content: `SARCINA: ${sarcina}\n\nCONTEXT:\n${context}` }],
    max_tokens: 900, temperature: 0.2, response_format: { type: 'json_object' }
  });
  let r = ai?.response;
  if (typeof r === 'string') { const m = r.match(/\{[\s\S]*\}/); try { r = JSON.parse(m ? m[0] : r); } catch (_) { r = null; } }
  const lista = v => Array.isArray(v) ? v.map(x => String(x).slice(0, 400)).filter(Boolean).slice(0, 5) : [];
  const cunoscute = new Set([...rezultate.map(x => x.url), ...pagini.map(x => x.url)]);
  return {
    vazut: lista(r?.vazut), lipsa: lista(r?.lipsa), corectii: lista(r?.corectii),
    surse: lista(r?.surse).filter(u => cunoscute.has(u)).slice(0, 5),
    pagini_citite: pagini.length, rezultate_cautare: rezultate.length,
    pagini_urls: pagini.map(x => x.url).slice(0, MAX_PAGINI)
  };
}

async function limita(env, ip) {
  if (!env.WAODB) return true;
  const zi = new Date().toISOString().slice(0, 10);
  const cheie = (await sha256('wao|' + zi + '|' + ip)).slice(0, 32);
  await env.WAODB.prepare('DELETE FROM wao_limita WHERE zi < ?').bind(zi).run();
  const rand = await env.WAODB.prepare('SELECT numar FROM wao_limita WHERE cheie = ?').bind(cheie).first();
  if (rand && rand.numar >= LIMITA_ZI) return false;
  await env.WAODB.prepare('INSERT INTO wao_limita (cheie, zi, numar) VALUES (?, ?, 1) ON CONFLICT(cheie) DO UPDATE SET numar = numar + 1').bind(cheie, zi).run();
  return true;
}

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch (_) { return json({ eroare: 'Cerere invalidă.' }, 400); }
  const sarcina = String(body?.sarcina || '').trim().slice(0, 1000);
  const acord = body?.acord === true;
  if (sarcina.length < 8) return json({ eroare: 'Scrieți ce să facă agentul, cu adresa site-ului dumneavoastră.' }, 400);

  const mic = sarcina.toLowerCase();
  if (CUVINTE_BROWSER.some(c => mic.includes(c))) {
    return json({ mod: 'whatsapp', motiv: 'Sarcina cere un agent care apasă butoane sau intră în conturi. Această rulare se face la cerere și vi-o confirmăm pe WhatsApp.' });
  }
  if (!env.TINYFISH_API_KEY || !env.AI) {
    return json({ mod: 'whatsapp', motiv: 'Agentul în timp real nu este încă pornit. Trimiteți cererea pe WhatsApp.' });
  }
  const ip = request.headers.get('cf-connecting-ip') || '0';
  if (!(await limita(env, ip))) {
    return json({ mod: 'whatsapp', motiv: `Ați folosit cele ${LIMITA_ZI} rulări gratuite de azi. Pentru mai multe, scrieți-ne pe WhatsApp.` });
  }

  let rez;
  try { rez = await ruleaza(env, sarcina); }
  catch (e) {
    const scump = e.status === 402 || e.status === 429;
    return json({ mod: 'whatsapp', motiv: scump ? 'Cota gratuită a agentului s-a terminat pentru azi. Trimiteți cererea pe WhatsApp.' : 'Agentul nu a putut citi web-ul acum. Trimiteți cererea pe WhatsApp.' });
  }

  const id = crypto.randomUUID();
  const data = new Date().toISOString();
  const inregistrare = { id, data, sarcina, rezultat: rez, sursa: 'aiventure.ro/wao', versiune: 'wao-1.0' };
  const canonic = JSON.stringify(inregistrare);
  const amprenta = await sha256(canonic);

  // Fără acord: păstrare tehnică 1 oră (doar ca butonul „Unde să vă trimit raportul?” să poată trimite exact acest raport).
  // Cu acord: 30 de zile, plus înregistrarea completă în R2.
  let salvat = false;
  if (env.WAODB) {
    const expira = new Date(Date.now() + (acord ? PASTRARE_ZILE * 864e5 : 36e5)).toISOString();
    const cheieR2 = `jurnal/${data.slice(0, 10)}/${id}.json`;
    try {
      if (acord && env.WAOR2) await env.WAOR2.put(cheieR2, canonic, { httpMetadata: { contentType: 'application/json' }, customMetadata: { sha256: amprenta, expira } });
      const site = domenii(sarcina)[0] || null;
      await env.WAODB.prepare('DELETE FROM wao_cereri WHERE expira_la < ?').bind(data).run();
      await env.WAODB.prepare('INSERT INTO wao_cereri (id, creat_la, expira_la, site, sarcina, tip, stare, sha256, r2_cheie, acord, rezultat) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
        .bind(id, data, expira, site, sarcina, 'citire', acord ? 'pastrat' : 'temporar', amprenta, acord && env.WAOR2 ? cheieR2 : null, acord ? 1 : 0, canonic).run();
      salvat = acord;
    } catch (_) { salvat = false; }
  }
  return json({ mod: 'gata', id, data, sha256: amprenta, salvat, ...rez });
}

export async function onRequestDelete({ request, env }) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[0-9a-f-]{36}$/i.test(id) || !env.WAODB) return json({ eroare: 'Identificator invalid.' }, 400);
  const rand = await env.WAODB.prepare('SELECT r2_cheie FROM wao_cereri WHERE id = ?').bind(id).first();
  if (rand?.r2_cheie && env.WAOR2) await env.WAOR2.delete(rand.r2_cheie);
  await env.WAODB.prepare('DELETE FROM wao_cereri WHERE id = ?').bind(id).run();
  return json({ sters: true });
}
