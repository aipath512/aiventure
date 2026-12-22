/**
 * AiVenture — trimiterea e-mailurilor de pe aiventure.ro · v1.0 · 2026-11-30
 * Întâi prin Worker-ul central aiventure-email (service binding EMAIL, cheia Resend stă doar acolo);
 * dacă legătura lipsește, prin cheia Resend locală (dacă există); altfel { ok:false } și cererea rămâne în D1.
 */
export async function trimiteEmail(env, { catre, subiect, html, raspuns_la, expeditor }) {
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
