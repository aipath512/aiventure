/**
 * AiVenture — WAO™ „Unde să vă trimit raportul?” · /api/wao-raport
 * v1.1 · 2026-11-29 — canal WhatsApp: păstrează raportul 30 de zile și anunță echipa; numărul vine prin WhatsApp, nu se stochează aici.
 * v1.0 · 2026-11-29
 *
 * POST { id, email, gdpr: true, marketing: bool }
 *   - id = cererea WAO tocmai rulată (păstrată tehnic 1 oră, sau 30 de zile cu acord) → raportul se trimite DOAR din ce a generat serverul;
 *     nu se poate trimite conținut arbitrar către adrese arbitrare.
 *   - acordul GDPR este obligatoriu; acordul de marketing e separat, nebifat implicit.
 *   - adresa de email se păstrează 3 ani (regula AiVenture pentru date de contact), apoi se șterge.
 *   - trimitere prin Resend dacă există RESEND_KEY + LEAD_FROM (ca la /api/contact); altfel cererea rămâne în D1
 *     și echipa trimite raportul manual; notificare la LEAD_TO dacă e setat.
 * Limită: 3 emailuri / zi / vizitator.
 */

const TEXT_ACORD_GDPR = 'Sunt de acord ca AiVenture S.R.L. (CUI 51415878) să folosească adresa mea de email pentru a-mi trimite acest raport și să o păstreze 3 ani, cu drept de ștergere oricând la contact@5thelement.ai.';
const TEXT_ACORD_MARKETING = 'Accept să primesc și alte informări AiVenture (cel mult una pe lună).';
const PASTRARE_EMAIL_ZILE = 3 * 365;
const LIMITA_ZI = 3;

// Resend: aceeași cheie ca Worker-ele eu-ai-act (partnership-email-worker, magic-link-worker); expeditor verificat alerts@eu-ai-act-ready.eu.
const RK = env => env.RESEND_API_KEY || env.RESEND_KEY;
const RF = env => env.LEAD_FROM || 'AiVenture <alerts@eu-ai-act-ready.eu>';
const RT = env => env.LEAD_TO || 'contact@5thelement.ai';

const json = (o, s = 200) => new Response(JSON.stringify(o), {
  status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
const emailValid = e => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(e) && e.length <= 200;
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function sha256(text) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

function corpEmail(r) {
  const lista = (titlu, l) => (l && l.length) ? `<h3 style="color:#9a7414;margin:18px 0 6px">${esc(titlu)}</h3><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const rez = r.rezultat || {};
  return `<div style="font-family:Arial,sans-serif;max-width:640px;color:#16181b;line-height:1.5">
<h2 style="margin:0 0 6px">Raportul WAO™ AiVenture</h2>
<p style="color:#5d5a52;margin:0 0 14px">Sarcina: ${esc(r.sarcina)}</p>
${lista('Ce a văzut agentul', rez.vazut)}${lista('Ce a lipsit', rez.lipsa)}${lista('Ce se poate corecta', rez.corectii)}
${(rez.surse || []).length ? `<h3 style="color:#9a7414;margin:18px 0 6px">Surse citite</h3><ul>${rez.surse.map(u => `<li>${esc(u)}</li>`).join('')}</ul>` : ''}
<p style="font-size:12px;color:#5d5a52;margin-top:20px">Data: ${esc(r.data)}<br>Amprentă SHA-256: ${esc(r.sha256 || '')}<br>
Pentru o analiză completă, răspundeți la acest email sau scrieți-ne pe WhatsApp: +40 737 123 540.</p>
<p style="font-size:11px;color:#8a867c">AiVenture S.R.L. · CUI 51415878 · București · aiventure.ro · Ștergerea datelor: contact@5thelement.ai</p></div>`;
}

export async function onRequestPost({ request, env }) {
  if (!env.WAODB) return json({ eroare: 'Serviciul nu este disponibil.' }, 503);
  let b; try { b = await request.json(); } catch (_) { return json({ eroare: 'Cerere invalidă.' }, 400); }
  const id = String(b?.id || '');
  const email = String(b?.email || '').trim().toLowerCase();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ eroare: 'Rulați întâi agentul, apoi cereți raportul.' }, 400);
  if (b?.canal === 'whatsapp') {
    // Raport cerut pe WhatsApp: vizitatorul trimite el mesajul (cu acordul GDPR scris în mesaj); aici doar păstrăm raportul 30 de zile
    // ca echipa să-l poată trimite, și anunțăm echipa. Nu stocăm niciun număr de telefon.
    const acumW = new Date().toISOString();
    const c = await env.WAODB.prepare('SELECT rezultat, sha256, expira_la FROM wao_cereri WHERE id = ?').bind(id).first();
    if (!c || c.expira_la < acumW) return json({ eroare: 'Raportul a expirat (se păstrează o oră). Rulați din nou agentul.' }, 410);
    await env.WAODB.prepare('UPDATE wao_cereri SET expira_la = MAX(expira_la, ?) WHERE id = ?').bind(new Date(Date.now() + 30 * 864e5).toISOString(), id).run();
    if (RK(env) && RF(env) && RT(env)) {
      try { await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${RK(env)}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: RF(env), to: [RT(env)], subject: 'WAO · raport cerut pe WhatsApp (cod ' + id.slice(0, 8) + ')', html: corpEmail({ ...JSON.parse(c.rezultat), sha256: c.sha256 }) }) }); } catch (_) {}
    }
    return json({ ok: true });
  }
  if (!emailValid(email)) return json({ eroare: 'Adresa de email nu pare corectă.' }, 400);
  if (b?.gdpr !== true) return json({ eroare: 'Pentru a vă trimite raportul avem nevoie de acordul dumneavoastră.' }, 400);
  const marketing = b?.marketing === true;
  const acum = new Date().toISOString();

  const cerere = await env.WAODB.prepare('SELECT rezultat, sha256, expira_la FROM wao_cereri WHERE id = ?').bind(id).first();
  if (!cerere || !cerere.rezultat || cerere.expira_la < acum) return json({ eroare: 'Raportul a expirat (se păstrează o oră). Rulați din nou agentul.' }, 410);

  const ip = request.headers.get('cf-connecting-ip') || '0';
  const zi = acum.slice(0, 10);
  const cheie = 'email|' + (await sha256('wao-raport|' + zi + '|' + ip)).slice(0, 32);
  await env.WAODB.prepare('DELETE FROM wao_limita WHERE zi < ?').bind(zi).run();
  const rand = await env.WAODB.prepare('SELECT numar FROM wao_limita WHERE cheie = ?').bind(cheie).first();
  if (rand && rand.numar >= LIMITA_ZI) return json({ eroare: 'Ați cerut deja 3 rapoarte azi. Scrieți-ne pe WhatsApp: +40 737 123 540.' }, 429);
  await env.WAODB.prepare('INSERT INTO wao_limita (cheie, zi, numar) VALUES (?, ?, 1) ON CONFLICT(cheie) DO UPDATE SET numar = numar + 1').bind(cheie, zi).run();

  const r = { ...JSON.parse(cerere.rezultat), sha256: cerere.sha256 };
  // Cererea cu email cerut se păstrează cât e nevoie ca raportul să poată fi trimis manual (30 de zile), nu doar 1 oră.
  const expiraCerere = new Date(Date.now() + 30 * 864e5).toISOString();
  await env.WAODB.prepare('UPDATE wao_cereri SET expira_la = MAX(expira_la, ?) WHERE id = ?').bind(expiraCerere, id).run();

  const idRap = crypto.randomUUID();
  const expiraEmail = new Date(Date.now() + PASTRARE_EMAIL_ZILE * 864e5).toISOString();
  const textAcord = TEXT_ACORD_GDPR + (marketing ? ' | ' + TEXT_ACORD_MARKETING : '');

  let trimis = false;
  if (RK(env) && RF(env)) {
    try {
      const rr = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RK(env)}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: RF(env), to: [email], reply_to: RT(env) || 'contact@5thelement.ai', subject: 'Raportul WAO™ AiVenture', html: corpEmail(r) })
      });
      trimis = rr.ok;
      if (RT(env)) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${RK(env)}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: RF(env), to: [RT(env)], subject: `WAO · raport cerut de ${email}${trimis ? '' : ' (DE TRIMIS MANUAL)'}`, html: `<p>Email: ${esc(email)} · marketing: ${marketing ? 'da' : 'nu'}</p>` + corpEmail(r) })
        });
      }
    } catch (_) { trimis = false; }
  }

  await env.WAODB.prepare('DELETE FROM wao_rapoarte WHERE expira_la < ?').bind(acum).run();
  await env.WAODB.prepare('INSERT INTO wao_rapoarte (id, id_cerere, email, creat_la, expira_la, acord_gdpr, acord_marketing, text_acord, trimis) VALUES (?,?,?,?,?,1,?,?,?)')
    .bind(idRap, id, email, acum, expiraEmail, marketing ? 1 : 0, textAcord, trimis ? 1 : 0).run();

  return json({ ok: true, trimis, mesaj: trimis ? 'Raportul a fost trimis pe email. Verificați și folderul Spam.' : 'Am primit cererea. Raportul vă este trimis pe email de echipa AiVenture în cel mult o zi lucrătoare.' });
}
