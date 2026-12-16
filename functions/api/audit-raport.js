/**
 * AiVenture — raportul complet al auditului gratuit, trimis pe email · /api/audit-raport
 * v1.1 · 2026-11-30 — trimitere prin Worker-ul central aiventure-email (service binding EMAIL).
 * v1.0 · 2026-11-30
 *
 * POST { url, email, gdpr: true, marketing: bool, utm }
 *   - raportul se construiește DOAR pe server: verificarea site-ului se rulează din nou (/api/3webobs-scan),
 *     iar răspunsurile AI se citesc din baza D1 (tabela audit_ai, scrisă de AI LENS /api/lens-quick azi).
 *     Nu se poate trimite conținut arbitrar către adrese arbitrare.
 *   - acord GDPR obligatoriu; acordul de marketing e separat, nebifat implicit. Adresa se păstrează 3 ani.
 *   - trimitere prin Resend (aceeași cheie ca WAO); fără cheie, cererea rămâne în D1 și echipa trimite manual.
 *   - echipa (LEAD_TO) primește o copie: lead nou cu site, email și raport.
 * Limită: 3 rapoarte / zi / vizitator.
 */
import { onRequestPost as scaneaza } from './3webobs-scan.js';
import { construiesteRaport } from '../../assets/audit-explica.js';
import { trimiteEmail } from '../_lib/email.js';

const TEXT_ACORD_GDPR = 'Sunt de acord ca AiVenture S.R.L. (CUI 51415878) să folosească adresa mea de email pentru a-mi trimite acest raport și să o păstreze 3 ani, cu drept de ștergere oricând la contact@aiventure.ro.';
const TEXT_ACORD_MARKETING = 'Accept să primesc și alte informări AiVenture (cel mult una pe lună).';
const LIMITA_ZI = 3;
const RT = env => env.LEAD_TO || 'contact@5thelement.ai';

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const emailValid = e => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(e) && e.length <= 200;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function domeniuDin(v) {
  try { v = String(v || '').trim(); if (!/^https?:\/\//i.test(v)) v = 'https://' + v; const h = new URL(v).hostname.toLowerCase().replace(/^www\./, ''); return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(h) ? h : null; } catch { return null; }
}
async function sha256(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

const ETICHETA_CUNOASTE = { DA: 'te cunoaște', PARTIAL: 'te cunoaște parțial', NU: 'nu te cunoaște' };

function corpEmail(domeniu, r, data, utm = {}) {
  const p = new URLSearchParams({serviciu:'01',site:domeniu,utm_source:'audit_report',utm_medium:'email',utm_campaign:'seo_chatgpt_geo',utm_content:'geo01'});
  for (const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) if (typeof utm?.[k]==='string' && utm[k].trim()) p.set(k,utm[k].slice(0,150));
  const paidURL = esc('https://aiventure.ro/servicii-geo/?'+p.toString()+'#cerere');
  const h3 = t => `<h3 style="color:#9a7414;margin:22px 0 8px;font-size:17px">${esc(t)}</h3>`;
  const top = r.top3.length ? h3('Primele lucruri de corectat') + '<ol style="padding-left:20px">' + r.top3.map(t =>
    `<li style="margin:0 0 10px"><b>${esc(t.titlu)}</b><br><span style="color:#5d5a52">Ce pierzi:</span> ${esc(t.pierdere)}<br><span style="color:#5d5a52">Ce faci:</span> ${esc(t.corectie)}</li>`).join('') + '</ol>' : '';
  const ai = h3('Ce răspund motoarele AI despre firma ta') + (r.motoare.length ? r.motoare.map(m => m.status === 'PASS'
    ? `<div style="border:1px solid #e2dccd;border-radius:8px;padding:12px 14px;margin:0 0 10px"><b>${esc(m.motor)}</b> <span style="color:#5d5a52;font-size:13px">(${esc(m.mod)}) · ${esc(ETICHETA_CUNOASTE[m.rezultat.te_cunoaste] || '')}</span>
<p style="margin:8px 0 4px"><i>Fără site:</i> ${esc(m.rezultat.raspuns_fara_site)}</p><p style="margin:4px 0"><i>Din site:</i> ${esc(m.rezultat.ce_intelege_din_site)}</p>
${m.rezultat.lipseste.length ? `<p style="margin:4px 0"><i>Îi lipsește clientului:</i> ${m.rezultat.lipseste.map(esc).join('; ')}</p>` : ''}
<p style="margin:4px 0"><i>Te-ar recomanda:</i> ${esc(m.rezultat.ar_recomanda)} — ${esc(m.rezultat.de_ce)}</p></div>`
    : `<p style="color:#5d5a52"><b>${esc(m.motor)}</b>: indisponibil la momentul testului.</p>`).join('') : '<p style="color:#5d5a52">Răspunsurile AI nu au fost disponibile la momentul testului.</p>');
  const site = h3('Ce am verificat pe site') + r.sectiuni.map(s => `<p style="margin:12px 0 4px"><b>${esc(s.titlu)}</b> — ${s.trecute} din ${s.total} în regulă</p><ul style="margin:0;padding-left:20px">` +
    s.verificari.map(v => `<li>${v.ok ? '✓' : '✗'} ${esc(v.nume)}${v.ok ? '' : `<br><span style="color:#5d5a52">${esc(v.pierdere)} Ce faci: ${esc(v.corectie)}</span>`}</li>`).join('') + '</ul>').join('');
  return `<div style="font-family:Arial,sans-serif;max-width:660px;color:#16181b;line-height:1.5">
<h2 style="margin:0 0 4px">Raportul auditului gratuit AiVenture</h2>
<p style="color:#5d5a52;margin:0 0 6px">Site: <b>${esc(domeniu)}</b> · ${esc(data)}</p>
${top}${ai}${site}
${h3('Ce urmează')}<p>Acest test arată semnalele publice observate și răspunsurile disponibile azi. Următorul pas, opțional: <b>Verificare profesională GEO — 290 lei + TVA</b>, până la 20 de întrebări în patru motoare AI, cu raport în 48 de ore. <a href="${paidURL}">Solicită verificarea profesională</a>.
Răspundeți la acest email sau scrieți-ne pe WhatsApp: <a href="https://wa.me/40737123540">+40 737 123 540</a>.</p>
<p style="font-size:12px;color:#5d5a52;margin-top:18px">Limite: verificarea site-ului citește până la 5 pagini publice. ChatGPT, Claude și Gemini răspund prin API din cunoștințele modelului, Perplexity cu căutare pe web; răspunsul din aplicația pe care o folosește un client poate fi diferit. Nicio recomandare AI nu poate fi garantată.</p>
<p style="font-size:11px;color:#8a867c">AiVenture S.R.L. · CUI 51415878 · București · aiventure.ro · Ștergerea datelor: contact@aiventure.ro</p></div>`;
}

export async function onRequestPost({ request, env }) {
  if (!env.WAODB) return json({ eroare: 'Serviciul nu este disponibil.' }, 503);
  let b; try { b = await request.json(); } catch { return json({ eroare: 'Cerere invalidă.' }, 400); }
  const domeniu = domeniuDin(b?.url);
  const email = String(b?.email || '').trim().toLowerCase();
  if (!domeniu) return json({ eroare: 'Rulați întâi verificarea site-ului.' }, 400);
  if (!emailValid(email)) return json({ eroare: 'Adresa de email nu pare corectă.' }, 400);
  if (b?.gdpr !== true) return json({ eroare: 'Pentru a vă trimite raportul avem nevoie de acordul dumneavoastră.' }, 400);
  const marketing = b?.marketing === true;
  const acum = new Date().toISOString(); const zi = acum.slice(0, 10);

  const ip = request.headers.get('cf-connecting-ip') || '0';
  const cheie = 'e|' + (await sha256('audit-raport|' + zi + '|' + ip)).slice(0, 32);
  await env.WAODB.prepare('DELETE FROM audit_limita WHERE zi < ?').bind(zi).run();
  const rand = await env.WAODB.prepare('SELECT numar FROM audit_limita WHERE cheie = ?').bind(cheie).first();
  if (rand && rand.numar >= LIMITA_ZI) return json({ eroare: 'Ați cerut deja 3 rapoarte azi. Scrieți-ne pe WhatsApp: +40 737 123 540.' }, 429);
  await env.WAODB.prepare('INSERT INTO audit_limita (cheie, zi, numar) VALUES (?, ?, 1) ON CONFLICT(cheie) DO UPDATE SET numar = numar + 1').bind(cheie, zi).run();

  let scan = null;
  try {
    const rs = await scaneaza({ request: new Request('https://aiventure.ro/api/3webobs-scan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: 'https://' + domeniu + '/' }) }) });
    scan = await rs.json();
  } catch { scan = null; }
  let motoare = [];
  try {
    const a = await env.WAODB.prepare('SELECT rezultat FROM audit_ai WHERE domeniu = ? AND zi = ?').bind(domeniu, zi).first();
    if (a) motoare = JSON.parse(a.rezultat);
  } catch {}
  const r = construiesteRaport(scan, motoare);
  const data = new Date().toLocaleString('ro-RO', { timeZone: 'Europe/Bucharest' });
  const html = corpEmail(domeniu, r, data, b?.utm);

  const notificare = RT(env);
  const r1 = await trimiteEmail(env, { catre: email, subiect: `Raportul auditului gratuit · ${domeniu}`, html, raspuns_la: notificare });
  const trimis = !!r1.ok, motiv = r1.ok ? '' : String(r1.eroare || '').slice(0, 300);
  await trimiteEmail(env, { catre: notificare, subiect: `Lead audit · ${domeniu} · ${email}${trimis ? '' : ' (DE TRIMIS MANUAL)'}`, raspuns_la: email,
    html: `<p>Lead nou din /audit/: <b>${esc(domeniu)}</b> · ${esc(email)} · marketing: ${marketing ? 'da' : 'nu'} · sursa: ${esc(JSON.stringify(b?.utm || {}).slice(0, 300))}</p>` + html });

  const expira = new Date(Date.now() + 3 * 365 * 864e5).toISOString();
  await env.WAODB.prepare('INSERT INTO audit_rapoarte (id, domeniu, email, creat_la, expira_la, acord_gdpr, acord_marketing, text_acord, trimis, utm, motiv) VALUES (?,?,?,?,?,1,?,?,?,?,?)')
    .bind(crypto.randomUUID(), domeniu, email, acum, expira, marketing ? 1 : 0, TEXT_ACORD_GDPR + (marketing ? ' | ' + TEXT_ACORD_MARKETING : ''), trimis ? 1 : 0, JSON.stringify(b?.utm || {}).slice(0, 500), motiv).run();

  return json({ ok: true, trimis, mesaj: trimis ? 'Raportul a fost trimis. Verificați și folderul Spam.' : 'Cererea a fost înregistrată. Trimiterea raportului nu este încă confirmată; echipa AiVenture va verifica livrarea.' });
}
