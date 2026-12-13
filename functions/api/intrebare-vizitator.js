/**
 * /api/intrebare-vizitator v1.2 (2026-12-13) — v1.2: telefon WhatsApp opțional — întrebarea unui vizitator din chatul ghidului /intrebari/<domeniu>/.
 *  1. verifică originea și lungimea; maximum 5 întrebări / zi / IP (amprentă SHA-256, IP-ul nu se păstrează)
 *  2. salvează în D1 aiventure-leads, tabela intrebari_vizitatori (întrebare, e-mail opțional, pagina, data)
 *  3. dacă a lăsat e-mail: confirmare imediată prin aiventure-email (service binding EMAIL)
 *  4. anunță pe Telegram prin botul aiventure-telegram-control (/vizitator); dacă botul nu răspunde, întrebarea rămâne salvată
 */
const BOT = 'https://aiventure-telegram-control.aipath512.workers.dev/vizitator';
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
async function sha(s) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, '0')).join(''); }

export async function onRequestPost({ request, env, waitUntil }) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return json({ ok: false, error: 'Origine neacceptată.' }, 403);
  const raw = await request.text();
  if (raw.length > 3000) return json({ ok: false, error: 'Întrebarea e prea lungă.' }, 413);
  let b; try { b = JSON.parse(raw); } catch { return json({ ok: false, error: 'Cerere invalidă.' }, 400); }
  const q = clean(b.q, 500), email = clean(b.email, 120).toLowerCase(), page = clean(b.page, 200), dom = clean(b.dom, 20).replace(/[^a-z0-9-]/g, '');
  if (q.length < 8) return json({ ok: false, error: 'Scrieți întrebarea în câteva cuvinte.' }, 400);
  let tel = clean(b.tel, 25).replace(/[^\d+]/g, '');
  if (tel.startsWith('00')) tel = tel.slice(2); else if (tel.startsWith('+')) tel = tel.slice(1); else if (/^0\d{9}$/.test(tel)) tel = '40' + tel.slice(1);
  if (tel && !/^\d{8,15}$/.test(tel)) return json({ ok: false, error: 'Numărul de telefon nu pare corect.' }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: 'Adresa de e-mail nu pare corectă.' }, 400);
  if (!env.DB) return json({ ok: false, error: 'Serviciul nu este disponibil momentan. Scrieți-ne pe WhatsApp: +40 737 123 540.' }, 503);
  const day = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get('cf-connecting-ip') || '';
  const who = (await sha(ip + '|' + day)).slice(0, 32);
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS intrebari_vizitatori (id INTEGER PRIMARY KEY AUTOINCREMENT, creat TEXT NOT NULL, zi TEXT NOT NULL, cine TEXT NOT NULL, domeniu TEXT, pagina TEXT, intrebare TEXT NOT NULL, email TEXT, stare TEXT DEFAULT \'noua\')').run();
  try { await env.DB.prepare('ALTER TABLE intrebari_vizitatori ADD COLUMN telefon TEXT').run(); } catch (_) { /* există deja */ }
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM intrebari_vizitatori WHERE zi = ? AND cine = ?').bind(day, who).first();
  if (n && n.n >= 5) return json({ ok: false, error: 'Ați trimis deja 5 întrebări azi. Scrieți-ne pe WhatsApp: +40 737 123 540.' }, 429);
  const r = await env.DB.prepare('INSERT INTO intrebari_vizitatori (creat, zi, cine, domeniu, pagina, intrebare, email, telefon) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(new Date().toISOString(), day, who, dom, page, q, email || null, tel || null).run();
  const id = r && r.meta && r.meta.last_row_id;
  if (email && env.EMAIL) {
    const h = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    waitUntil(env.EMAIL.trimite({
      catre: email, site: 'aiventure.ro', subiect: 'Am primit întrebarea dumneavoastră · AiVenture',
      html: `<p>Bună ziua,</p><p>Am primit întrebarea dumneavoastră: <em>„${h(q)}”</em></p>
<p>Vă scriem pe această adresă când răspunsul este publicat în <a href="https://aiventure.ro/intrebari/${h(dom || 'geo')}/">ghidul nostru</a>.</p>
<p>Cu stimă,<br>Dan Ionescu<br>Fondator, AiVenture S.R.L. · București<br>contact@aiventure.ro · WhatsApp +40 737 123 540</p>
<p style="font-size:12px;color:#777">Adresa dumneavoastră este folosită doar pentru acest răspuns.</p>`
    }).catch(() => {}));
  }
  waitUntil(fetch(BOT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-AiVenture-Site': 'aiventure.ro' }, body: JSON.stringify({ id, q, email, tel, page, dom }) }).catch(() => {}));
  return json({ ok: true });
}
