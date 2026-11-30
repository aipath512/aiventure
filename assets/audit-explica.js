/**
 * AiVenture — explicațiile auditului gratuit (/audit/), pe limba patronului.
 * v1.0 · 2026-11-30
 * Folosit de pagina /audit/ (în browser) și de /api/audit-raport (emailul raportului complet), ca ambele să spună același lucru.
 * Intrări: rezultatul /api/3webobs-scan (verificarea site-ului) și rezultatul AI LENS /api/lens-quick (ce răspund motoarele AI).
 */

// Pentru fiecare verificare a site-ului: ce înseamnă în clienți și ce se corectează. prioritate: 1 = cea mai mare.
export const EXPLICATII = {
  'Titlu principal identificabil': { p: 3, pierdere: 'Vizitatorul nu înțelege în 3 secunde ce faci și pleacă.', corectie: 'Un singur titlu principal care spune clar ce oferi și pentru cine.' },
  'Conținut explicativ suficient pentru prima lectură': { p: 2, pierdere: 'Prea puțin text: nici clientul, nici AI-ul nu au din ce afla ce oferi.', corectie: 'Descrie serviciile, zona și cum lucrezi, în cuvintele clienților.' },
  'Punct de contact sau formular identificabil': { p: 1, pierdere: 'Clientul hotărât nu găsește cum să te contacteze, deci sună la concurent.', corectie: 'Telefon, WhatsApp și e-mail vizibile pe fiecare pagină, plus un formular simplu.' },
  'Informații comerciale despre servicii': { p: 1, pierdere: 'Nu reiese ce vinzi, deci clientul și AI-ul nu te pot pune în comparație.', corectie: 'O pagină clară de servicii, fiecare cu ce include și pentru cine e.' },
  'Titlu HTML prezent': { p: 2, pierdere: 'Google nu are titlul pe care să-l afișeze în rezultate.', corectie: 'Titlu de pagină cu serviciul principal și orașul.' },
  'Un singur H1': { p: 4, pierdere: 'Google și AI-ul nu știu care e subiectul principal al paginii.', corectie: 'Un singur titlu H1 pe pagină.' },
  'Canonical declarat': { p: 5, pierdere: 'Google poate vedea aceeași pagină de mai multe ori și o poate afișa mai slab.', corectie: 'Adresa canonică declarată în pagină.' },
  'Meta description declarată': { p: 4, pierdere: 'În Google apare un text ales la întâmplare sub numele firmei, nu unul care convinge.', corectie: 'O descriere de 1–2 fraze cu serviciul, zona și beneficiul.' },
  'Date structurate JSON-LD parsabile': { p: 2, pierdere: 'Google și AI-ul nu primesc datele firmei într-o formă sigură (nume, adresă, servicii).', corectie: 'Date structurate schema.org pentru firmă și servicii.' },
  'Text accesibil prin HTML': { p: 1, pierdere: 'Motoarele AI nu pot citi textul site-ului, deci nu te pot recomanda.', corectie: 'Textul important scris direct în pagină, nu doar în imagini sau scripturi.' },
  'Întrebare sau titluri explicite': { p: 3, pierdere: 'AI-ul nu găsește răspunsuri gata formulate la întrebările clienților.', corectie: 'O secțiune de întrebări frecvente, cu răspunsuri scurte și clare.' },
  'Date structurate disponibile': { p: 2, pierdere: 'AI-ul trebuie să ghicească datele firmei și poate greși.', corectie: 'Date structurate schema.org pentru firmă, servicii și întrebări frecvente.' },
  'Identitate și servicii descrise': { p: 1, pierdere: 'AI-ul nu poate spune clientului cine ești și ce faci.', corectie: 'Cine e firma, ce servicii are, unde lucrează, scris explicit.' },
  'Formular sau interfață de contact': { p: 2, pierdere: 'Agentul AI al clientului nu are unde trimite cererea de ofertă.', corectie: 'Formular de cerere de ofertă sau asistent AI care preia cererea.' },
  'Semnale sau legături către capabilități pentru agenți': { p: 5, pierdere: 'Agenții AI nu găsesc o cale directă să ceară ofertă sau programare.', corectie: 'Fișiere pentru agenți AI (de exemplu ai.json, agent card) cu serviciile și modul de contact.' },
  'Condiții comerciale detectabile': { p: 1, pierdere: 'Fără prețuri orientative, AI-ul și clientul te scot din comparație.', corectie: 'Prețuri „de la …” sau intervale orientative pentru serviciile principale.' }
};

export const PERSPECTIVE = { om: 'Clientul care vine pe site', google: 'Google', ai: 'Motoarele AI (ChatGPT, Gemini…)', a2a: 'Agentul AI al clientului' };

const normLipsa = t => String(t || '').toLowerCase()
  .replace(/^(lipsesc|lipsește|lipsa|lipsă)\s+/, '').replace(/[^a-zăâîșț0-9 ]+/gi, ' ').replace(/\s+/g, ' ').trim();

/** Construiește raportul: verificările site-ului explicate + ce spun AI-urile + primele 3 corecții. */
export function construiesteRaport(scan, motoare) {
  const home = (scan && scan.pages && scan.pages[0]) || null;
  const sectiuni = (home ? home.perspectives : []).map(p => ({
    id: p.id, titlu: PERSPECTIVE[p.id] || p.label, trecute: p.passed, total: p.total,
    verificari: p.checks.map(c => {
      const ok = c.status === 'detectat'; const e = EXPLICATII[c.name] || {};
      return { nume: c.name, ok, dovada: c.evidence, pierdere: ok ? '' : (e.pierdere || ''), corectie: ok ? '' : (e.corectie || ''), p: e.p || 5 };
    })
  }));

  const ai = (motoare || []).filter(m => m && m.status === 'PASS' && m.rezultat);
  const cunosc = ai.filter(m => m.rezultat.te_cunoaste === 'DA').length;
  const partial = ai.filter(m => m.rezultat.te_cunoaste === 'PARTIAL').length;

  // Ce le lipsește AI-urilor: grupăm formulările asemănătoare și le numărăm.
  const lipsuri = new Map();
  for (const m of ai) for (const l of m.rezultat.lipseste || []) {
    const k = normLipsa(l).split(' ').slice(0, 3).join(' ');
    if (!k) continue;
    const x = lipsuri.get(k) || { text: l, motoare: new Set() };
    x.motoare.add(m.motor); lipsuri.set(k, x);
  }
  const lipsuriAI = [...lipsuri.values()].sort((a, b) => b.motoare.size - a.motoare.size).map(x => ({ text: x.text, motoare: [...x.motoare] }));

  const top = [];
  if (ai.length && cunosc === 0) top.push({
    titlu: partial ? 'AI-urile te cunosc doar parțial' : 'AI-urile nu cunosc firma',
    pierdere: 'Clientul care întreabă un AI „pe cine să aleg?” primește alte firme, nu pe tine.',
    corectie: 'Informații clare despre firmă pe site și în surse publice pe care AI-urile le citesc (profil Google, registre, articole).'
  });
  if (lipsuriAI[0]) top.push({
    titlu: 'Le lipsește: ' + lipsuriAI[0].text,
    pierdere: `${lipsuriAI[0].motoare.join(', ')} ${lipsuriAI[0].motoare.length > 1 ? 'spun' : 'spune'} că un client nu găsește această informație ca să te aleagă.`,
    corectie: 'Adaug-o pe site, la vedere, pe pagina serviciului.'
  });
  const picate = sectiuni.flatMap(s => s.verificari.filter(v => !v.ok && v.pierdere).map(v => ({ ...v, sectiune: s.titlu })))
    .sort((a, b) => a.p - b.p);
  const vazute = new Set();
  for (const v of picate) {
    if (top.length >= 3) break;
    if (vazute.has(v.corectie)) continue; vazute.add(v.corectie);
    top.push({ titlu: v.nume + ' — lipsește', pierdere: v.pierdere, corectie: v.corectie });
  }
  return { sectiuni, motoare: motoare || [], cunosc, partial, masurate: ai.length, lipsuriAI, top3: top.slice(0, 3) };
}
