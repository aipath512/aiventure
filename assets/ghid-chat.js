/* Ghid întrebări AiVenture — chat pe telefon + filtru pe desktop. v1.2 · 2026-12-13 (v1.2: 🎤 vorbiți întrebarea, 🔊 ascultați răspunsul — vocea telefonului, fără cost)
   Datele: /intrebari/<domeniu>/index.json (generat de scripts/intrebari.py). Căutarea rulează în browser, fără AI, fără cost.
   Întrebările negăsite se trimit la botul Telegram (/vizitator), cu limită pe zi. */
{
  const root = document.getElementById('gc');
  if (root) {
    const dom = root.dataset.dom, label = root.dataset.label, endpoint = root.dataset.send;
    const log = root.querySelector('.gc-log'), form = root.querySelector('.gc-form'), input = root.querySelector('.gc-in');
    let data = null, caps = {}, capOrder = [], idf = () => 1;
    const norm = (s) => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const STOP = new Set(['ce', 'este', 'sunt', 'cum', 'care', 'cat', 'cata', 'cate', 'pentru', 'despre', 'firma', 'firmei', 'mea', 'meu', 'mele', 'imi', 'ma', 'sa', 'se', 'si', 'in', 'la', 'de', 'pe', 'cu', 'un', 'o', 'al', 'ale', 'ai', 'ul', 'din', 'nu', 'mai', 'sau', 'eu', 'noi', 'dumneavoastra', 'vreau', 'pot', 'poate', 'daca', 'the', 'are', 'aveti', 'avem', 'vostru', 'voastra', 'nostru', 'noastra', 'unei', 'unui', 'cel', 'cea', 'cele', 'cei', 'fie', 'fost', 'acum', 'asta', 'acest', 'aceasta']);
    const toks = (s) => norm(s).split(/[^a-z0-9.]+/).filter((w) => w.length > 2 && !STOP.has(w));
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const load = async () => {
      if (data) return data;
      const r = await fetch(`/intrebari/${dom}/index.json`, { cache: 'no-cache' });
      const j = await r.json(); data = j.intrebari; caps = Object.fromEntries(j.capitole); capOrder = j.capitole.map((x) => x[0]);
      for (const x of data) { x._q = toks(x.q); x._a = toks(x.a); }
      const df = {}; for (const x of data) for (const w of new Set([...x._q, ...x._a])) df[w] = (df[w] || 0) + 1;
      idf = (w) => Math.log(1 + data.length / (1 + (df[w] || 0)));
      return data;
    };
    // ---- voce: citire cu voce (speechSynthesis) și dictare (SpeechRecognition), ambele ale telefonului ----
    const TTS = 'speechSynthesis' in window;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let speaking = null;
    const speak = (text, btn) => {
      if (!TTS) return;
      speechSynthesis.cancel();
      if (speaking === btn) { speaking = null; btn.textContent = '🔊 Ascultați'; return; }
      const u = new SpeechSynthesisUtterance(text); u.lang = 'ro-RO'; u.rate = 1;
      const v = speechSynthesis.getVoices().find((x) => /^ro/i.test(x.lang)); if (v) u.voice = v;
      u.onend = u.onerror = () => { if (speaking === btn) { speaking = null; btn.textContent = '🔊 Ascultați'; } };
      speaking = btn; btn.textContent = '⏹ Opriți'; speechSynthesis.speak(u);
    };
    const mic = root.querySelector('.gc-mic');
    if (mic && SR) {
      mic.hidden = false;
      let rec = null;
      mic.addEventListener('click', () => {
        if (rec) { rec.stop(); return; }
        try {
          rec = new SR(); rec.lang = 'ro-RO'; rec.interimResults = true; rec.maxAlternatives = 1;
          mic.classList.add('on'); mic.setAttribute('aria-label', 'Opriți dictarea');
          rec.onresult = (e) => { input.value = [...e.results].map((r) => r[0].transcript).join(' '); };
          rec.onend = () => { mic.classList.remove('on'); mic.setAttribute('aria-label', 'Vorbiți întrebarea'); const go = input.value.trim(); rec = null; if (go) form.requestSubmit(); };
          rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') say('Microfonul nu este permis în acest browser. Scrieți întrebarea mai jos.'); };
          rec.start();
        } catch (_) { rec = null; mic.classList.remove('on'); }
      });
    }
    const say = (html, who = 'bot') => {
      const d = document.createElement('div'); d.className = 'gc-msg gc-' + who; d.innerHTML = html;
      log.appendChild(d); d.scrollIntoView({ block: who === 'me' ? 'end' : 'start', behavior: 'smooth' }); return d;
    };
    const chips = (items) => '<div class="gc-chips">' + items.map(([k, t]) => `<button type="button" class="gc-chip" data-k="${esc(k)}">${esc(t)}</button>`).join('') + '</div>';
    const menu = () => say('Alegeți un subiect sau scrieți întrebarea dumneavoastră mai jos.' + chips(capOrder.map((c) => ['c:' + c, c + ' · ' + caps[c]])));
    const answer = (x) => {
      const first = x.a.split(';;')[0];
      const short = first.length > 420 ? first.slice(0, 410).replace(/\s+\S*$/, '') + '…' : first;
      const d = say(`<b>${esc(x.q)}</b><br>${esc(short)}<br><a href="/intrebari/${dom}/${x.slug}/">Pagina completă →</a>` + (TTS ? ' <button type="button" class="gc-say" aria-label="Ascultați răspunsul">🔊 Ascultați</button>' : '') + chips([['menu', 'Alt subiect']]));
      const sb = d.querySelector('.gc-say');
      if (sb) sb.addEventListener('click', () => speak(x.q + '. ' + x.a.replace(/;;/g, ' '), sb));
    };
    const search = (q) => {
      const t = toks(q); if (!t.length) return [];
      return data.map((x) => {
        let s = 0, inQ = 0;
        for (const w of t) {
          const k = idf(w);
          if (x._q.some((v) => v === w)) { s += 3 * k; inQ++; } else if (w.length > 4 && x._q.some((v) => v.length > 4 && v.slice(0, 5) === w.slice(0, 5))) { s += 2 * k; inQ++; }
          if (x._a.some((v) => v === w)) s += k;
        }
        const nq = norm(q).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
        if (nq.length > 5 && norm(x.q).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').includes(nq)) s += 10;   // întrebarea scrisă se regăsește întocmai
        return [inQ ? s / Math.sqrt(t.length) + 1 / (1 + x._q.length) : 0, x];   // la egalitate: întrebarea mai scurtă, mai precisă
      }).filter(([s]) => s >= 3).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, x]) => x);
    };
    const sendForm = (q) => {
      const d = say(`Nu am găsit încă un răspuns potrivit. Trimiteți întrebarea și o adăugăm în ghid.
<form class="gc-send"><textarea maxlength="500" rows="3" aria-label="Întrebarea">${esc(q)}</textarea>
<input type="email" placeholder="E-mail (opțional, ca să vă anunțăm)" aria-label="E-mail" maxlength="120">
<input type="tel" placeholder="Telefon WhatsApp (opțional)" aria-label="Telefon WhatsApp" maxlength="20" inputmode="tel">
<button type="submit">Trimiteți întrebarea</button>
<small>Folosim e-mailul și telefonul doar ca să vă răspundem. <a href="/legal/">Confidențialitate</a></small></form>`);
      d.querySelector('form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = e.currentTarget, b = f.querySelector('button');
        b.disabled = true; b.textContent = 'Se trimite…';
        try {
          const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ q: f.querySelector('textarea').value, email: f.querySelector('input[type=email]').value, tel: f.querySelector('input[type=tel]').value, page: location.pathname, dom }) });
          const j = await r.json().catch(() => ({}));
          f.outerHTML = j.ok ? '<p>✅ Mulțumim! Am primit întrebarea.</p>' : `<p>${esc(j.error || 'Nu s-a putut trimite. Scrieți-ne pe WhatsApp: +40 737 123 540.')}</p>`;
        } catch (_) { b.disabled = false; b.textContent = 'Trimiteți întrebarea'; }
      });
    };
    root.addEventListener('click', async (e) => {
      const c = e.target.closest('.gc-chip'); if (!c) return;
      await load();
      const k = c.dataset.k;
      if (k === 'menu') return menu();
      if (k.startsWith('c:')) {
        const cap = k.slice(2);
        say(esc(caps[cap]), 'me');
        const list = data.filter((x) => x.c === cap);
        if (!list.length) return say('Capitolul e în lucru. Scrieți întrebarea mai jos și o adăugăm.');
        return say('Alegeți întrebarea:' + chips(list.map((x) => ['q:' + x.slug, x.q])));
      }
      if (k.startsWith('q:')) { const x = data.find((y) => y.slug === k.slice(2)); if (x) { say(esc(x.q), 'me'); answer(x); } }
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = input.value.trim(); if (!q) return;
      input.value = ''; say(esc(q), 'me');
      await load();
      const hits = search(q);
      if (!hits.length) return sendForm(q);
      if (hits.length === 1) return answer(hits[0]);
      say('Cele mai apropiate răspunsuri:' + chips(hits.map((x) => ['q:' + x.slug, x.q])) + '<div class="gc-miss"><button type="button" class="gc-link">Niciuna nu se potrivește</button></div>');
      log.lastElementChild.querySelector('.gc-link').addEventListener('click', () => sendForm(q));
    });
    const open = () => { root.classList.add('open'); document.body.classList.add('gc-on'); if (!log.children.length) { load().then(() => { say(`Bună ziua! Sunt ghidul ${esc(label)} AiVenture. Ce vreți să aflați?`); menu(); }); } setTimeout(() => input.focus({ preventScroll: true }), 50); };
    const close = () => { if (TTS) speechSynthesis.cancel(); root.classList.remove('open'); document.body.classList.remove('gc-on'); };
    document.querySelectorAll('.gc-open').forEach((b) => b.addEventListener('click', open));
    root.querySelector('.gc-close').addEventListener('click', close);
    if (root.dataset.auto === '1' && matchMedia('(max-width:820px)').matches) open();
  }
  // Desktop: filtrul din cuprins
  const filt = document.querySelector('.qa-filter');
  if (filt) {
    const n = (s) => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
    filt.addEventListener('input', () => {
      const v = n(filt.value.trim());
      document.querySelectorAll('.qa-side a').forEach((a) => { a.hidden = v && !n(a.textContent).includes(v); });
    });
  }
}
