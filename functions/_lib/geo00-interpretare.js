/**
 * Interpretarea GEO-00 trimisă automat clientului · v1.1 · 2026-12-23
 * Conține doar texte fixe de aici și scoruri recalculate din valorile 0/1/2: nimic scris liber în cerere nu ajunge în
 * e-mail (adresa poate fi a altcuiva), în afară de numele domeniului verificat.
 */
import GEO_REG from '../../servicii-geo.json';

// nr criteriu → [nume, ce lipsește / de ce contează, ce e de făcut]; ordinea = prioritatea recomandată.
const SFATURI = [
  [22, 'Accesul roboților AI', 'Unii roboți AI sunt blocați, deci nu pot citi site-ul.', 'Permiteți în robots.txt accesul roboților Google, ChatGPT, Claude și Perplexity.'],
  [23, 'Textul vizibil în pagină', 'Pagina livrează prea puțin text direct, iar unii roboți AI nu mai văd restul.', 'Puneți oferta, serviciile și contactul ca text în pagină, nu doar în imagini sau scripturi.'],
  [15, 'Identitatea juridică', 'Nu este clar ce firmă se află în spatele site-ului.', 'Afișați denumirea legală, CUI-ul, adresa și datele de contact pe prima pagină.'],
  [1, 'Răspunsul direct', 'Primul paragraf nu spune pe scurt ce oferiți și cui.', 'Începeți pagina cu 1–2 fraze (15–60 de cuvinte): ce faceți, pentru cine și unde.'],
  [6, 'Întrebările clienților', 'Lipsesc răspunsurile la întrebările pe care clienții le pun înainte să cumpere.', 'Adăugați cel puțin 3 întrebări reale (preț, termen, condiții), cu răspuns scurt.'],
  [17, 'Datele structurate', 'Google și sistemele AI nu primesc fișa firmei într-un format pe care îl înțeleg sigur.', 'Adăugați date structurate valide despre firmă (tipul Organization).'],
  [18, 'Profilurile oficiale', 'Site-ul nu face legătura cu profilurile oficiale ale firmei.', 'Legați site-ul de LinkedIn, fișa Google și celelalte profiluri oficiale, cel puțin 3.'],
  [21, 'Datele firmei, la fel peste tot', 'Denumirea sau adresa de pe site diferă de registrul public.', 'Aduceți denumirea și adresa la aceeași formă pe site și în registre.'],
  [3, 'Structura paginii', 'Titlurile nu arată clar despre ce este fiecare parte a paginii.', 'Folosiți un singur titlu principal și subtitluri clare pentru fiecare serviciu.'],
  [8, 'Cifrele concrete', 'Textul are puține date măsurabile pe care un sistem AI să le poată cita.', 'Adăugați cifre verificabile: prețuri, termene, număr de proiecte, zona deservită.'],
  [11, 'Studiile de caz', 'Lipsesc exemplele documentate de lucrări sau clienți.', 'Publicați cel puțin un studiu de caz: situația inițială, ce ați făcut, rezultatul.'],
  [10, 'Sursele citate', 'Afirmațiile nu trimit la surse independente.', 'Adăugați legături către surse recunoscute: legi, standarde, studii.'],
  [2, 'Definițiile clare', 'Serviciile nu sunt definite în fraze ușor de preluat.', 'Definiți fiecare serviciu într-o frază: „X este…”.'],
  [16, 'Autorul și competențele', 'Nu se vede cine răspunde de conținut și ce experiență are.', 'Prezentați persoana responsabilă, cu experiența și calificările ei.'],
  [5, 'Listele și tabelele', 'Informațiile care se compară nu sunt puse în liste sau tabele.', 'Puneți prețurile, pachetele sau pașii într-un tabel și într-o listă.'],
  [4, 'Paragrafele de sine stătătoare', 'Sunt puține paragrafe care se înțeleg singure când sunt citate.', 'Scrieți cel puțin 5 paragrafe de 40–120 de cuvinte, fiecare cu o singură idee.'],
  [25, 'Harta site-ului', 'Harta site-ului lipsește sau nu conține pagina verificată.', 'Publicați sitemap.xml cu toate paginile importante.'],
  [26, 'Data actualizării', 'Pagina nu arată o actualizare recentă.', 'Actualizați conținutul și declarați data reală a modificării.'],
  [27, 'Legăturile între pagini', 'Pagina are puține legături către restul site-ului.', 'Legați între ele paginile de servicii, exemple și contact.'],
  [28, 'Viteza de răspuns', 'Serverul răspunde lent.', 'Reduceți timpul de răspuns al serverului sub 0,8 secunde.'],
  [12, 'Metodologia', 'Nu se explică pe pași cum lucrați.', 'Descrieți pașii: ce primiți de la client, ce faceți, ce livrați.'],
  [14, 'Condițiile și limitele', 'Condițiile și limitele serviciilor nu sunt scrise.', 'Spuneți clar ce este inclus, ce nu este inclus și în ce condiții.'],
  [9, 'Cercetările proprii', 'Site-ul nu publică date proprii, care să îl facă citabil.', 'Publicați o statistică sau o analiză din activitatea firmei.'],
  [24, 'Fișierul llms.txt', 'Lipsește rezumatul text destinat agenților AI. Google nu îl cere, deci este ultima prioritate.', 'Publicați llms.txt cu o descriere scurtă și paginile principale.'],
];
const SCARA = (s) => s >= 70
  ? ['#1f8a45', 'Verde', 'Site-ul este bine pregătit pentru semnalele verificate. Urmează întrebarea importantă: vă și recomandă sistemele AI?']
  : s >= 35 ? ['#a36b00', 'Galben', 'Site-ul poate fi citit, dar îi lipsesc informații de care Google și sistemele AI au nevoie ca să vă înțeleagă și să vă poată cita.']
    : ['#c2353a', 'Roșu', 'Lipsesc informații importante. Sistemele AI înțeleg greu cine sunteți și ce oferiți.'];
const scoruri = (list) => (Array.isArray(list) ? list : []).filter((x) => x && [0, 1, 2].includes(x.scor));
const pct = (l) => (l.length ? Math.round((100 * l.reduce((a, x) => a + x.scor, 0)) / (2 * l.length)) : null);
const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function interpretare({ url, geo, plus }) {
  const host = new URL(url).hostname.replace(/^www\./, '').slice(0, 80);
  const g = scoruri(geo), p = scoruri(plus);
  const total = pct(p), sGeo = pct(g);
  if (total === null && sGeo === null) return null;
  const [culoare, zona, sens] = total === null ? ['#666', 'Neevaluat', 'Scorul general nu este disponibil. Scorul GEO este raportat separat.'] : SCARA(total);
  const puncte = (l) => l.reduce((a, x) => a + x.scor, 0);
  const acoperire = (l, n) => (100 * l.length / n).toFixed(2).replace('.', ',') + '%';
  const nota = new Map(g.map((x) => [x.nr, x.scor]));
  const deFacut = [0, 1].flatMap((n) => SFATURI.filter(([nr]) => nota.get(nr) === n)).slice(0, 3);
  const pret = (GEO_REG.servicii.find((s) => s.id === 'GEO-01') || {}).pret_lei;
  const link = 'https://aiventure.ro/servicii-geo/geo-01/?utm_source=email&utm_medium=email&utm_campaign=geo-00-interpretare';
  const pasi = deFacut.length
    ? `<h2 style="font-size:18px;margin:26px 0 8px">${deFacut.length === 1 ? 'Primul lucru de corectat' : `Primele ${deFacut.length} lucruri de corectat`}</h2><ol style="margin:0;padding-left:22px">${deFacut.map(([nr, n, ce, fa]) => `<li style="margin:0 0 12px"><b>${n}.</b> ${nota.get(nr) === 1 ? 'Îndeplinit doar parțial.' : ce}<br><b>De făcut:</b> ${fa}</li>`).join('')}</ol>`
    : '<p>Dintre criteriile verificate, niciunul nu cere o corectură.</p>';
  const html = `<div style="font:16px/1.55 Arial,Helvetica,sans-serif;color:#171717;max-width:600px;margin:auto;padding:8px">
<p>Bună ziua,</p>
<p>Ați cerut interpretarea verificării gratuite GEO-00 pentru <b>${esc(host)}</b>. Iată ce am găsit.</p>
<p style="margin:20px 0 4px"><span style="font-size:42px;font-weight:bold;color:${culoare}">${total === null ? "—" : total}</span><span style="color:#666"> ${total === null ? "" : "/ 100 · "}scor general preliminar · ${zona}</span></p>
<p style="margin:0 0 10px;color:#555">Punctaj general: ${p.length ? puncte(p) + " din " + (2 * p.length) + " puncte posibile" : "indisponibil"}.<br>Acoperire generală: ${p.length} din 167 de semnale (${acoperire(p, 167)}).</p>
<p><b>Scor specific GEO: ${sGeo === null ? "indisponibil" : sGeo + "/100"}</b><br>Punctaj GEO: ${g.length ? puncte(g) + " din " + (2 * g.length) + " puncte posibile" : "indisponibil"}.<br>Acoperire GEO: ${g.length} din 28 de criterii (${acoperire(g, 28)}).</p>
<p>GEO-00 este o verificare preliminară gratuită, nu un audit exhaustiv. Scorurile reflectă exclusiv criteriile evaluate. Semnalele neevaluate nu sunt considerate neîndeplinite și nu penalizează scorul.</p>
<p><b>Ce înseamnă:</b> ${sens}</p>
${pasi}
<h2 style="font-size:18px;margin:26px 0 8px">Ce nu arată acest scor</h2>
<p>GEO-00 măsoară pregătirea tehnică și semantică observabilă, nu frecvența efectivă a mențiunilor, citărilor sau recomandărilor în Google și sistemele AI. Asta verifică <b>GEO-01</b>: până la 20 de întrebări, fiecare pusă de 3 ori, cu raport în 48 de ore.</p>
<p style="margin:20px 0"><a href="${link}" style="display:inline-block;background:#0755a6;color:#fff;text-decoration:none;border-radius:8px;padding:13px 22px;font-weight:bold">Vedeți verificarea GEO-01${pret ? ` · ${pret} lei*` : ''}</a></p>
<p style="font-size:13px;color:#666">* Prețul este fără TVA.</p>
<p>Aveți o întrebare despre rezultat? Răspundeți direct la acest e-mail.</p>
<p>Cu stimă,<br><b>Dan Ionescu</b><br>AiVenture S.R.L.<br><a href="https://aiventure.ro/">aiventure.ro</a> · WhatsApp <a href="https://wa.me/40737123540">+40 737 123 540</a></p>
<p style="font-size:12px;color:#777;border-top:1px solid #ddd;padding-top:10px">Primiți acest mesaj pentru că adresa dumneavoastră a fost introdusă pe aiventure.ro, la verificarea GEO-00. Dacă nu ați cerut-o, îl puteți ignora: nu vă înscriem la niciun newsletter. AiVenture S.R.L. · CUI 51415878 · București</p>
</div>`;
  return { subiect: `Verificarea site-ului ${host}: ${total === null ? "scor GEO " + sGeo : "scor general preliminar " + total}/100`, html };
}
