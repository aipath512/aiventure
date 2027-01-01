/* Ghid întrebări AiVenture — chat pe telefon + filtru pe desktop. v1.3 · 2026-12-13 (v1.3: română + engleză, după data-lang; v1.2: 🎤 vorbiți întrebarea, 🔊 ascultați răspunsul — vocea telefonului, fără cost)
   Datele: /intrebari/<domeniu>/index.json (generat de scripts/intrebari.py). Căutarea rulează în browser, fără AI, fără cost.
   Întrebările negăsite se trimit la botul Telegram (/vizitator), cu limită pe zi. */
{
  const root = document.getElementById('gc');
  if (root) {
    const dom = root.dataset.dom, label = root.dataset.label, endpoint = root.dataset.send;
    const EN = root.dataset.lang === 'en';
    const base = root.dataset.base || `/intrebari/${dom}/`;
    const T = EN ? {
      listen: '🔊 Listen', stop: '⏹ Stop', listenAria: 'Listen to the answer', speak: 'Speak your question', stopDict: 'Stop dictation', voice: 'en-GB', voiceRe: /^en/i,
      micNo: 'The microphone is not allowed in this browser. Please type your question below.', menu: 'Choose a topic or type your question below.',
      full: 'Full answer →', other: 'Another topic', notFound: 'I have not found a matching answer yet. Send us the question and we will add it to the guide.',
      qAria: 'Your question', email: 'E-mail (optional, so we can let you know)', tel: 'WhatsApp phone (optional)', send: 'Send the question',
      privacy: 'We use your e-mail and phone only to answer you.', privacyLink: 'Privacy', sending: 'Sending…', thanks: '✅ Thank you! We have received your question.',
      fail: 'It could not be sent. Message us on WhatsApp: +40 737 123 540.', wip: 'This chapter is in progress. Type your question below and we will add it.',
      pick: 'Choose a question:', closest: 'The closest answers:', none: 'None of these fits', hello: (l) => `Hello! I am the AiVenture ${l} guide. What would you like to know?`
    } : {
      listen: '🔊 Ascultați', stop: '⏹ Opriți', listenAria: 'Ascultați răspunsul', speak: 'Vorbiți întrebarea', stopDict: 'Opriți dictarea', voice: 'ro-RO', voiceRe: /^ro/i,
      micNo: 'Microfonul nu este permis în acest browser. Scrieți întrebarea mai jos.', menu: 'Alegeți un subiect sau scrieți întrebarea dumneavoastră mai jos.',
      full: 'Pagina completă →', other: 'Alt subiect', notFound: 'Nu am găsit încă un răspuns potrivit. Trimiteți întrebarea și o adăugăm în ghid.',
      qAria: 'Întrebarea', email: 'E-mail (opțional, ca să vă anunțăm)', tel: 'Telefon WhatsApp (opțional)', send: 'Trimiteți întrebarea',
      privacy: 'Folosim e-mailul și telefonul doar ca să vă răspundem.', privacyLink: 'Confidențialitate', sending: 'Se trimite…', thanks: '✅ Mulțumim! Am primit întrebarea.',
      fail: 'Nu s-a putut trimite. Scrieți-ne pe WhatsApp: +40 737 123 540.', wip: 'Capitolul e în lucru. Scrieți întrebarea mai jos și o adăugăm.',
      pick: 'Alegeți întrebarea:', closest: 'Cele mai apropiate răspunsuri:', none: 'Niciuna nu se potrivește', hello: (l) => `Bună ziua! Sunt ghidul ${l} AiVenture. Ce vreți să aflați?`
    };
    const log = root.querySelector('.gc-log'), form = root.querySelector('.gc-form'), input = root.querySelector('.gc-in');
    let data = null, caps = {}, capOrder = [], idf = () => 1;
    const norm = (s) => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const STOP = new Set(['ce', 'este', 'sunt', 'cum', 'care', 'cat', 'cata', 'cate', 'pentru', 'despre', 'firma', 'firmei', 'mea', 'meu', 'mele', 'imi', 'ma', 'sa', 'se', 'si', 'in', 'la', 'de', 'pe', 'cu', 'un', 'o', 'al', 'ale', 'ai', 'ul', 'din', 'nu', 'mai', 'sau', 'eu', 'noi', 'dumneavoastra', 'vreau', 'pot', 'poate', 'daca', 'the', 'are', 'aveti', 'avem', 'vostru', 'voastra', 'nostru', 'noastra', 'unei', 'unui', 'cel', 'cea', 'cele', 'cei', 'fie', 'fost', 'acum', 'asta', 'acest', 'aceasta', 'what', 'how', 'does', 'can', 'for', 'and', 'with', 'about', 'company', 'business', 'which', 'why', 'when', 'who', 'that', 'this', 'there', 'mine', 'our', 'your', 'you', 'get', 'should', 'need', 'will', 'from', 'into', 'than', 'has', 'have', 'its', 'it.', 'not', 'any', 'way']);
    const toks = (s) => norm(s).split(/[^a-z0-9.]+/).filter((w) => w.length > 2 && !STOP.has(w));
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const load = async () => {
      if (data) return data;
      const r = await fetch(`${base}index.json`, { cache: 'no-cache' });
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
      if (speaking === btn) { speaking = null; btn.textContent = T.listen; return; }
      const u = new SpeechSynthesisUtterance(text); u.lang = T.voice; u.rate = 1;
      const v = speechSynthesis.getVoices().find((x) => T.voiceRe.test(x.lang)); if (v) u.voice = v;
      u.onend = u.onerror = () => { if (speaking === btn) { speaking = null; btn.textContent = T.listen; } };
      speaking = btn; btn.textContent = T.stop; speechSynthesis.speak(u);
    };
    const mic = root.querySelector('.gc-mic');
    if (mic && SR) {
      mic.hidden = false;
      let rec = null;
      mic.addEventListener('click', () => {
        if (rec) { rec.stop(); return; }
        try {
          rec = new SR(); rec.lang = T.voice; rec.interimResults = true; rec.maxAlternatives = 1;
          mic.classList.add('on'); mic.setAttribute('aria-label', T.stopDict);
          rec.onresult = (e) => { input.value = [...e.results].map((r) => r[0].transcript).join(' '); };
          rec.onend = () => { mic.classList.remove('on'); mic.setAttribute('aria-label', T.speak); const go = input.value.trim(); rec = null; if (go) form.requestSubmit(); };
          rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') say(T.micNo); };
          rec.start();
        } catch (_) { rec = null; mic.classList.remove('on'); }
      });
    }
    const say = (html, who = 'bot') => {
      const d = document.createElement('div'); d.className = 'gc-msg gc-' + who; d.innerHTML = html;
      log.appendChild(d); d.scrollIntoView({ block: who === 'me' ? 'end' : 'start', behavior: 'smooth' }); return d;
    };
    const chips = (items) => '<div class="gc-chips">' + items.map(([k, t]) => `<button type="button" class="gc-chip" data-k="${esc(k)}">${esc(t)}</button>`).join('') + '</div>';
    const menu = () => say(T.menu + chips(capOrder.map((c) => ['c:' + c, c + ' · ' + caps[c]])));
    const answer = (x) => {
      const first = x.a.split(';;')[0];
      const short = first.length > 420 ? first.slice(0, 410).replace(/\s+\S*$/, '') + '…' : first;
      const d = say(`<b>${esc(x.q)}</b><br>${esc(short)}<br><a href="${x.url || base + x.slug + "/"}">${T.full}</a>` + (TTS ? ` <button type="button" class="gc-say" aria-label="${T.listenAria}">${T.listen}</button>` : '') + chips([['menu', T.other]]));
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
      const d = say(`${T.notFound}
<form class="gc-send"><textarea maxlength="500" rows="3" aria-label="${T.qAria}">${esc(q)}</textarea>
<input type="email" placeholder="${T.email}" aria-label="E-mail" maxlength="120">
<input type="tel" placeholder="${T.tel}" aria-label="${T.tel}" maxlength="20" inputmode="tel">
<button type="submit">${T.send}</button>
<small>${T.privacy} <a href="/legal/">${T.privacyLink}</a></small></form>`);
      d.querySelector('form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = e.currentTarget, b = f.querySelector('button');
        b.disabled = true; b.textContent = T.sending;
        try {
          const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ q: f.querySelector('textarea').value, email: f.querySelector('input[type=email]').value, tel: f.querySelector('input[type=tel]').value, page: location.pathname, dom }) });
          const j = await r.json().catch(() => ({}));
          f.outerHTML = j.ok ? `<p>${T.thanks}</p>` : `<p>${esc(j.error || T.fail)}</p>`;
        } catch (_) { b.disabled = false; b.textContent = T.send; }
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
        if (!list.length) return say(T.wip);
        return say(T.pick + chips(list.map((x) => ['q:' + x.slug, x.q])));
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
      say(T.closest + chips(hits.map((x) => ['q:' + x.slug, x.q])) + `<div class="gc-miss"><button type="button" class="gc-link">${T.none}</button></div>`);
      log.lastElementChild.querySelector('.gc-link').addEventListener('click', () => sendForm(q));
    });
    const open = () => { root.classList.add('open'); document.body.classList.add('gc-on'); if (!log.children.length) { load().then(() => { say(T.hello(esc(label))); menu(); }); } setTimeout(() => input.focus({ preventScroll: true }), 50); };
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
