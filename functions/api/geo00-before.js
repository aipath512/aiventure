/**
 * /api/geo00-before v1.1 (2026-12-22: e-mailul și site-ul în subiect; copie în Gmail) — înregistrarea BEFORE a unei verificări GEO-00.
 *
 * POST  { url, email, scannedAt, rezultate:{ geo:{pct,sum,max,acoperire,items[]}, plus:{...} } }
 *   1. construiește înregistrarea BEFORE (URL testat, e-mail, timestamp, rezultate) ca JSON canonic;
 *   2. calculează SHA-256 pe exact acești octeți;
 *   3. trimite amprenta la un calendar OpenTimestamps și construiește fișierul .ots (în așteptare
 *      de confirmare Bitcoin; se poate actualiza ulterior cu `ots upgrade`);
 *   4. salvează lead-ul (tabela `lead`) și înregistrarea (tabela `geo00_before`) în D1;
 *   5. trimite clientului interpretarea (v1.1; max. 3 pe zi la aceeași adresă, 200 pe zi în total);
 *   6. trimite notificarea pe e-mail (Worker-ul central aiventure-email).
 *
 * GET   /api/geo00-before?id=<uuid>&f=json|ots|html  → descarcă înregistrarea / dovada .ots.
 *       Identificatorul este un UUID aleator, cunoscut doar de cine a primit e-mailul.
 */
import { trimiteEmail, cutiaFirmei } from '../_lib/email.js';
import { interpretare } from '../_lib/geo00-interpretare.js';

const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
const clean = (v, max = 500) => String(v == null ? '' : v).trim().slice(0, max);
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const esc = (v) => String(v == null ? '—' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const b64 = (u8) => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

// Antetul standard al unui fișier .ots (DetachedTimestampFile), versiunea 1, operația SHA-256 (0x08).
// Interpretarea pleacă automat doar pe mail de firmă: domeniul adresei = domeniul site-ului verificat (v1.2, 2026-12-22).
const PUBLICE = /^(gmail|googlemail|yahoo|ymail|outlook|hotmail|live|msn|icloud|me|aol|proton|protonmail|gmx|mail|zoho|zohomail|yandex)\.[a-z.]+$/i;
const mailDeFirma = (email, url) => {
  const d = email.split('@').pop().toLowerCase(), h = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  return !PUBLICE.test(d) && (d === h || h.endsWith('.' + d) || d.endsWith('.' + h));
};
const OTS_MAGIC = new Uint8Array([0x00, 0x4f, 0x70, 0x65, 0x6e, 0x54, 0x69, 0x6d, 0x65, 0x73, 0x74, 0x61, 0x6d, 0x70, 0x73, 0x00, 0x00, 0x50, 0x72, 0x6f, 0x6f, 0x66, 0x00, 0xbf, 0x89, 0xe2, 0xe8, 0x84, 0xe8, 0x92, 0x94]);
const CALENDARS = ['https://a.pool.opentimestamps.org', 'https://b.pool.opentimestamps.org', 'https://a.pool.eternitywall.com'];

async function otsStamp(digest) {
  for (const cal of CALENDARS) {
    try {
      const r = await fetch(cal + '/digest', {
        method: 'POST',
        headers: { Accept: 'application/vnd.opentimestamps.v1', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: digest,
      });
      if (!r.ok) continue;
      const resp = new Uint8Array(await r.arrayBuffer());
      const out = new Uint8Array(OTS_MAGIC.length + 2 + digest.length + resp.length);
      let o = 0;
      out.set(OTS_MAGIC, o); o += OTS_MAGIC.length;
      out[o++] = 0x01;          // versiunea formatului
      out[o++] = 0x08;          // operația de amprentare a fișierului: SHA-256
      out.set(digest, o); o += digest.length;
      out.set(resp, o);
      return { ok: true, calendar: cal, ots: out };
    } catch (_) { /* încearcă următorul calendar */ }
  }
  return { ok: false };
}

function normItems(list, max = 200) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, max).map((x) => ({
    nr: Number.isInteger(x?.nr) ? x.nr : null,
    semnal: clean(x?.semnal, 120),
    rezultat: clean(x?.rezultat, 40),
    scor: Number.isInteger(x?.scor) ? x.scor : null,
    dovada: clean(x?.dovada, 300),
  }));
}
function normBlock(b, items) {
  return {
    scor_pct: Number.isFinite(b?.pct) ? b.pct : null,
    puncte: Number.isFinite(b?.sum) ? b.sum : null,
    maxim: Number.isFinite(b?.max) ? b.max : null,
    acoperire: clean(b?.acoperire, 20),
    semnale: normItems(b?.items, items),
  };
}

export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch (_) { return J({ ok: false, error: 'Nu am putut citi cererea.' }, 400); }
  if (clean(d.companie_website)) return J({ ok: true, message: 'Mulțumim.' });

  const email = clean(d.email, 200);
  const url = clean(d.url, 300);
  if (!validEmail(email)) return J({ ok: false, error: 'Adresa de e-mail nu pare validă.' }, 400);
  try { const u = new URL(url); if (!/^https?:$/.test(u.protocol)) throw 0; } catch (_) { return J({ ok: false, error: 'Rulați întâi verificarea unui URL.' }, 400); }

  const id = crypto.randomUUID();
  const ts = new Date().toISOString();
  const record = {
    tip: 'AiVenture GEO-00 · înregistrare BEFORE',
    versiune: '1.0',
    id,
    url_testat: url,
    email,
    timestamp_utc: ts,
    scanare_utc: clean(d.scannedAt, 40) || null,
    pagina: 'https://aiventure.ro/servicii-geo/geo-00/',
    rezultate: {
      geo_28: normBlock(d.rezultate?.geo, 28),
      semnale_167: normBlock(d.rezultate?.plus, 167),
    },
    nota: 'Semnalele neverificate (NV) sunt excluse din scor. Scorul măsoară pregătirea informațională, nu garantează recomandări AI.',
  };
  const jsonText = JSON.stringify(record, null, 2) + '\n';
  const bytes = new TextEncoder().encode(jsonText);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const sha256 = hex(digest);
  const ots = await otsStamp(digest);

  let saved = false, potTrimite = false;
  if (env.DB) {
    try {
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS geo00_before (
        id TEXT PRIMARY KEY, ts TEXT NOT NULL, url TEXT, email TEXT,
        json TEXT NOT NULL, sha256 TEXT NOT NULL, ots_b64 TEXT, ots_calendar TEXT)`).run();
      const ieri = new Date(Date.now() - 864e5).toISOString();
      const c = await env.DB.prepare('SELECT COUNT(*) AS total, SUM(CASE WHEN lower(email) = lower(?) THEN 1 ELSE 0 END) AS adresa FROM geo00_before WHERE ts > ?').bind(email, ieri).first();
      potTrimite = ((c?.adresa || 0) < 3 || /@aiventure\.ro$/i.test(email)) && (c?.total || 0) < 200;
      await env.DB.prepare('INSERT INTO geo00_before (id, ts, url, email, json, sha256, ots_b64, ots_calendar) VALUES (?,?,?,?,?,?,?,?)')
        .bind(id, ts, url, email, jsonText, sha256, ots.ok ? b64(ots.ots) : null, ots.ok ? ots.calendar : null).run();
      await env.DB.prepare(`INSERT INTO lead (website, email, tip, obiectiv, mesaj, ua, country, ts, lead_uid, landing_page)
        VALUES (?,?,?,?,?,?,?,?,?,?)`)
        .bind(url, email, 'geo-00-interpretare', 'Interpretare GEO-00 (BEFORE)', 'SHA-256 ' + sha256,
          clean(request.headers.get('user-agent'), 300), request.headers.get('cf-ipcountry') || '', ts, id, '/servicii-geo/geo-00/').run();
      saved = true;
    } catch (_) { saved = false; }
  }

  const base = new URL(request.url).origin + '/api/geo00-before?id=' + id;
  const g = record.rezultate.geo_28, p = record.rezultate.semnale_167;
  const rows = (list) => list.map((x) => `<tr><td>${esc(x.nr)}</td><td>${esc(x.semnal)}</td><td>${esc(x.rezultat)}</td><td style="color:#666">${esc(x.dovada)}</td></tr>`).join('');
  const html = `<div style="font:14px/1.5 system-ui;color:#171717">
<p style="font-size:18px;line-height:1.6;margin:0 0 14px"><b>E-mail:</b> <a href="mailto:${esc(email)}">${esc(email)}</a><br><b>Site:</b> <a href="${esc(url)}">${esc(url)}</a></p>
<h2 style="margin:0 0 8px">GEO-00 · înregistrare BEFORE</h2>
<table style="border-collapse:collapse">
<tr><td style="padding:2px 12px 2px 0;color:#666">URL testat</td><td>${esc(url)}</td></tr>
<tr><td style="padding:2px 12px 2px 0;color:#666">E-mail dat</td><td>${esc(email)}</td></tr>
<tr><td style="padding:2px 12px 2px 0;color:#666">Timestamp (UTC)</td><td>${esc(ts)}</td></tr>
<tr><td style="padding:2px 12px 2px 0;color:#666">Scor GEO (28)</td><td>${esc(g.scor_pct)}/100 · ${esc(g.puncte)}/${esc(g.maxim)} · acoperire ${esc(g.acoperire)}</td></tr>
<tr><td style="padding:2px 12px 2px 0;color:#666">167 semnale</td><td>${esc(p.puncte)}/${esc(p.maxim)} · acoperire ${esc(p.acoperire)}</td></tr>
<tr><td style="padding:2px 12px 2px 0;color:#666">SHA-256</td><td style="font-family:monospace;word-break:break-all">${sha256}</td></tr>
<tr><td style="padding:2px 12px 2px 0;color:#666">OpenTimestamps</td><td>${ots.ok ? 'trimis la ' + esc(ots.calendar) + ' · confirmarea în blockchain-ul Bitcoin apare în câteva ore' : 'calendar indisponibil la momentul înregistrării'}</td></tr>
</table>
<p>Fișiere: <a href="${base}&f=json">înregistrarea BEFORE (.json)</a>${ots.ok ? ` · <a href="${base}&f=ots">dovada .ots</a>` : ''}<br>
<small style="color:#666">Verificare: amprenta SHA-256 a fișierului .json trebuie să fie identică cu cea de mai sus; fișierul .ots se verifică pe opentimestamps.org.</small></p>
<h3>Cele 28 de criterii GEO</h3><table style="border-collapse:collapse;font-size:13px">${rows(g.semnale)}</table>
<h3>Cele 167 de semnale (verificate)</h3><table style="border-collapse:collapse;font-size:13px">${rows(p.semnale)}</table>
</div>`;
  let client = null, trimisClientului = '';
  const firma = mailDeFirma(email, url);
  if (saved) {
    const m = interpretare({ url, geo: record.rezultate.geo_28.semnale, plus: record.rezultate.semnale_167.semnale });
    if (m) {
      if (firma && potTrimite) client = await trimiteEmail(env, { fara_copie: true, catre: email, subiect: m.subiect, html: m.html, raspuns_la: 'contact@aiventure.ro', expeditor: 'contact@5thelement.ai' });
      // Copia exactă a mesajului primit de client intră în notificarea firmei.
      trimisClientului = `<h2 style="margin:22px 0 6px">${client?.ok ? 'Ce a primit clientul, exact' : 'Interpretarea pregătită, NETRIMISĂ'}</h2><p style="margin:0 0 8px"><b>Către:</b> ${esc(email)}<br><b>Subiect:</b> ${esc(m.subiect)}</p><div style="border:2px solid #0755a6;border-radius:10px;padding:10px;max-width:640px">${m.html}</div><h2 style="margin:26px 0 8px">Datele verificării</h2>`;
    }
  }
  const stareClient = client?.ok ? 'trimisă automat clientului' : 'NETRIMISĂ — răspundeți-i dumneavoastră' + (!firma ? ' (adresa nu este pe domeniul site-ului verificat)' : client?.eroare ? ' (' + client.eroare + ')' : !potTrimite ? ' (limita zilnică atinsă)' : '');
  const mail = await trimiteEmail(env, {
    catre: cutiaFirmei(env),
    expeditor: 'contact@5thelement.ai',   // ajunge în Inbox, nu în dosarul Notification
    subiect: `Cerere GEO-00 · ${email} · ${url} · GEO ${g.scor_pct ?? '—'}/100`,
    html: html.replace('</p>', () => `<br><b>Interpretarea:</b> ${esc(stareClient)}</p>${trimisClientului}`),
    raspuns_la: email,
  });

  if (!saved && !(mail && mail.ok)) return J({ ok: false, error: 'Nu am putut înregistra cererea. Scrieți-ne pe WhatsApp la +40737123540.' }, 503);
  return J({ ok: true, message: 'Mulțumim. Am înregistrat rezultatul.', id, sha256, ots: ots.ok, saved, trimis_client: !!(client && client.ok), mail_firma: firma, notified: !!(mail && mail.ok) });
}

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  const id = clean(u.searchParams.get('id'), 64);
  if (!/^[0-9a-f-]{36}$/.test(id) || !env.DB) return new Response('Not found', { status: 404 });
  let row;
  try { row = await env.DB.prepare('SELECT * FROM geo00_before WHERE id = ?').bind(id).first(); } catch (_) { row = null; }
  if (!row) return new Response('Not found', { status: 404 });
  const f = u.searchParams.get('f');
  const name = 'GEO-00_BEFORE_' + row.ts.slice(0, 10) + '_' + id.slice(0, 8);
  if (f === 'ots') {
    if (!row.ots_b64) return new Response('Dovada .ots nu există pentru această înregistrare.', { status: 404 });
    return new Response(unb64(row.ots_b64), { headers: { 'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename="${name}.json.ots"`, 'X-Robots-Tag': 'noindex' } });
  }
  return new Response(row.json, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}.json"`, 'X-Robots-Tag': 'noindex' } });
}
