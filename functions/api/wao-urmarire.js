/**
 * AiVenture — WAO™ URMĂRIRE (monitorizare concurență, prețuri, oferte) · /api/wao-urmarire
 * v1.1 · 2026-11-29 — Firecrawl ca rezervă când TinyFish atinge cota zilnică (FIRECRAWL_API_KEY, max 40 pagini/zi).
 * v1.0 · 2026-11-29
 *
 * Funcția business: agentul reia aceleași pagini (concurenți, prețuri, oferte) zilnic sau săptămânal și
 * trimite raport DOAR când se schimbă ceva relevant. Fiecare verificare rămâne în istoric, cu amprentă SHA-256.
 *
 *   POST   { id, frecventa: "zilnic"|"saptamanal", canal: "email"|"whatsapp", contact, gdpr: true }
 *          → pornește urmărirea pornind de la o cerere WAO deja rulată (aceleași pagini), punct de plecare = acum.
 *   GET    ?id=…            → starea urmăririi + istoricul verificărilor (contactul mascat).
 *   DELETE ?id=…            → oprește urmărirea și șterge contactul și textele paginilor.
 *   POST   ?run=1           → robotul programat (GitHub Actions, din oră în oră) verifică urmăririle scadente.
 *                             Sigur de apelat public: procesează doar ce e scadent, max 8 pe apel.
 *
 * Reguli: urmărirea durează 90 de zile (se poate reporni); max 3 urmăriri active pe contact; max 150 active în total
 * (cota gratuită a furnizorului: 1.000 de pagini/zi); contactul se păstrează cât e activă urmărirea, apoi se șterge.
 * Email: prin Resend (RESEND_KEY + LEAD_FROM), ca /api/contact. WhatsApp: mesajele automate cer WhatsApp Business API
 * (plătit), deci alerta merge la LEAD_TO cu mențiunea „de trimis pe WhatsApp” și echipa o transmite.
 */

const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const ZILE_URMARIRE = 90;
const MAX_PE_CONTACT = 3;
const MAX_ACTIVE = 150;
const PE_APEL = 8;
const TEXT_ACORD = 'Sunt de acord ca AiVenture S.R.L. (CUI 51415878) să folosească adresa/numărul meu pentru a-mi trimite rapoartele acestei urmăriri, pe durata ei (max. 90 de zile), cu drept de oprire și ștergere oricând.';

// Resend: aceeași cheie ca Worker-ele eu-ai-act (partnership-email-worker, magic-link-worker); expeditor verificat alerts@eu-ai-act-ready.eu.
const RK = env => env.RESEND_API_KEY || env.RESEND_KEY;
const RF = env => env.LEAD_FROM || 'AiVenture <alerts@eu-ai-act-ready.eu>';
const RT = env => env.LEAD_TO || 'contact@5thelement.ai';

const json = (o, s = 200) => new Response(JSON.stringify(o), {
  status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function sha256(text) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const normal = t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 8000);
const masca = c => c.includes('@') ? c.replace(/^(.).*?(@.*)$/, '$1***$2') : c.replace(/^(\+?\d{3}).*(\d{2})$/, '$1*****$2');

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

async function citeste(env, urls) {
  const r = await fetch('https://api.fetch.tinyfish.ai', {
    method: 'POST',
    headers: { 'X-API-Key': env.TINYFISH_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ urls, format: 'markdown', ttl: 0, per_url_timeout_ms: 25000, purpose: 'Monitorizare schimbări prețuri și ofertă pentru o firmă' })
  });
  let j;
  if (!r.ok) {
    if (r.status === 402 || r.status === 429) j = await firecrawl(env, urls);
    if (!j) { const e = new Error('furnizor ' + r.status); e.status = r.status; throw e; }
  } else j = await r.json();
  return (j.results || []).map(p => ({ url: p.url, text: normal(p.text) }));
}

async function trimiteEmail(env, catre, subiect, html) {
  if (!RK(env) || !RF(env)) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${RK(env)}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: RF(env), to: [catre], reply_to: RT(env) || 'contact@5thelement.ai', subject: subiect, html })
    });
    return r.ok;
  } catch (_) { return false; }
}

async function porneste(request, env) {
  let b; try { b = await request.json(); } catch (_) { return json({ eroare: 'Cerere invalidă.' }, 400); }
  const id = String(b?.id || '');
  const frecventa = b?.frecventa === 'saptamanal' ? 'saptamanal' : 'zilnic';
  const canal = b?.canal === 'whatsapp' ? 'whatsapp' : 'email';
  let contact = String(b?.contact || '').trim();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ eroare: 'Rulați întâi agentul, apoi porniți urmărirea.' }, 400);
  if (b?.gdpr !== true) return json({ eroare: 'Bifați acordul ca să putem trimite rapoartele.' }, 400);
  if (canal === 'email') {
    contact = contact.toLowerCase();
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(contact) || contact.length > 200) return json({ eroare: 'Adresa de email nu pare corectă.' }, 400);
  } else {
    contact = contact.replace(/[\s().-]/g, '');
    if (/^07\d{8}$/.test(contact)) contact = '+4' + contact;
    if (!/^\+\d{9,15}$/.test(contact)) return json({ eroare: 'Numărul de WhatsApp nu pare corect (ex. 07xx xxx xxx).' }, 400);
  }
  if (!env.TINYFISH_API_KEY) return json({ eroare: 'Agentul în timp real nu este încă pornit.' }, 503);

  const acum = new Date().toISOString();
  const cerere = await env.WAODB.prepare('SELECT sarcina, rezultat, expira_la FROM wao_cereri WHERE id = ?').bind(id).first();
  if (!cerere || cerere.expira_la < acum) return json({ eroare: 'Cererea a expirat (se păstrează o oră). Rulați din nou agentul.' }, 410);
  const rez = JSON.parse(cerere.rezultat || '{}').rezultat || {};
  const urls = (rez.pagini_urls || rez.surse || []).slice(0, 5);
  if (!urls.length) return json({ eroare: 'Agentul nu a găsit pagini de urmărit pentru această sarcină. Reformulați, cu site-ul dumneavoastră.' }, 422);

  const pe = await env.WAODB.prepare('SELECT COUNT(*) n FROM wao_urmariri WHERE activ = 1 AND contact = ?').bind(contact).first();
  if ((pe?.n || 0) >= MAX_PE_CONTACT) return json({ eroare: `Aveți deja ${MAX_PE_CONTACT} urmăriri active. Opriți una sau scrieți-ne pe WhatsApp.` }, 429);
  const tot = await env.WAODB.prepare('SELECT COUNT(*) n FROM wao_urmariri WHERE activ = 1').first();
  if ((tot?.n || 0) >= MAX_ACTIVE) return json({ eroare: 'Locurile gratuite de urmărire sunt ocupate. Scrieți-ne pe WhatsApp.' }, 429);

  let pagini;
  try { pagini = await citeste(env, urls); } catch (_) { return json({ eroare: 'Agentul nu a putut citi paginile acum. Încercați mai târziu.' }, 503); }
  if (!pagini.length) return json({ eroare: 'Paginile nu au putut fi citite. Încercați mai târziu.' }, 503);

  const idU = crypto.randomUUID();
  const expira = new Date(Date.now() + ZILE_URMARIRE * 864e5).toISOString();
  const st = [env.WAODB.prepare('INSERT INTO wao_urmariri (id, id_cerere, sarcina, urluri, frecventa, canal, contact, text_acord, creat_la, expira_la, ultima_rulare, activ) VALUES (?,?,?,?,?,?,?,?,?,?,?,1)')
    .bind(idU, id, cerere.sarcina, JSON.stringify(pagini.map(p => p.url)), frecventa, canal, contact, TEXT_ACORD, acum, expira, acum)];
  for (const p of pagini) st.push(env.WAODB.prepare('INSERT INTO wao_urmariri_pagini (id_urmarire, url, sha256, text, verificat_la) VALUES (?,?,?,?,?)').bind(idU, p.url, await sha256(p.text), p.text, acum));
  const amprenta = await sha256(JSON.stringify({ idU, acum, pagini: pagini.map(p => p.url) }));
  st.push(env.WAODB.prepare('INSERT INTO wao_urmariri_rulari (id, id_urmarire, data, schimbari, rezumat, sha256, notificat) VALUES (?,?,?,?,?,?,0)')
    .bind(crypto.randomUUID(), idU, acum, 0, `Punct de plecare: ${pagini.length} pagini memorate.`, amprenta));
  await env.WAODB.prepare('UPDATE wao_cereri SET expira_la = MAX(expira_la, ?) WHERE id = ?').bind(expira, id).run();
  await env.WAODB.batch(st);

  if (RT(env)) await trimiteEmail(env, RT(env), `WAO · urmărire nouă (${canal}, ${frecventa})`, `<p>Contact: ${esc(contact)}</p><p>Sarcina: ${esc(cerere.sarcina)}</p><p>Pagini: ${pagini.map(p => esc(p.url)).join('<br>')}</p>`);
  return json({ ok: true, id_urmarire: idU, frecventa, canal, pagini: pagini.length, expira_la: expira,
    mesaj: `Urmărirea a pornit (${frecventa === 'zilnic' ? 'zilnic' : 'săptămânal'}, ${pagini.length} pagini). Primiți raport doar când se schimbă ceva, timp de ${ZILE_URMARIRE} de zile.` });
}

async function verifica(env, u) {
  const acum = new Date().toISOString();
  const urls = JSON.parse(u.urluri || '[]');
  const vechi = (await env.WAODB.prepare('SELECT url, sha256, text FROM wao_urmariri_pagini WHERE id_urmarire = ?').bind(u.id).all()).results || [];
  const noi = await citeste(env, urls);
  const schimbate = [];
  const st = [];
  for (const p of noi) {
    const h = await sha256(p.text);
    const v = vechi.find(x => x.url === p.url);
    if (v && v.sha256 !== h) schimbate.push({ url: p.url, inainte: v.text.slice(0, 3000), acum: p.text.slice(0, 3000) });
    st.push(env.WAODB.prepare('INSERT INTO wao_urmariri_pagini (id_urmarire, url, sha256, text, verificat_la) VALUES (?,?,?,?,?) ON CONFLICT(id_urmarire, url) DO UPDATE SET sha256 = excluded.sha256, text = excluded.text, verificat_la = excluded.verificat_la').bind(u.id, p.url, h, p.text, acum));
  }
  let rezumat = schimbate.length ? '' : 'Nicio schimbare pe paginile urmărite.';
  let relevant = false;
  if (schimbate.length && env.AI) {
    const ai = await env.AI.run(MODEL, {
      messages: [
        { role: 'system', content: 'Compari două versiuni ale acelorași pagini web pentru o firmă care își urmărește concurența. Răspunzi în română, formal. Ignori schimbările fără importanță (date curente, contoare, reclame, cookie). Raportezi doar schimbări de preț, servicii, pachete, oferte, promoții, contact. Nu numi firmele, spune „un concurent”. Răspunde DOAR JSON: {"relevant":true|false,"schimbari":["…"]}' },
        { role: 'user', content: `SARCINA URMĂRITĂ: ${u.sarcina}\n\n` + schimbate.map((s, i) => `[P${i + 1}] ${s.url}\nÎNAINTE:\n${s.inainte}\n\nACUM:\n${s.acum}`).join('\n\n---\n\n').slice(0, 22000) }
      ], max_tokens: 600, temperature: 0.1, response_format: { type: 'json_object' }
    });
    let r = ai?.response; if (typeof r === 'string') { const m = r.match(/\{[\s\S]*\}/); try { r = JSON.parse(m ? m[0] : r); } catch (_) { r = null; } }
    relevant = !!r?.relevant && Array.isArray(r?.schimbari) && r.schimbari.length > 0;
    rezumat = relevant ? r.schimbari.map(x => String(x).slice(0, 400)).slice(0, 6).join('\n') : 'Pagini modificate, dar fără schimbări relevante de preț sau ofertă.';
  }
  const amprenta = await sha256(JSON.stringify({ id: u.id, acum, rezumat, pagini: noi.map(p => p.url) }));
  let notificat = 0;
  if (relevant) {
    const html = `<div style="font-family:Arial,sans-serif;max-width:640px;line-height:1.5"><h2>WAO™ · s-a schimbat ceva</h2><p style="color:#5d5a52">Urmărire: ${esc(u.sarcina)}</p><ul>${rezumat.split('\n').map(x => `<li>${esc(x)}</li>`).join('')}</ul><p style="font-size:12px;color:#5d5a52">Data: ${esc(acum)} · SHA-256: ${esc(amprenta)}<br>Oprire oricând: aiventure.ro/wao/ → „Urmăririle mele” → Oprește.</p></div>`;
    if (u.canal === 'email') notificat = (await trimiteEmail(env, u.contact, 'WAO™ · schimbare la concurență', html)) ? 1 : 0;
    if (RT(env)) await trimiteEmail(env, RT(env), `WAO · schimbare · ${u.canal === 'whatsapp' ? 'DE TRIMIS PE WHATSAPP la ' + u.contact : u.contact + (notificat ? '' : ' (DE TRIMIS MANUAL)')}`, html);
  }
  st.push(env.WAODB.prepare('INSERT INTO wao_urmariri_rulari (id, id_urmarire, data, schimbari, rezumat, sha256, notificat) VALUES (?,?,?,?,?,?,?)').bind(crypto.randomUUID(), u.id, acum, relevant ? 1 : 0, rezumat, amprenta, notificat));
  st.push(env.WAODB.prepare('UPDATE wao_urmariri SET ultima_rulare = ? WHERE id = ?').bind(acum, u.id));
  await env.WAODB.batch(st);
  return relevant;
}

async function robot(env) {
  if (!env.TINYFISH_API_KEY) return json({ ok: false, motiv: 'fără cheie' });
  const acum = Date.now();
  await env.WAODB.prepare("UPDATE wao_urmariri SET activ = 0, contact = '' WHERE activ = 1 AND expira_la < ?").bind(new Date(acum).toISOString()).run();
  const zi = new Date(acum - 20 * 36e5).toISOString(), sapt = new Date(acum - 6.5 * 864e5).toISOString();
  const { results } = await env.WAODB.prepare(
    "SELECT * FROM wao_urmariri WHERE activ = 1 AND ((frecventa = 'zilnic' AND ultima_rulare < ?) OR (frecventa = 'saptamanal' AND ultima_rulare < ?)) ORDER BY ultima_rulare LIMIT ?"
  ).bind(zi, sapt, PE_APEL).all();
  let verificate = 0, cuSchimbari = 0, erori = 0;
  for (const u of results || []) {
    try { if (await verifica(env, u)) cuSchimbari++; verificate++; }
    catch (e) { erori++; if (e.status === 402 || e.status === 429) break; }
  }
  return json({ ok: true, verificate, cu_schimbari: cuSchimbari, erori });
}

export async function onRequestPost({ request, env }) {
  if (!env.WAODB) return json({ eroare: 'Serviciul nu este disponibil.' }, 503);
  if (new URL(request.url).searchParams.get('run') === '1') return robot(env);
  return porneste(request, env);
}

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[0-9a-f-]{36}$/i.test(id) || !env.WAODB) return json({ eroare: 'Identificator invalid.' }, 400);
  const u = await env.WAODB.prepare('SELECT id, sarcina, frecventa, canal, contact, creat_la, expira_la, ultima_rulare, activ FROM wao_urmariri WHERE id = ?').bind(id).first();
  if (!u) return json({ eroare: 'Urmărirea nu există.' }, 404);
  const { results } = await env.WAODB.prepare('SELECT data, schimbari, rezumat, sha256, notificat FROM wao_urmariri_rulari WHERE id_urmarire = ? ORDER BY data DESC LIMIT 60').bind(id).all();
  return json({ ...u, contact: u.contact ? masca(u.contact) : '', istoric: results || [] });
}

export async function onRequestDelete({ request, env }) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[0-9a-f-]{36}$/i.test(id) || !env.WAODB) return json({ eroare: 'Identificator invalid.' }, 400);
  await env.WAODB.batch([
    env.WAODB.prepare("UPDATE wao_urmariri SET activ = 0, contact = '' WHERE id = ?").bind(id),
    env.WAODB.prepare('DELETE FROM wao_urmariri_pagini WHERE id_urmarire = ?').bind(id)
  ]);
  return json({ oprit: true });
}
