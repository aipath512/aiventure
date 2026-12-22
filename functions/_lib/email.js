/**
 * AiVenture — trimiterea e-mailurilor de pe aiventure.ro · v1.0 · 2026-11-30
 * Întâi prin Worker-ul central aiventure-email (service binding EMAIL, cheia Resend stă doar acolo);
 * dacă legătura lipsește, prin cheia Resend locală (dacă există); altfel { ok:false } și cererea rămâne în D1.
 */
const escH = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Căsuța firmei + o adresă suplimentară opțională, pusă ca secret în Cloudflare (LEAD_COPIE), niciodată în cod.
export const cutiaFirmei = (env) => [...new Set([env.LEAD_TO || 'contact@aiventure.ro', env.LEAD_COPIE].filter(Boolean))];

/**
 * v1.1 (2026-12-22): tot ce pleacă la un client este cunoscut de firmă — copia exactă se păstrează în D1 (email_trimis)
 * și ajunge în căsuța firmei. `fara_copie: true` doar când apelantul include el copia exactă în notificare.
 */
export async function trimiteEmail(env, m) {
  const r = await trimite(env, m);
  const aleFirmei = cutiaFirmei(env);
  const clienti = (Array.isArray(m.catre) ? m.catre : [m.catre]).filter((e) => !aleFirmei.includes(e) && !/@(aiventure\.ro|5thelement\.ai)$/i.test(String(e)));
  if (r && r.ok && clienti.length) {
    if (env.DB) {
      try {
        await env.DB.prepare('CREATE TABLE IF NOT EXISTS email_trimis (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, catre TEXT NOT NULL, subiect TEXT, html TEXT, resend_id TEXT)').run();
        await env.DB.prepare('INSERT INTO email_trimis (ts, catre, subiect, html, resend_id) VALUES (?,?,?,?,?)').bind(new Date().toISOString(), clienti.join(', '), m.subiect || '', m.html || '', r.id || '').run();
      } catch (_) { /* copia pe e-mail rămâne */ }
    }
    if (!m.fara_copie) await trimite(env, { catre: aleFirmei, subiect: `COPIE · trimis la ${clienti.join(', ')} · ${m.subiect}`, raspuns_la: clienti[0],
      html: `<p style="font:14px system-ui"><b>Trimis clientului:</b> ${escH(clienti.join(', '))}<br><b>Subiect:</b> ${escH(m.subiect)}</p><hr>${m.html || ''}` });
  }
  return r;
}

async function trimite(env, { catre, subiect, html, raspuns_la, expeditor }) {
  const site = 'aiventure.ro';
  if (env.EMAIL && typeof env.EMAIL.trimite === 'function') {
    try { return await env.EMAIL.trimite({ catre, subiect, html, raspuns_la, site, expeditor }); }
    catch (e) { return { ok: false, eroare: 'aiventure-email: ' + String(e?.message || e).slice(0, 200) }; }
  }
  const cheie = env.RESEND_API_KEY || env.RESEND_KEY;
  if (!cheie) return { ok: false, eroare: 'fără legătura EMAIL (aiventure-email) și fără cheie Resend locală' };
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${cheie}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.LEAD_FROM || 'AiVenture <alerts@eu-ai-act-ready.eu>', to: Array.isArray(catre) ? catre : [catre], reply_to: raspuns_la || 'contact@aiventure.ro', subject: subiect, html }) });
    return r.ok ? { ok: true } : { ok: false, eroare: 'Resend ' + r.status + ': ' + (await r.text()).slice(0, 200) };
  } catch (e) { return { ok: false, eroare: String(e?.message || e).slice(0, 200) }; }
}
