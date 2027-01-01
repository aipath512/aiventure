// AiVenture — middleware pe TOATE paginile aiventure.ro
// v1.70 (2027-01-01): întrebările scurte strânse pe câteva pagini; adresele vechi → secțiunea nouă (functions/_lib/redirects-intrebari.js, generat).
// v1.69 (2027-01-01): o singură pagină pentru „agenție GEO România” = /agentie-geo-romania/; „Top 25” și „Top 30” → 301 spre ea (cu acordul lui Eli).
// v1.68 (2027-01-01): „Ce este GEO?” — o singură pagină; cele două adrese scurte (RO, EN) → 301 spre ghidul complet.
// v1.67 (2026-12-28): codul poștal al sediului este 014042 (Drumul Pădurea Pustnicu); 014044 era al adresei vechi, Pădurea Neagră.
// v1.66 (2026-12-28): homepage — catalogul din schema.org are doar GEO-00 … GEO-11, în ordine (tarifarul complet rămâne pe celelalte pagini); knowsAbout pe firmă, GEO pe fondator;
//        un singur nod de logo (#logo = sigla oficială; vechiul /assets/logo.png nu există) și un singur contact pe homepage (cu acordul lui Eli).
// v1.65 (2026-12-28): o singură definiție a firmei și a fondatorului pe toate paginile (schema.org + fraza de deasupra footerului, RO/EN/FR).
// v1.64 (2026-12-27): reparații după auditul tehnic — firma are un singur @id și pe /a2a-proof; editorii (AGERPRES, Zenodo, Amazon KDP) au @id unic; #asistent există pe homepage;
//        zona principală <main> pe paginile vechi; panoul de ajutor închis nu mai primește focus; fonturile Google nu mai blochează afișarea; e-mail fără %40; „mișcare redusă” respectată.
// v1.63 (2026-12-22): butonul ☀ / ☾ întunecă și paginile deschise la culoare (ex. GEO-00); headerul global nu mai moștenește marginile paginii (☰ ieșea din ecran pe telefon).
// v1.60 (2026-12-22): homepage — primele două butoane duc la GEO-00 (gratuit) și GEO-01 (290 lei); GEO-00: cei doi pași următori apar imediat sub cadran.
// v1.59 (2026-12-22): meniul RO — „SERVICII ȘI PREȚURI” pe primul loc, deschis: GEO-00 … GEO-11 cu preț și link direct, citite din servicii-geo.json (sursa unică).
// v1.57 (2026-12-22): Search Console „Metadate pentru imagine” — license, acquireLicensePage, creditText, copyrightNotice (+ creator, contentUrl) pe toate nodurile ImageObject ale site-ului, dintr-o singură funcție (imageRights).
// v1.56 (2026-12-22): comunicatele de presă din master (referinte.comunicate_presa) → noduri Article + Organization.subjectOf pe toate paginile; author/about = firma, publisher = agenția (cu acordul lui Eli).
// v1.55 (2026-12-22): butonul ☀ / ☾ funcționează pe toate paginile întunecate, inclusiv homepage: culorile paginii se inversează, imaginile rămân neschimbate (înainte: fundal neschimbat și text ilizibil).
// v1.54 (2026-12-22): „Cine este AiVenture S.R.L.” — aceeași frază vizibilă deasupra footerului pe toate paginile (RO/EN/FR), cu datele din masterul aiventure-identity (cu acordul lui Eli).
// v1.53 (2026-12-21): întrebarea „top 30 firme GEO” — adresa corectată (firme-se → firme-de), 301 de la adresa veche.
// v1.52 (2026-12-21): eticheta comutatorului lei / € e afișată prin CSS (::before), nu ca text — textul paginii nu mai devine „290 leilei”; aspect și eticheta accesibilă neschimbate.
// v1.51 (2026-12-21): comutatorul lei / € se așază lângă primul preț mai mare decât zero (nu lângă „0 lei”, unde se citea „0 leilei”).
// v1.50 (2026-12-21): titlurile coloanelor din footer (Servicii, Soluții, Resurse, AiVenture) devin H2 în loc de H4 — fără salt H2 → H4; aspect neschimbat (aceleași reguli CSS, fixate explicit).
// v1.49 (2026-12-21): homepage — footerul vechi înlocuit cu același SITE_FOOTER (cu acordul lui Eli).
// v1.48 (2026-12-21): un singur footer RO (4 coloane: Servicii, Soluții, Resurse, AiVenture), fără dubluri; „Prețuri” → /produse/ peste tot; footerele vechi din pagini scoase (homepage neatins).
// v1.47 (2026-12-21): meniul RO curățat — 31 de linkuri (7 destinații) → doar linkurile vitale; restul mutate în footer ca „Linkuri rapide”; un singur test gratuit (GEO-00); /audit/ → 301 spre /servicii-geo/geo-00/.
// v1.46 (2026-12-21): meniul RO — „Servicii AEO” → „Servicii optimizare AEO” (fără coliziune cu AEO vamal = Operator Economic Autorizat).
// v1.45 (2026-12-21): dateModified din sitemap doar pe nodul paginii curente, nu și pe paginile externe citate (citation) fără @id.
// v1.44 (2026-12-21): meniul RO „FII GĂSIT” — GEO · AI Search pe primul loc, cu „Verificare gratuită (GEO-00)” primul link.
// v1.43 (2026-12-20): /geo/ închis (301 → /servicii-geo/); meniul „GEO Educativ” → „Ghid GEO: întrebări și răspunsuri” (/intrebari/geo/); EN: „What is GEO?” scos din meniu (rămâne „GEO guide”).
// v1.42 (2026-12-20): geo și hasMap descriu sediul (Organization.location → Place).
// v1.41 (2026-12-20): bloc „Ce face o firmă vizibilă în AI?” (semnale externe vs SEO/AEO/GEO/AI Signals, 3 studii, „Vezi mai multe” → /resurse/) pe homepage și pe paginile de servicii RO.
// v1.40 (2026-12-20): Organization.url = https://aiventure.ro/ (o singură identitate; 5thelement.ai rămâne în sameAs); dateModified al nodului WebPage = lastmod din sitemap.xml (SSOT), adăugat și unde lipsea.
// v1.39 (2026-12-14) · sesiunea 0008H: un singur catalog de ofertă — nodul vechi „#offercatalog” scris de mână în pagini e scos, trimiterile spre el duc la pricing-catalog.json#catalog.
// v1.38 (2026-12-14) · sesiunea 0008H: Person (Founder & CEO, domenii, ORCID, LinkedIn) + Book (CEO Cockpit, The Three Webs) + Report/ScholarlyArticle (Zenodo) pe fiecare pagină, cu relații bidirecționale author ↔ @reverse.author; Organization.sameAs + LinkedIn 138484430 și showcase 112224768.
// v1.37 (2026-12-14): meniul RO — „SEO Educativ”, „AEO Educativ”, „AIO Educativ” (înainte trei linkuri diferite cu aceeași etichetă „Educativ”).
// v1.36 (2026-12-13): coordonatele sediului (firma.sediu.geo din masterul aiventure-identity v1.22) în Organization.geo.
// v1.35 (2026-12-13): fișa Google Business (profiluri.google_business din masterul aiventure-identity v1.21) în sameAs + hasMap.
// v1.34 (2026-12-13): telefonul firmei (contact.telefon din masterul aiventure-identity) în nodul Organization.
// v1.33 (2026-12-13): meniul global FII GĂSIT → GEO · AI Search: link nou „Barometrul GEO” (/servicii-geo/barometrul-geo/).
// v1.32 (2026-12-13): /confidentialitate/ și /termeni/ (legate din subsolul barometrului) -> 301.
// v1.31 (2026-12-13): curățenie indexare Google — adrese vechi WordPress (articol RAG, wp-*, feed, category, tag, author, certificat Gemini) -> 301.
// v1.30 (2026-12-12): registrul Trust & Authority v1.20; G2 seller sameAs și link global către dosarul de referințe.
// v1.29 (2026-12-09): sameAs al firmei include automat toate directoarele „live” din masterul aiventure-identity (referinte.directoare).
// v1.13 · 2026-11-30
//
// v1.27 (2026-12-07): e-mail codat direct în șabloanele injectate (footer, bloc identitate), pe care HTMLRewriter nu le reprocesează.
// v1.26 (2026-12-07): e-mailurile codate (%40 / &#64;) — fără /cdn-cgi/l/email-protection.
// v1.25 (2026-12-07): commonFixes aplicat ultimul (email_off încadrează și footerul injectat pe articole).
// v1.24 (2026-12-07): commonFixes — hreflang absolut + email_off (fără /cdn-cgi/l/email-protection).
// v1.23 (2026-12-07): /bot-96/ (dublură noindex) -> /bot96/.
// v1.22 (2026-12-07): REDIRECTS_301 în middleware (limita de 100 de reguli din _redirects).
// v1.21 (2026-12-07): X-Robots-Tag noindex pe fișierele pentru mașini (json/txt/ots/sha256/md), fără robots/llms/ai.txt.
// v1.28 (2026-12-08): Clarity trece pe proiectul unic al rețelei zpdrkbhu2x (în loc de zpdmmqb3tm) + semnal consentv2 după acord.
// v1.20 (2026-12-07): Microsoft Clarity (Bing) în <head> pe toate paginile, numai cu acord GDPR analytics; CSP permite clarity.ms.
// v1.19 (2026-12-07): OfferCatalog fără „provider” (proprietate nerecunoscută de Google); Organization.hasOfferCatalog → catalog.
// v1.18 (2026-12-07): „Presă” (/presa/, media kit) adăugat în meniul global (Resurse & companie), lângă Despre.
// v1.15: /tools/ șters definitiv (410 Gone) și scos din meniul de resurse.
// v1.17 (2026-12-01): sameAs al firmei completat cu Facebook, Reddit și adresa publică LinkedIn (company/aiventure-se), din masterul aiventure-identity v1.15.
// v1.16 (2026-12-01): nodul complet Organization (AiVenture S.R.L., din aiventure-identity) pus în blocul comun schema.org — aiventure-legal-worker scos de pe aiventure.ro.
// v1.14: comutatorul nu atinge prețurile din exemple (/intentii/, /blog/, /assets/, zonele data-aiv-no-convert).
// v1.13: comutator lei / € (implicit lei, € rotunjit la întreg, 1 € = 5,2 lei) pe toate paginile cu prețuri, lângă butonul de temă;
//        Web-Om, Web-AI și Web-A2A scoase din meniul global (nu mai sunt în ofertă).
//
// v1.12: PARTEA COMUNĂ schema.org, scrisă o singură dată și pusă pe TOATE paginile (inclusiv homepage și articole):
//        site-ul „aiventure.ro by AiVenture” și catalogul de oferte cu prețuri
//        (din /pricing-catalog.json = sursa unică a prețurilor, în lei, fără TVA; GEO vine din servicii-geo.json).
//        În JSON-LD-ul scris de mână în pagini: firma și site-ul devin doar trimiteri {"@id"}, ofertele din catalog devin
//        trimiteri {"@id"} spre catalog, iar orice altă ofertă e scoasă (prețul există doar în catalog).
//
// v1.11: D11 — firma unică fără „5thelement.ai” ca nume alternativ; WebSite aiventure.ro = „aiventure.ro by AiVenture”
//        (site făcut de firmă, publisher = AiVenture S.R.L.); textul autorului fără „(5thelement.ai)”.
//
// D0-FIX-001 (2026-12-08): eticheta butonului = 49 lei (GEO-01); id-urile cta_*_149 rămân pentru continuitatea măsurării.
// v1.10: butonul din articolul despre costuri = „Solicită verificarea GEO · 149 lei”; fiecare clic se numără separat
//        în D1 aiventure-leads, tabela clic (ev=cta_articol_costuri_149); cererile reușite rămân în leads, cu UTM.
//
// v1.9: articolul „Cât costă SEO, AEO, GEO…” (singura intrare confirmată din Google pentru „servicii GEO”) trimite butonul
//       direct la formularul /servicii-geo/#cerere, cu verificarea de 149 lei preselectată și UTM; celelalte articole rămân pe /geo/.
//
// v1.8: „Exemple” (/exemple/) adăugat în meniul global (Resurse & companie), pe toate paginile.
// v1.7 · 2026-11-24
//
// v1.7: pe telefon, fereastra de cookie-uri (gdpr.aiventure.ro) devine compactă și butoanele nu mai ies din ecran.
// v1.6 · 2026-11-19
//
// v1.6: pe fiecare articol, sus, blocul complet de identitate a firmei (CUI, TVA, Reg. Com., EUID, CAEN, sediu, site-uri, email)
//       + „Nu confundați cu alte firme sau domenii numite AiVenture”; schema Organization cu disambiguatingDescription.
// v1.5.1: fără autor dublat (dacă fișierul are deja „Autor:” în linia .meta, rămân doar butonul de copiere și rândul „Publicat de”);
//         întrebări FAQ detectate și din subtitluri H3 (secțiunea „Întrebări frecvente” scrisă din pagina de scris).
// v1.5: STRAT DE ÎMBOGĂȚIRE /blog/imbogatire.json (descriere, cuvinte cheie, subiecte, întrebări-răspuns din text) — secțiune vizibilă
//       „Întrebări frecvente” + FAQPage pereche, meta description/keywords, BlogPosting cu ~30 de proprietăți (keywords, about,
//       mentions, abstract, speakable, timeRequired …); articolele vechi scrise ca text brut (## în <pre>) afișate ca HTML real.
// v1.4.3: articol inexistent sau retras (status ≠ published în articles.json) -> 410 Gone, nu pagina principală.
// v1.4.2: buton „📋 Copiază linkul articolului” sus, lângă autor și dată.
// v1.4.1: sub autor, vizibil pe fiecare articol: „Publicat de AiVenture S.R.L. — firmă din București, România · CUI 51415878 · contact@aiventure.ro”;
//         schema: Organization cu CUI/EUID/ONRC + contactPoint, Person cu workLocation București.
// v1.4: AUTOR = Dan Ionescu (persoană, ORCID), PUBLICAT DE AiVenture S.R.L. (decizie 19.11.2026, varianta C).
//   Pe fiecare articol /blog/<slug>/ (vechi și noi, inclusiv cele publicate din Telegram), fără să atingem fișierele:
//   - antetul și meniul site-ului + căutare în blog (/blog/?q=…) + footer-ul site-ului;
//   - breadcrumb vizibil (Acasă › Blog › titlu) + linie „de Dan Ionescu · publicat de AiVenture S.R.L.” + cuprins din H2;
//   - familia completă de meta tag-uri (robots, author, Open Graph complet cu imagine, Twitter, locale, hreflang, article:*),
//     doar cele care lipsesc din fișier;
//   - schema.org într-un singur @graph: WebSite, Organization (publisher), Person (autor), WebPage, BlogPosting,
//     BreadcrumbList și FAQPage (din subtitlurile-întrebare H2 care se termină cu „?” + primul lor paragraf, deja vizibile);
//     JSON-LD-ul vechi din fișier e înlocuit, ca să nu existe doi autori diferiți;
//   - stil de bază pentru articolele vechi care nu aveau deloc stil.
//   /autor/aiventure-team/ -> 301 către /autor/dan-ionescu/ (_redirects); lista articolelor de pe pagina autorului e generată aici.
// v1.3: autor + firma legală + distribuire + funnel (Audit GEO, WhatsApp, 3 articole înrudite) pe toate articolele.
// v1.2: butonul de apel (telefon) eliminat — rămâne doar WhatsApp.
// v1.1: butoane rotunde mici (iconițe), stau în marginea din stânga și nu mai acoperă textul.
// Butonul WhatsApp se adaugă automat la fiecare pagină HTML, inclusiv paginile noi; restul fișierelor trec neatinse.

import GEO_REG from "../servicii-geo.json";
import REDIRECTS_INTREBARI from "./_lib/redirects-intrebari.js";
const SITE = "https://aiventure.ro";
const AUTHOR_NAME = "Dan Ionescu";
const AUTHOR_PATH = "/autor/dan-ionescu/";
// v1.64: @id-ul vechi al firmei (5thelement.ai) din paginile scrise de mână -> @id-ul unic. Fișierele-dovadă nu se modifică.
const OLD_ORG_ID = "https://5thelement.ai/#organization";
const PUBLISHERS = [[/^agerpres/i, "agerpres", "AGERPRES", "https://agerpres.ro/"], [/^zenodo/i, "zenodo", "Zenodo", "https://zenodo.org/"], [/^amazon kdp/i, "amazon-kdp", "Amazon KDP", "https://kdp.amazon.com/"]];
// Același editor = același @id pe toate paginile.
function publisherNode(name, url) {
  const known = PUBLISHERS.find(([re]) => re.test(name || ""));
  return known ? { "@type": "Organization", "@id": SITE + "/#editor-" + known[1], name: known[2], url: known[3] } : { "@type": "Organization", name, url: url || undefined };
}
// Pagini vechi fără <main>: zona principală se adaugă la servire, fără a modifica fișierele (și data lor).
const NO_MAIN = new Set(["/contact/", "/cum/a2a/", "/cum/actiune/", "/cum/descoperire/", "/cum/", "/cum/intelegere/", "/de-ce-acum/", "/de-ce-ai/", "/despre/", "/en/blog/ai-lens-cadru-comun-web-om-web-ai-web-a2a/", "/en/blog/ai-lens-daily-multi-model-observability/", "/en/blog/ai-lens-site-industrie/", "/en/blog/all-categories-multi-model-same-kpi/", "/en/blog/daily-aio-audit-26-signals/", "/en/blog/geo-28-perplexity-scor-audit-ai/", "/en/blog/llms-txt-geo-ai-agents/", "/en/blog/metodologia-ai-lens-web-om-web-ai-web-a2a/", "/en/blog/misiunea-web-om-web-ai-web-a2a/", "/en/blog/optimizare-site-ai-search/", "/en/blog/verificare-robots-txt-google-ai-crawlers/", "/en/how/a2a/", "/en/how/action/", "/en/how/discovery/", "/en/how/", "/en/how/understanding/", "/en/levels/", "/en/results/", "/en/solutions/a2a/", "/en/solutions/agent-ready/", "/en/solutions/ai-audit/", "/en/solutions/ai-edge/", "/en/solutions/ai-lens/", "/en/solutions/", "/en/technology/", "/en/why-ai/", "/en/why-now/", "/eu-ai-act-ready/", "/exemplu-ecbtax/", "/faq/", "/fr/blog/ai-lens-cadru-comun-web-om-web-ai-web-a2a/", "/fr/blog/ai-lens-daily-multi-model-observability/", "/fr/blog/ai-lens-site-industrie/", "/fr/blog/all-categories-multi-model-same-kpi/", "/fr/blog/daily-aio-audit-26-signals/", "/fr/blog/geo-28-perplexity-scor-audit-ai/", "/fr/blog/llms-txt-geo-ai-agents/", "/fr/blog/metodologia-ai-lens-web-om-web-ai-web-a2a/", "/fr/blog/misiunea-web-om-web-ai-web-a2a/", "/fr/blog/optimizare-site-ai-search/", "/fr/blog/verificare-robots-txt-google-ai-crawlers/", "/intrebari/", "/legal/", "/niveluri/", "/rezultate/", "/solutii/a2a/", "/solutii/agent-ready/", "/solutii/ai-audit/", "/solutii/ai-edge/", "/solutii/ai-lens/", "/solutii/", "/tehnologie/", "/use-cases/", "/vizibilitate-ai/"]);
const NO_CRUMBS = new Set(["/en/blog/ai-lens-cadru-comun-web-om-web-ai-web-a2a/", "/en/blog/ai-lens-daily-multi-model-observability/", "/en/blog/ai-lens-site-industrie/", "/en/blog/all-categories-multi-model-same-kpi/", "/en/blog/daily-aio-audit-26-signals/", "/en/blog/geo-28-perplexity-scor-audit-ai/", "/en/blog/llms-txt-geo-ai-agents/", "/en/blog/metodologia-ai-lens-web-om-web-ai-web-a2a/", "/en/blog/misiunea-web-om-web-ai-web-a2a/", "/en/blog/optimizare-site-ai-search/", "/en/blog/verificare-robots-txt-google-ai-crawlers/", "/en/how/a2a/", "/en/how/action/", "/en/how/discovery/", "/en/how/", "/en/how/understanding/", "/en/levels/", "/en/results/", "/en/solutions/a2a/", "/en/solutions/agent-ready/", "/en/solutions/ai-audit/", "/en/solutions/ai-edge/", "/en/solutions/ai-lens/", "/en/solutions/", "/en/technology/", "/en/why-ai/", "/en/why-now/", "/fr/blog/ai-lens-cadru-comun-web-om-web-ai-web-a2a/", "/fr/blog/ai-lens-daily-multi-model-observability/", "/fr/blog/ai-lens-site-industrie/", "/fr/blog/all-categories-multi-model-same-kpi/", "/fr/blog/daily-aio-audit-26-signals/", "/fr/blog/geo-28-perplexity-scor-audit-ai/", "/fr/blog/llms-txt-geo-ai-agents/", "/fr/blog/metodologia-ai-lens-web-om-web-ai-web-a2a/", "/fr/blog/misiunea-web-om-web-ai-web-a2a/", "/fr/blog/optimizare-site-ai-search/", "/fr/blog/verificare-robots-txt-google-ai-crawlers/", "/vizibilitate-ai/"]);
const PERSON_ID = SITE + AUTHOR_PATH + "#person";
const ORG_ID = "https://aiventure.ro/#organization";
const WEBSITE_ID = SITE + "/#website";
const BLOG_ID = SITE + "/blog/#blog";
const OG_IMAGE = SITE + "/assets/og/aiventure-a2a-1200x630.png";
const CATALOG_ID = SITE + "/pricing-catalog.json#catalog";
const GEO_CATALOG_ID = SITE + "/servicii-geo/#catalog"; // v1.66: catalogul GEO de pe homepage
const LOGO_ID = SITE + "/#logo";
const OLD_CATALOG_ID = SITE + "/#offercatalog"; // v1.39: catalogul vechi scris de mână în pagini — scos, trimiterile duc la CATALOG_ID
// Oferte scrise de mână cu alt @id decât cel din catalog -> @id-ul din catalog (aceeași ofertă).
const OFFER_ALIAS = {
  "https://aiventure.ro/contabili/#offer-plan-anual": "https://aiventure.ro/contabili/#offer-site-asistent-ai-anual",
  "https://aiventure.ro/contabili/#offer-plan-lunar": "https://aiventure.ro/contabili/#offer-site-asistent-ai-lunar",
  "https://aiventure.ro/contabili/#offer-site-ai-trial-7-days": "https://aiventure.ro/contabili/#offer-site-asistent-ai-proba-gratuita-7-zile",
  "https://aiventure.ro/contabili/#offer-trial-7-days": "https://aiventure.ro/contabili/#offer-site-asistent-ai-proba-gratuita-7-zile",
  "https://aiventure.ro/#offer-ai-visibility-check": "https://aiventure.ro/#offer-verificare-vizibilitate-ai",
  "https://aiventure.ro/produse/ai-ready-injector/#offer-abonament-ai-ready-injector": "https://aiventure.ro/produse/ai-ready-injector/#offer-ai-ready-injector-abonament",
  "https://aiventure.ro/produse/ai-ready-injector/#offer-configurare-ai-ready-injector": "https://aiventure.ro/produse/ai-ready-injector/#offer-ai-ready-injector-configurare"
};
const GBP_URL = "https://www.google.com/maps/place/?q=place_id:ChIJqZdrOrwdskAR_xC84aGEius";
const IDENTITY_URL = "https://raw.githubusercontent.com/aipath512/aiventure-identity/main/identitate/aiventure-identity.json";

// Copie de rezervă a masterului aiventure-identity v1.11 (2026-11-19) — folosită DOAR dacă masterul nu răspunde.
const IDENTITY_FALLBACK = {
  _meta: { versiune: "1.11 (copie de rezervă)" },
  firma: {
    denumire_legala: "AiVenture S.R.L.", site_principal: "https://5thelement.ai/",
    cui: "51415878", cod_tva: "RO51415878", euid: "ROONRC.J2025016406000", nr_registrul_comertului: "J2025016406000",
    data_infiintare: "2025-03-07", caen_principal: "6210",
    sediu: { strada: "Drumul Pădurea Pustnicu nr. 141C, Corp A, Etaj 2, Ap. 5", localitate: "București", sector: "Sector 1", cod_postal: "014042", tara: "RO" },
    fondator: { nume: "Dan Ionescu", orcid: "https://orcid.org/0009-0002-5498-1046", linkedin: "https://ro.linkedin.com/in/dan-ionesco-a856082a0" }
  },
  contact: { email: "contact@aiventure.ro", whatsapp: "https://api.whatsapp.com/send/?phone=40737123540" },
  profiluri: {
    linkedin_firma: "https://www.linkedin.com/company/107338970", linkedin_firma_adresa: "https://www.linkedin.com/company/aiventure-se/", linkedin_firma_nume: "AiVenture S.R.L.",
    linkedin_personal: "https://ro.linkedin.com/in/dan-ionesco-a856082a0", linkedin_personal_nume: "Dan Ionescu",
    crunchbase: "https://www.crunchbase.com/organization/aiventure-s-r-l", x: "https://x.com/aipath512",
    youtube: "https://www.youtube.com/@AIVenture-q8u", medium: "https://medium.com/@aipath512",
    facebook: "https://www.facebook.com/people/Aiventure/61573220584246/", reddit: "https://www.reddit.com/user/AiVentureRO/"
  }
};

// v1.13: comutator lei / € pe toate paginile cu prețuri. Implicit lei. Aceeași regulă ca tarifarul (pricing-catalog.json):
// preț în € -> lei = € × 5,2, rotunjit la leu întreg; afișare în € = lei ÷ 5,2, rotunjit la euro întreg.
const CURRENCY = `<script id="aiv-moneda">(function(){
var R=5.2,K='aiv_moneda',SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,CODE:1,PRE:1,OPTION:1,SELECT:1,NOSCRIPT:1};
var N='(\\\\d{1,3}(?:[.\\u00a0 ]\\\\d{3})+|\\\\d+)(?:,(\\\\d{1,2}))?';
var RE=new RegExp('(?<![\\\\w.,])'+N+'(?:(\\\\s*[\\u2013\\u2014-]\\\\s*)'+N+')?(\\\\s?)(lei|RON|\\u20ac|EUR)(?![A-Za-z\\u0103\\u00e2\\u00ee\\u0219\\u021b])','g');
function num(i,d){return Number(String(i).replace(/[.\\u00a0 ]/g,'')+'.'+(d||0))}
function ron(v,u){return (u==='lei'||u==='RON')?Math.round(v):Math.round(v*R)}
function fmt(n){return String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.')}
function mode(){try{return localStorage.getItem(K)==='eur'?'eur':'ron'}catch(e){return 'ron'}}
function show(el,m){var a=+el.dataset.ronA,b=el.dataset.ronB;var f=function(x){return fmt(m==='eur'?Math.round(x/R):x)};
 el.textContent=f(a)+(b!=null&&b!==''?(el.dataset.sep||'\\u2013')+f(+b):'')+(m==='eur'?' \\u20ac':' lei');}
function wrap(root){var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(t){
  for(var p=t.parentNode;p&&p!==document.body;p=p.parentNode){if(SKIP[p.nodeName]||(p.hasAttribute&&(p.hasAttribute('data-aiv-pret')||p.hasAttribute('data-aiv-no-convert'))))return 2}
  return /\\d/.test(t.nodeValue)&&/(lei|RON|\\u20ac|EUR)/.test(t.nodeValue)?1:2}});
 var list=[],t;while(t=w.nextNode())list.push(t);
 list.forEach(function(t){var s=t.nodeValue,out=[],last=0,m;RE.lastIndex=0;
  while(m=RE.exec(s)){var ctx=s.slice(Math.max(0,m.index-4),m.index)+s.slice(RE.lastIndex,RE.lastIndex+4);
   if(/=/.test(ctx))continue;
   var u=m[7],a=ron(num(m[1],m[2]),u),b=m[4]?ron(num(m[4],m[5]),u):null;
   var sp=document.createElement('span');sp.setAttribute('data-aiv-pret','');sp.dataset.ronA=a;if(b!=null){sp.dataset.ronB=b;sp.dataset.sep=m[3].trim()||'\\u2013'}
   out.push(document.createTextNode(s.slice(last,m.index)),sp);last=RE.lastIndex}
  if(!out.length)return;out.push(document.createTextNode(s.slice(last)));
  var f=document.createDocumentFragment();out.forEach(function(n){f.appendChild(n)});t.parentNode.replaceChild(f,t)});}
function apply(m){document.querySelectorAll('[data-aiv-pret]').forEach(function(el){show(el,m)});
 document.querySelectorAll('.aiv-moneda').forEach(function(b){b.textContent='';b.setAttribute('data-label',m==='eur'?'\\u20ac':'lei');b.setAttribute('aria-label',m==='eur'?'Pre\\u021buri \\u00een euro. Ap\\u0103sa\\u021bi pentru lei':'Pre\\u021buri \\u00een lei. Ap\\u0103sa\\u021bi pentru euro')})}
function init(){if(/^\\/(intentii|blog|assets)(-|\\/|$)/.test(location.pathname))return;wrap(document.body);if(!document.querySelector('[data-aiv-pret]'))return;
 var ref=Array.from(document.querySelectorAll('main [data-aiv-pret]')).find(function(p){return !p.closest('header,nav,footer,[data-aiv-no-toggle]')&&+p.dataset.ronA>0});
 if(ref&&!document.querySelector('.aiv-moneda')){var b=document.createElement('button');b.type='button';b.className='aiv-moneda';if(!document.getElementById('aiv-moneda-css')){var st=document.createElement('style');st.id='aiv-moneda-css';st.textContent='.aiv-moneda::before{content:attr(data-label)}';document.head.appendChild(st)}
  b.style.cssText='display:inline-block;vertical-align:middle;margin-inline-start:8px;min-width:40px;padding:3px 8px;font-size:13px;font-weight:700;border:1px solid currentColor;border-radius:99px;background:transparent;color:inherit;cursor:pointer';b.title='1 \\u20ac = 5,2 lei';
  b.addEventListener('click',function(){var m=mode()==='eur'?'ron':'eur';try{localStorage.setItem(K,m)}catch(e){}wrap(document.body);apply(m)});
  ref.parentNode.insertBefore(b,ref.nextSibling)}
 apply(mode());}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();</script>`;

const WIDGET = `
<style>
#aiv-contact-float{position:fixed;left:16px;bottom:18px;z-index:9997;display:flex;flex-direction:column;gap:10px}
#aiv-contact-float a{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.5);transition:transform .15s}
#aiv-contact-float a:hover{transform:scale(1.08)}
#aiv-contact-float .aiv-wa{background:#25d366}
#aiv-contact-float svg{width:26px;height:26px}
@media (max-width:600px){#aiv-contact-float{left:10px;bottom:12px;gap:8px}#aiv-contact-float a{width:46px;height:46px}#aiv-contact-float svg{width:23px;height:23px}}
@media print{#aiv-contact-float{display:none}}
/* v1.7: fereastra de cookie-uri pe telefon — butoanele nu mai ies din ecran, fereastra e mai compactă */
@media (max-width:600px){#aiv-consent-banner{padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px))!important;font-size:13px!important;line-height:1.45!important}#aiv-consent-banner>div{gap:10px!important}#aiv-consent-banner>div>div:first-child{min-width:0!important}#aiv-consent-banner>div>div:last-child{flex-shrink:1!important;width:100%!important;display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}#aiv-consent-banner>div>div:last-child button{width:100%!important;padding:11px 10px!important;font-size:14px!important;white-space:normal!important}#aiv-consent-banner>div>div:last-child button[data-act="accept"]{grid-column:1/-1!important}}
</style>
<div id="aiv-contact-float" aria-label="Contact AiVenture">
  <a class="aiv-wa" href="https://wa.me/40737123540" target="_blank" rel="noopener" aria-label="WhatsApp +40 737 123 540" title="WhatsApp +40 737 123 540">
    <svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.03c-.25.69-1.45 1.32-2 1.4-.51.08-1.16.11-1.87-.12-.43-.14-.98-.32-1.69-.62-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.6-.37.8-.37h.57c.18 0 .43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.65-.07.17-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.08.12.08.72-.17 1.41z"/></svg>
  </a>
</div>`;

// Componentă comună pentru toate paginile HTML. Dacă o pagină are deja bula
// #chat-launcher (de ex. homepage), componenta globală este eliminată.
// Aceasta reproduce panoul de ajutor existent; nu pretinde chat AI live.
const ASSISTANT = `
<style>
#aiv-global-help{position:fixed;right:22px;bottom:calc(23px + env(safe-area-inset-bottom,0px));z-index:9998;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
#aiv-global-help *{box-sizing:border-box}
#aiv-global-help-button{width:55px;height:55px;display:grid;place-items:center;border:1px solid #c6c7cb;border-radius:50%;background:#fff;color:#17171b;cursor:pointer;box-shadow:0 9px 28px #0007;position:relative}
#aiv-global-help-button:after{content:"";position:absolute;width:12px;height:12px;right:6px;bottom:2px;background:#fff;transform:rotate(35deg);border-radius:2px}
#aiv-global-help-dots{display:flex;gap:4px;align-items:center;position:relative;z-index:1}
#aiv-global-help-dots i{width:5px;height:5px;background:#202027;border-radius:50%;display:block}
#aiv-global-help-panel{display:none;position:absolute;right:0;bottom:72px;width:min(340px,calc(100vw - 32px));padding:21px;border:1px solid #51535d;border-radius:18px;background:#171920;color:#fff;box-shadow:0 16px 45px #000a}
#aiv-global-help-panel[aria-hidden="false"]{display:block}
#aiv-global-help-panel h2{font-size:20px;margin:0 0 10px;line-height:1.25;color:#fff}
#aiv-global-help-panel p{font-size:16px;margin:0 0 12px;color:#ced0d9;line-height:1.45}
#aiv-global-help-panel a{display:block;font-size:16px;line-height:1.35;color:#f4d5a4;text-decoration:none;border:1px solid #655640;background:#2c2929;padding:12px;border-radius:9px;margin-top:8px;font-weight:700}
#aiv-global-help-panel a:hover,#aiv-global-help-panel a:focus-visible{background:#3f3833;color:#fff}
#aiv-global-help-panel small{display:block;margin-top:14px;color:#bbc0cb;font-size:13px;line-height:1.4}
@media(max-width:600px){#aiv-global-help{right:13px;bottom:calc(13px + env(safe-area-inset-bottom,0px))}#aiv-global-help-button{width:49px;height:49px}#aiv-global-help-panel{bottom:65px}}
@media print{#aiv-global-help{display:none}}
</style>
<div id="aiv-global-help">
 <aside id="aiv-global-help-panel" aria-label="Ajutor AiVenture" aria-hidden="true" inert>
  <h2>Cum te putem ajuta?</h2>
  <p>Alege ce vrei să faci pentru firma ta.</p>
  <a href="/servicii-geo/geo-00/">Verifică dacă firma este găsită</a>
  <a href="https://firmsfinder.eu/">Găsește potențiali clienți</a>
  <a href="/contact/">Discută cu AiVenture</a>
  <small>Asistentul AI conversațional funcționează pe pagina principală: <a href="/#asistent">Întreabă asistentul AI</a></small>
 </aside>
 <button id="aiv-global-help-button" type="button" aria-label="Deschide ajutorul AiVenture" aria-controls="aiv-global-help-panel" aria-expanded="false"><span id="aiv-global-help-dots" aria-hidden="true"><i></i><i></i><i></i></span></button>
</div>
<script>
(function(){
 const root=document.getElementById('aiv-global-help');
 if(!root)return;
 if(document.getElementById('chat-launcher')){root.remove();return;}
 const btn=document.getElementById('aiv-global-help-button'), panel=document.getElementById('aiv-global-help-panel');
 function toggle(force){const open=typeof force==='boolean'?force:btn.getAttribute('aria-expanded')!=='true';btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?'Închide ajutorul AiVenture':'Deschide ajutorul AiVenture');panel.setAttribute('aria-hidden',String(!open));panel.toggleAttribute('inert',!open);}
 btn.addEventListener('click',()=>toggle());
 document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
 document.addEventListener('click',e=>{if(!root.contains(e.target))toggle(false)});
})();
</script>`;

// 13.12.2026: aceleași componente, în engleză, pe paginile /en/
const ASSISTANT_EN = ASSISTANT
  .replace('aria-label="Ajutor AiVenture"', 'aria-label="AiVenture help"')
  .replace('<h2>Cum te putem ajuta?</h2>', '<h2>How can we help?</h2>')
  .replace('<p>Alege ce vrei să faci pentru firma ta.</p>', '<p>Choose what you want to do for your company.</p>')
  .replace('<a href="/servicii-geo/geo-00/">Verifică dacă firma este găsită</a>', '<a href="/en/geo-services/?service=00#request">Check whether your company is found</a>')
  .replace('<a href="https://firmsfinder.eu/">Găsește potențiali clienți</a>', '<a href="https://firmsfinder.eu/">Find potential customers</a>')
  .replace('<a href="/contact/">Discută cu AiVenture</a>', '<a href="/en/contact/">Talk to AiVenture</a>')
  .replace('<small>Asistentul AI conversațional funcționează pe pagina principală: <a href="/#asistent">Întreabă asistentul AI</a></small>', '<small>The live AI assistant (in Romanian) runs on the homepage: <a href="/#asistent">Ask the AI assistant</a></small>')
  .split("'Deschide ajutorul AiVenture'").join("'Open AiVenture help'").split("'Închide ajutorul AiVenture'").join("'Close AiVenture help'")
  .replace('aria-label="Deschide ajutorul AiVenture"', 'aria-label="Open AiVenture help"');
// 20.12.2026: aceleași componente, în franceză, pe paginile /fr/
const ASSISTANT_FR = ASSISTANT
  .replace('aria-label="Ajutor AiVenture"', 'aria-label="Aide AiVenture"')
  .replace('<h2>Cum te putem ajuta?</h2>', '<h2>Comment pouvons-nous vous aider ?</h2>')
  .replace('<p>Alege ce vrei să faci pentru firma ta.</p>', '<p>Choisissez ce que vous voulez faire pour votre entreprise.</p>')
  .replace('<a href="/servicii-geo/geo-00/">Verifică dacă firma este găsită</a>', '<a href="/fr/audit/">Vérifier si l’entreprise est trouvée</a>')
  .replace('<a href="https://firmsfinder.eu/">Găsește potențiali clienți</a>', '<a href="https://firmsfinder.eu/">Trouver des clients potentiels</a>')
  .replace('<a href="/contact/">Discută cu AiVenture</a>', '<a href="/contact/">Parler à AiVenture</a>')
  .replace('<small>Asistentul AI conversațional funcționează pe pagina principală: <a href="/#asistent">Întreabă asistentul AI</a></small>', '<small>L’assistant IA conversationnel (en roumain) fonctionne sur la page d’accueil : <a href="/#asistent">Interroger l’assistant IA</a></small>')
  .split("'Deschide ajutorul AiVenture'").join("'Ouvrir l’aide AiVenture'").split("'Închide ajutorul AiVenture'").join("'Fermer l’aide AiVenture'")
  .replace('aria-label="Deschide ajutorul AiVenture"', 'aria-label="Ouvrir l’aide AiVenture"');
const TRUST_LINK = (en) => en === "fr"
  ? '<p class="aiv-trust-reference" style="text-align:center;margin:10px auto;padding:0 12px;font-size:13px"><a href="https://aiventure.ro/presa/#profiluri">Trust &amp; Authority — références externes, livres et DOI</a></p>'
  : en
  ? '<p class="aiv-trust-reference" style="text-align:center;margin:10px auto;padding:0 12px;font-size:13px"><a href="https://aiventure.ro/en/press/#profiluri">Trust &amp; Authority — external references, books and DOIs</a></p>'
  : '<p class="aiv-trust-reference" style="text-align:center;margin:10px auto;padding:0 12px;font-size:13px"><a href="https://aiventure.ro/presa/#profiluri">Trust &amp; Authority — referințe externe, cărți și DOI</a></p>';

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function loadIdentity() {
  try {
    const r = await fetch(IDENTITY_URL, { cf: { cacheTtl: 600, cacheEverything: true } });
    if (r.ok) { const j = await r.json(); if (j && j.firma && j.firma.cui) return j; }
  } catch (_) { /* rezerva */ }
  return IDENTITY_FALLBACK;
}

async function loadCatalog(context) {
  try {
    const u = new URL("/pricing-catalog.json", context.request.url);
    const r = context.env && context.env.ASSETS ? await context.env.ASSETS.fetch(u) : await fetch(u);
    if (!r.ok) return null;
    const d = await r.json();
    return d && Array.isArray(d.itemListElement) ? d : null;
  } catch (_) { return null; }
}

// Partea comună: firma + site + catalogul de oferte, un singur bloc pe fiecare pagină.
// Nodul complet al firmei (orgNode) e pus aici, o singură dată pe pagină; restul trimiterilor sunt @id. Ofertele fără preț („la cerere”) nu intră în catalogul schema.org.
function commonGraph(I, cat, path = "") {
  // 1 dec 2026: nodul complet al firmei revine aici (sursa unică = middleware-ul site-ului, din masterul aiventure-identity);
  // aiventure-legal-worker a fost scos de pe aiventure.ro.
  const graph = [orgNode(I), personNode(I), ...worksNodes(I), ...pressNodes(I), { "@type": "WebSite", "@id": WEBSITE_ID, url: SITE + "/", name: "aiventure.ro", alternateName: "aiventure.ro by AiVenture",
    inLanguage: "ro-RO", publisher: { "@id": ORG_ID },
    potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: SITE + "/blog/?q={search_term_string}" }, "query-input": "required name=search_term_string" } }];
  if (cat) {
    const hasPrice = (o) => o && (o.price != null || (o.priceSpecification && o.priceSpecification.price != null));
    // v1.66: pe homepage intră doar serviciile GEO-00 … GEO-11, în ordinea codului; prețurile vin din același tarifar.
    const geoOnly = path === "/";
    const geoOf = (o) => /^GEO-\d{2}$/.test(o.sku || "") ? o.sku : o["@id"] === SITE + "/#offer-verificare-vizibilitate-ai" ? "GEO-00" : "";
    let source = cat.itemListElement.filter((e) => hasPrice(e.item));
    if (geoOnly) source = source.filter((e) => geoOf(e.item)).sort((a, b) => geoOf(a.item).localeCompare(geoOf(b.item)));
    const catalogId = geoOnly ? GEO_CATALOG_ID : CATALOG_ID;
    const items = source.map((e, i) => {
      const offer = e.item;
      const geoCode = geoOf(offer) || null;
      const linkedProductOffers = new Set([
        SITE + "/produse/3webobs/#offer-3webobs",
        SITE + "/produse/ai-lens/#offer-ai-lens",
        SITE + "/produse/ai-ready-injector/#offer-ai-ready-injector-configurare",
        SITE + "/produse/ai-ready-injector/#offer-ai-ready-injector-abonament"
      ]);
      if (linkedProductOffers.has(offer["@id"]) && offer.itemOffered?.["@type"] === "Product") {
        return { ...e, position: i + 1, item: { ...offer, itemOffered: {
          ...offer.itemOffered, offers: { "@id": offer["@id"] }
        } } };
      }
      if (!geoCode || !offer.itemOffered || offer.itemOffered["@type"] !== "Service") return { ...e, position: i + 1 };
      return { ...e, position: i + 1, item: { ...offer, itemOffered: {
        ...offer.itemOffered,
        identifier: geoCode,
        "@id": SITE + "/servicii-geo/#service-" + geoCode.toLowerCase()
      } } };
    });
    graph.push({ "@type": "OfferCatalog", "@id": catalogId, name: geoOnly ? "Servicii de optimizare pentru AI (GEO) AiVenture" : cat.name || "Tarifar AiVenture",
      url: geoOnly ? SITE + "/servicii-geo/" : cat.url || SITE + "/produse/",
      description: geoOnly ? "Serviciile de optimizare pentru AI (GEO) ale AiVenture S.R.L., de la verificarea gratuită GEO-00 la GEO-11. Prețurile sunt în lei (RON), fără TVA." : cat.description, numberOfItems: items.length, itemListElement: items });
    graph[0] = { ...graph[0], hasOfferCatalog: { "@id": catalogId } }; // v1.19: provider nu există pe OfferCatalog (avertisment Google) — legătura se face din Organization
  }
  return `<script type="application/ld+json" id="aiv-schema-comun">${JSON.stringify({ "@context": "https://schema.org", "@graph": imageRights(graph) }).replace(/</g, "\\u003c")}</script>`;
}

// JSON-LD scris de mână în pagină: fără dubluri și fără prețuri în afara catalogului.
// Normalize temporal properties without fabricating historical timestamps.
function normalizeLdDates(n) {
  if (Array.isArray(n)) { n.forEach(normalizeLdDates); return n; }
  if (!n || typeof n !== "object") return n;
  const types = [].concat(n["@type"] || []);
  const strict = types.some(t => /(?:^|\/|:)(?:ProfilePage|Article|BlogPosting|NewsArticle|TechArticle|ScholarlyArticle|Report|SocialMediaPosting|DiscussionForumPosting|VideoObject)$/.test(t));
  for (const k of ["datePublished", "dateModified", "dateCreated", "uploadDate"]) {
    if (!Object.prototype.hasOwnProperty.call(n, k)) continue;
    const value = strict && (k !== "dateCreated" || types.includes("ProfilePage")) ? isoDateTime(n[k]) : iso(n[k]);
    if (value) n[k] = value; else delete n[k];
  }
  Object.values(n).forEach(normalizeLdDates);
  return n;
}
// v1.57: drepturile imaginilor proprii (găzduite pe aiventure.ro). Imaginile altora nu se ating; ce e scris deja în pagină are prioritate.
function imageRights(n) {
  if (Array.isArray(n)) { n.forEach(imageRights); return n; }
  if (!n || typeof n !== "object") return n;
  const src = n.contentUrl || n.url;
  if ([].concat(n["@type"] || []).includes("ImageObject") && typeof src === "string" && src.startsWith(SITE + "/")) {
    const rights = { contentUrl: src, creator: { "@id": ORG_ID }, creditText: "AiVenture S.R.L.", copyrightNotice: "© AiVenture S.R.L.", license: SITE + "/legal/", acquireLicensePage: SITE + "/contact/" };
    for (const k of Object.keys(rights)) if (!n[k]) n[k] = rights[k];
  }
  Object.values(n).forEach(imageRights);
  return n;
}
function normalizeLdText(text) {
  try { return JSON.stringify(imageRights(normalizeLdDates(JSON.parse(text)))).replace(/</g, "\\u003c"); }
  catch (_) { return text; }
}

function cleanLd(text, ids) {
  let data;
  try { data = JSON.parse(text); } catch (_) { return text; }
  const isOffer = (t) => [].concat(t || []).some((x) => x === "Offer" || x === "AggregateOffer");
  const walk = (n) => {
    if (Array.isArray(n)) { const a = n.map(walk).filter((x) => x !== null); a.forEach((x, i) => { if (x && x["@type"] === "ListItem" && x.position != null) x.position = i + 1; }); return a; }
    if (!n || typeof n !== "object") return n;
    const id = n["@id"];
    if (id === OLD_CATALOG_ID) return Object.keys(n).length > 1 ? null : { "@id": CATALOG_ID }; // v1.39: un singur catalog (pricing-catalog.json#catalog)
    if ((id === ORG_ID || id === WEBSITE_ID || id === LOGO_ID) && Object.keys(n).length > 1 && !n["@context"]) return { "@id": id };
    if (isOffer(n["@type"])) {
      let ref = OFFER_ALIAS[id] || id;
      if (!ref && /^GEO-\d\d$/.test(n.sku || "")) ref = n.sku === "GEO-00" ? "https://aiventure.ro/#offer-verificare-vizibilitate-ai" : "https://aiventure.ro/servicii-geo/#offer-" + n.sku.toLowerCase();
      if (ref && ids.has(ref)) return { "@id": ref };
      return null; // ofertă care nu e în catalog: nu are preț oficial, deci nu rămâne ofertă în schema.org
    }
    for (const k of Object.keys(n)) {
      const v = n[k], r = walk(v);
      if (r === null || (Array.isArray(r) && Array.isArray(v) && v.length && !r.length)) delete n[k]; else n[k] = r;
    }
    const t = [].concat(n["@type"] || []);
    if (t.includes("ListItem") && !n.item && !n.name && !n.url) return null;
    return n;
  };
  if (data && data["@id"] === ORG_ID || data && data["@id"] === WEBSITE_ID) return "{}";
  const out = walk(imageRights(normalizeLdDates(data)));
  return out === null ? "{}" : JSON.stringify(out).replace(/</g, "\\u003c");
}

async function loadArticles(context) {
  try {
    const u = new URL("/blog/articles.json", context.request.url);
    const r = context.env && context.env.ASSETS ? await context.env.ASSETS.fetch(u) : await fetch(u);
    if (!r.ok) return [];
    const d = await r.json();
    return (d.articles || []).filter((a) => a.status === "published" && a.slug);
  } catch (_) { return []; }
}

async function loadEnrich(context) {
  try {
    const u = new URL("/blog/imbogatire.json", context.request.url);
    const r = context.env && context.env.ASSETS ? await context.env.ASSETS.fetch(u) : await fetch(u);
    if (!r.ok) return {};
    const d = await r.json();
    return d.articole || {};
  } catch (_) { return {}; }
}

// Markdown simplu (articole vechi publicate ca text brut în <pre>) -> HTML real (h2, h3, liste, tabele, îngroșat).
function mdToHtml(md) {
  const inl = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const L = String(md).replace(/\r/g, "").split("\n");
  const out = []; let para = [];
  const flush = () => { if (para.length) { out.push(`<p>${inl(para.join(" "))}</p>`); para = []; } };
  for (let i = 0; i < L.length; i++) {
    const t = L[i].trim();
    if (!t) { flush(); continue; }
    let m;
    if ((m = /^(#{2,4})\s+(.*)$/.exec(t))) { flush(); const n = m[1].length >= 3 ? 3 : 2; out.push(`<h${n}>${inl(m[2])}</h${n}>`); continue; }
    if (/^\|.*\|$/.test(t)) {
      flush(); const rows = [];
      while (i < L.length && /^\|.*\|$/.test(L[i].trim())) { rows.push(L[i].trim()); i++; }
      i--;
      const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const data = rows.filter((r) => !/^\|?\s*:?-{2,}/.test(r)).map(cells); const head = data.shift() || [];
      out.push(`<div class="tw"><table><thead><tr>${head.map((c) => `<th>${inl(c)}</th>`).join("")}</tr></thead><tbody>${data.map((r) => `<tr>${r.map((c) => `<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^[-*]\s+/.test(t) || /^\d+[.)]\s+/.test(t)) {
      flush(); const ord = /^\d/.test(t), re = ord ? /^\d+[.)]\s+/ : /^[-*]\s+/, items = [];
      while (i < L.length && re.test(L[i].trim())) { items.push(L[i].trim().replace(re, "")); i++; }
      i--;
      out.push(`<${ord ? "ol" : "ul"}>${items.map((x) => `<li>${inl(x)}</li>`).join("")}</${ord ? "ol" : "ul"}>`);
      continue;
    }
    para.push(t);
  }
  flush();
  return out.join("\n");
}

const newest = (a, b) => ((b.published_at || b.published || "") + b.id).localeCompare((a.published_at || a.published || "") + a.id);
const fmtDate = (a) => (a.published || "").split("-").reverse().join(".");
const words = (s) => new Set(String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter((w) => w.length > 3));

function related(all, slug, n = 3) {
  const cur = all.find((a) => a.slug === slug);
  const others = all.filter((a) => a.slug !== slug);
  if (!cur) return others.sort(newest).slice(0, n);
  const ref = words(`${cur.category} ${cur.title} ${(cur.keywords || []).join(" ")}`);
  const score = (a) => { let s = 0; for (const w of words(`${a.category} ${a.title} ${(a.keywords || []).join(" ")}`)) if (ref.has(w)) s++; return s; };
  return others.map((a) => ({ a, s: score(a) })).sort((x, y) => y.s - x.s || newest(x.a, y.a)).slice(0, n).map((x) => x.a);
}

const lnk = (u, t) => `<a href="${esc(u)}" rel="noopener">${esc(t)}</a>`;
function phoneOf(I) { const m = /phone=(\d+)/.exec((I.contact && I.contact.whatsapp) || ""); return m ? m[1] : "40737123540"; }

function legalList(I) {
  const f = I.firma || {}, s = f.sediu || {}, c = I.contact || {}, p = I.profiluri || {};
  const li = (k, v) => (v ? `<li><strong>${esc(k)}:</strong> ${v}</li>` : "");
  const ph = phoneOf(I);
  return `<ul>`
    + li("Denumire legală", esc(f.denumire_legala))
    + li("CUI", `${esc(f.cui)} · <strong>Cod TVA:</strong> ${esc(f.cod_tva)}`)
    + li("Nr. Registrul Comerțului", `${esc(f.nr_registrul_comertului)} · <strong>EUID:</strong> ${esc(f.euid)}`)
    + li("Înființată", `${esc((f.data_infiintare || "").split("-").reverse().join("."))} · <strong>CAEN principal:</strong> ${esc(f.caen_principal)}`)
    + li("Sediu social", esc([s.strada, s.sector, s.localitate, s.cod_postal, "România"].filter(Boolean).join(", ")))
    + li("Fondator", f.fondator ? `${esc(f.fondator.nume)}${f.fondator.orcid ? " · ORCID " + lnk(f.fondator.orcid, f.fondator.orcid.replace(/^.*orcid\.org\//, "")) : ""}` : "")
    + li("Contact", `<a href="mailto:${esc(c.email).replace("@", "&#64;")}" rel="noopener">${esc(c.email).replace("@", "&#64;")}</a> · WhatsApp ${lnk("https://wa.me/" + ph, ph)}`)
    + li("LinkedIn", [p.linkedin_firma && lnk(p.linkedin_firma, (p.linkedin_firma_nume || "AiVenture S.R.L.") + " (firma)"), p.linkedin_personal && lnk(p.linkedin_personal, (p.linkedin_personal_nume || "Dan Ionescu") + " (fondator)")].filter(Boolean).join(" · "))
    + li("Alte profiluri", [p.crunchbase && lnk(p.crunchbase, "Crunchbase"), p.youtube && lnk(p.youtube, "YouTube"), p.x && lnk(p.x, "X"), p.medium && lnk(p.medium, "Medium")].filter(Boolean).join(" · "))
    + li("Site-uri", `${lnk("https://5thelement.ai/", "5thelement.ai")} · ${lnk(SITE + "/", "aiventure.ro")}`)
    + `</ul>`;
}

const CSS = `<style>
.aiv-box{margin-top:46px;padding:18px 18px 14px;border:1px solid #292d36;border-radius:12px;background:#0d1016;font-size:15px;line-height:1.6;color:#e9e9ec}
.aiv-box h2{margin:0 0 10px;font-size:20px;line-height:1.25}.aiv-box ul{margin:8px 0;padding-left:18px}.aiv-box li{margin:3px 0}
.aiv-box a{color:#e7c86e}.aiv-row{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}
.aiv-btn{display:inline-block;padding:9px 14px;border-radius:9px;border:1px solid #e7c86e;background:transparent;color:#e7c86e;font:600 14px system-ui,sans-serif;cursor:pointer;text-decoration:none}
.aiv-btn.p{background:#e7c86e;color:#090b10!important}.aiv-btn:hover{filter:brightness(1.1)}
.aiv-rel{list-style:none;padding:0!important}.aiv-rel li{border-top:1px solid #292d36;padding:8px 0}.aiv-rel small{color:#9298a4}
.aiv-ok{font-size:13px;color:#8fd19e;min-height:18px}
</style>`;

const SITE_CSS = `<style>
.aiv-hdr{border-bottom:1px solid #292d36;background:#090b10}.aiv-hdr .w{max-width:1100px;margin:auto;padding:12px 18px;display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px}
.aiv-hdr .brand{font:700 18px system-ui,sans-serif;color:#f5f5f5;text-decoration:none}.aiv-hdr .brand span{color:#9298a4;font-weight:400;font-size:13px}
.aiv-hdr nav{display:flex;flex-wrap:wrap;gap:4px 14px}.aiv-hdr nav a{color:#c9ccd3;font-size:14px;text-decoration:none}.aiv-hdr nav a:hover{color:#e7c86e}
.aiv-hdr form{margin-left:auto;display:flex}.aiv-hdr input{width:210px;max-width:52vw;padding:7px 10px;border-radius:8px;border:1px solid #292d36;background:#0d1016;color:#f5f5f5;font-size:14px}
.aiv-bc{font-size:13px;color:#9298a4}.aiv-bc a{color:#9298a4}.aiv-bc span[aria-current]{color:#c9ccd3}
.aiv-by{font-size:14px;color:#b8bcc6;margin:6px 0 0}.aiv-cp{padding:4px 10px;border-radius:8px;border:1px solid #e7c86e;background:transparent;color:#e7c86e;font:600 13px system-ui,sans-serif;cursor:pointer}.aiv-cp:hover{background:#e7c86e;color:#090b10}.aiv-by a{color:#e7c86e}
.aiv-pub{font-size:14px;line-height:1.55;color:#c9ccd3;margin:8px 0 0;padding:10px 14px;border-left:3px solid #e7c86e;background:#0d1016;border-radius:0 8px 8px 0}.aiv-pub p{margin:2px 0}.aiv-pub a{color:#e7c86e}.aiv-pub .aiv-dis{color:#9298a4;font-size:13px;margin-top:6px}
.aiv-toc{margin:22px 0;padding:12px 16px;border:1px solid #292d36;border-radius:10px;background:#0d1016;font-size:15px}.aiv-toc strong{display:block;margin-bottom:4px}.aiv-toc ol{margin:0;padding-left:20px}.aiv-toc a{color:#e7c86e}
.aiv-faq{margin:40px 0 0;padding:18px;border:1px solid #292d36;border-radius:12px;background:#0d1016}.aiv-faq>h2{margin:0 0 8px}.aiv-faq details{border-top:1px solid #292d36;padding:10px 0}.aiv-faq summary{cursor:pointer;list-style:none}.aiv-faq summary h3{display:inline;font-size:17px;color:#e7c86e;margin:0}.aiv-faq p{margin:6px 0 0}
.aiv-ftr{border-top:1px solid #292d36;margin-top:40px;padding:22px 18px;font-size:13px;color:#9298a4;text-align:center}.aiv-ftr a{color:#9298a4;margin:0 6px}
</style>`;
const BASE_CSS = `<style>*{box-sizing:border-box}body{margin:0;background:#090b10;color:#f5f5f5;font:17px/1.7 system-ui,-apple-system,Segoe UI,sans-serif}main{max-width:820px;margin:auto;padding:26px 18px 80px}a{color:#e7c86e;text-decoration:none}h1{font-size:clamp(32px,6vw,52px);line-height:1.08;margin:20px 0 12px}h2{margin-top:40px;line-height:1.2}</style>`;

const NAV = [["/", "Acasă"], ["/produse/", "Produse"], ["/servicii/", "Servicii"], ["/servicii-geo/", "GEO"], ["/blog/", "Blog"], ["/contact/", "Contact"]];
// Header unic: aceeași identitate vizuală și aceleași acțiuni ca pe homepage.
// Stilurile sunt încapsulate pentru a nu schimba tipografia și layoutul paginilor vechi.
const GLOBAL_HEADER_CSS = `<style id="aiv-global-header-style">@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto!important}}
.aiv-inv-el,.aiv-inv-el :is(img,video,iframe,canvas,.aiv-inv-keep){filter:invert(1) hue-rotate(180deg)}
.aiv-global-header{position:sticky;top:0;z-index:1000;width:100%;background:#08090cf2;border-bottom:1px solid #2e3037;backdrop-filter:blur(16px);font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#f4f4f6;line-height:1.2}
.aiv-global-header *{box-sizing:border-box}
header.aiv-global-header{max-width:none!important;width:auto!important;margin:0!important;padding:0!important}
.aiv-global-header .aiv-gh-row{width:min(1160px,calc(100% - 34px));min-height:80px;margin:auto;display:flex;align-items:center;gap:10px}
.aiv-global-header .aiv-gh-brand{display:flex;align-items:center;gap:11px;margin-right:auto;color:#f4f4f6!important;text-decoration:none!important;font-size:27px;font-weight:800;letter-spacing:-1.2px;white-space:nowrap}
.aiv-global-header .aiv-gh-mark{width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:#22b9a9;color:#032a2b;font-size:24px;letter-spacing:-1px}
.aiv-global-header .aiv-gh-control{display:inline-flex;align-items:center;justify-content:center;height:40px;border:1px solid #3c3e47;border-radius:40px;background:#171920;color:#eee;cursor:pointer;font-family:inherit;line-height:1}
.aiv-global-header .aiv-gh-theme{width:40px;font-size:23px}
.aiv-global-header .aiv-gh-language{position:relative;margin:0}
.aiv-global-header .aiv-gh-language select{appearance:none;width:65px;height:40px;padding:0 24px 0 13px;border:1px solid #3c3e47;border-radius:40px;background:#171920;color:#eee;font:650 17px system-ui,sans-serif;cursor:pointer}
.aiv-global-header .aiv-gh-language:after{content:'⌄';position:absolute;pointer-events:none;right:9px;top:6px;font-size:23px}
.aiv-global-header .aiv-gh-menu{width:44px;font-size:28px}
.aiv-global-header .aiv-gh-panel{display:none;position:absolute;right:20px;top:calc(100% - 9px);width:min(320px,calc(100% - 40px));max-height:75vh;overflow:auto;padding:12px;border:1px solid #40424a;border-radius:16px;background:#15161c;box-shadow:0 22px 40px #0009}
.aiv-global-header .aiv-gh-panel.open{display:grid}
.aiv-global-header .aiv-gh-panel a{display:block;padding:13px 14px;border-radius:9px;color:#dcdde3!important;text-decoration:none!important;font:500 19px/1.3 system-ui,sans-serif}
.aiv-global-header .aiv-gh-panel a:hover,.aiv-global-header .aiv-gh-panel a:focus-visible{background:#272a32;color:#fff!important}
.aiv-global-header button:focus-visible,.aiv-global-header select:focus-visible,.aiv-global-header a:focus-visible{outline:2px solid #d4ac62;outline-offset:3px}
/* Același arbore de navigație pe homepage și pe paginile injectate la Edge. */
.aiv-gh-panel,#menu-panel:has(.aiv-nav-tree){color:#ececf0;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
.aiv-gh-panel .aiv-nav-tree,#menu-panel .aiv-nav-tree{display:grid;gap:14px}
.aiv-nav-tree{font-size:16px;text-align:left}
.aiv-nav-tree *{box-sizing:border-box}
.aiv-nav-tree .aiv-nav-primary{display:grid;gap:8px}
.aiv-nav-tree .aiv-nav-heading{display:flex;align-items:center;gap:8px;min-width:0}
.aiv-nav-tree .aiv-nav-heading>a{flex:1;min-width:0;font-weight:800!important;color:#f6f4ee!important}
.aiv-nav-tree button{font:inherit;cursor:pointer;border:1px solid #4b4e59;border-radius:10px;background:#202129;color:#f1f1f4;min-width:44px;min-height:44px}
.aiv-nav-tree button[aria-expanded="true"]{border-color:#d4ac62;color:#e5bf7b}
.aiv-nav-tree .aiv-nav-heading>a,.aiv-nav-tree .aiv-nav-sub>a,.aiv-nav-tree .aiv-nav-resources a{display:flex;align-items:center;min-height:44px;padding:10px 12px;border-radius:9px;text-decoration:none!important}
.aiv-nav-tree .aiv-nav-branch{border:1px solid #393b46;border-radius:12px;padding:8px;background:#1a1b22}
.aiv-nav-tree .aiv-nav-subtree{display:none;padding:12px 0 5px}
.aiv-nav-tree .aiv-nav-subtree.is-open{display:grid;gap:10px}
.aiv-nav-tree .aiv-nav-sub{min-width:0}
.aiv-nav-tree .aiv-nav-sub>a{color:#e5e6ec!important;font-size:16px!important;font-weight:650!important}
.aiv-nav-tree .aiv-nav-sub>a:hover{background:#292c34}
.aiv-nav-tree .aiv-nav-sub-row{display:flex;gap:7px;align-items:center}
.aiv-nav-tree .aiv-nav-sub-row>a{flex:1;min-width:0}
.aiv-nav-tree .aiv-nav-sub-row button{display:none;font-size:18px}
.aiv-nav-tree .aiv-nav-tertiary{display:flex;gap:8px;flex-wrap:wrap;padding:2px 6px 9px}
.aiv-nav-tree .aiv-nav-tertiary a{display:inline-flex;align-items:center;min-height:44px;padding:8px 11px;border:1px solid #4a3f2e;border-radius:8px;color:#eac98e!important;text-decoration:none!important;font-size:14px!important}
.aiv-nav-tree .aiv-nav-resources{border-top:1px solid #41434b;padding-top:12px}
.aiv-nav-tree .aiv-nav-resources>strong{display:block;margin:0 8px 8px;color:#d7b779;font-size:13px;letter-spacing:.09em;text-transform:uppercase}
.aiv-nav-tree .aiv-nav-resources>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
.aiv-nav-tree .aiv-nav-resources a{font-size:14px!important;color:#c9cbd3!important}
.aiv-nav-tree .aiv-nav-svc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px}
.aiv-nav-tree .aiv-nav-svc a{display:flex!important;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:8px 12px!important;border-radius:9px;border-bottom:1px solid #333640;color:#f1f1f4!important;font-size:15px!important;font-weight:600!important;line-height:1.3!important;text-decoration:none!important}
.aiv-nav-tree .aiv-nav-svc a:hover,.aiv-nav-tree .aiv-nav-svc a:focus-visible{background:#292c34}
.aiv-nav-tree .aiv-nav-svc small{display:block;color:#aeb2bd;font-size:12px;font-weight:600}
.aiv-nav-tree .aiv-nav-svc b{flex:none;color:#e5bf7b;font-size:15px;white-space:nowrap}
.aiv-nav-tree .aiv-nav-svc a.aiv-svc-free{grid-column:1/-1;border:1px solid #d4ac62}
.aiv-nav-tree .aiv-nav-tva{margin:8px 12px 2px;color:#aeb2bd;font-size:13px}
.aiv-nav-tree .aiv-nav-cta{display:block!important;text-align:center;background:#d4ac62!important;color:#15100a!important;border-radius:11px;padding:13px!important;font-size:16px!important;font-weight:800!important}
.aiv-nav-tree .aiv-nav-fii .aiv-nav-subtree{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:14px}
.aiv-nav-tree .aiv-nav-fii .aiv-nav-subtree .aiv-nav-sub{border-bottom:1px solid #333640;padding-bottom:3px}
.aiv-nav-tree .aiv-nav-fii .aiv-nav-cta{grid-column:1/-1;justify-self:start;align-self:start}
.aiv-global-header .aiv-gh-panel:has(.aiv-nav-tree){width:min(850px,calc(100vw - 40px));max-height:min(76vh,760px);right:20px;top:calc(100% - 5px);padding:18px;overflow-y:auto}
#menu-panel:has(.aiv-nav-tree){width:min(850px,calc(100vw - 40px));max-height:min(76vh,760px);overflow-y:auto;padding:18px}
body.aiv-nav-locked{overflow:hidden}
@media(max-width:700px){
.aiv-global-header .aiv-gh-panel:has(.aiv-nav-tree),#menu-panel:has(.aiv-nav-tree){position:fixed;top:80px;left:0;right:0;width:100vw;max-width:none;height:calc(100dvh - 80px);max-height:none;border-radius:0;border-left:0;border-right:0;overflow-y:auto;overscroll-behavior:contain;padding:18px 17px 35px;background:#15161c}
.aiv-nav-tree .aiv-nav-fii .aiv-nav-subtree,.aiv-nav-tree .aiv-nav-svc{grid-template-columns:1fr}
.aiv-nav-tree .aiv-nav-fii .aiv-nav-sub:nth-child(n){grid-column:auto;grid-row:auto}
.aiv-nav-tree .aiv-nav-fii .aiv-nav-cta{grid-column:auto;grid-row:auto}
.aiv-nav-tree .aiv-nav-tertiary{display:none;margin-left:12px}
.aiv-nav-tree .aiv-nav-tertiary.is-open{display:flex}
.aiv-nav-tree .aiv-nav-sub-row button{display:inline-flex;align-items:center;justify-content:center}
.aiv-nav-tree .aiv-nav-resources>div{grid-template-columns:1fr}
.aiv-nav-tree .aiv-nav-branch{padding:7px}
}
@media(max-width:540px){.aiv-global-header .aiv-gh-row{min-height:67px}.aiv-global-header .aiv-gh-brand{font-size:24px}.aiv-global-header .aiv-gh-mark{width:36px;height:36px;font-size:21px}.aiv-global-header .aiv-gh-control,.aiv-global-header .aiv-gh-language select{height:36px}.aiv-global-header .aiv-gh-theme{width:36px}.aiv-global-header .aiv-gh-language select{width:62px;padding:0 22px 0 11px;font-size:15px}.aiv-global-header .aiv-gh-menu{width:39px}.aiv-global-header .aiv-gh-panel:has(.aiv-nav-tree),#menu-panel:has(.aiv-nav-tree){top:67px;height:calc(100dvh - 67px)}}
@media(max-width:360px){.aiv-global-header .aiv-gh-row{gap:6px}.aiv-global-header .aiv-gh-brand{font-size:21px;gap:8px}.aiv-global-header .aiv-gh-mark{width:32px;height:32px;font-size:18px}.aiv-global-header .aiv-gh-theme{width:34px}.aiv-global-header .aiv-gh-menu{width:36px;font-size:24px}}
</style>`;
// Sursa unică de navigație pentru ambele prezentări: mega-menu și drawer.
const GLOBAL_MENU = [
  { id:"fii", title:"FII GĂSIT", href:"/#fii-gasit-intro", children:[
    {title:"Servicii de optimizare pentru AI (GEO)",href:"/servicii-geo/"},
    {title:"Servicii ChatGPT",href:"/servicii-chatgpt/"},
    {title:"Ecosistem AI AiVenture",href:"/ecosistem-ai/#fii-gasit"},
    {title:"SEO · Google",href:"/seo/"},
    {title:"Servicii optimizare AEO",href:"/aeo/"},
    {title:"AIO · AI Optimization",href:"/aio/"},
    {title:"Barometrul GEO",href:"/servicii-geo/barometrul-geo/"}
  ]},
  {id:"gaseste",title:"GĂSEȘTE CLIENȚI",href:"/#cauta-intro",children:[
    {title:"FirmsFinder",href:"https://firmsfinder.eu/"},
    {title:"Capabilități de prospectare AI",href:"/ecosistem-ai/#gaseste-clienti"}
  ]},
  {id:"creste",title:"CREȘTE CU GOOGLE & AI",href:"/#creste-cu-ai",children:[
    {title:"WAO™ · Agenți pe web",href:"/wao/"},
    {title:"Productivitate și agenți AI",href:"/ecosistem-ai/#creste-workspace"},
    {title:"Dezvoltare și infrastructură AI",href:"/ecosistem-ai/#creste-dezvoltare"}
  ]}
];
// v1.59: serviciile plătite, în ordinea codului, cu prețul din registrul oficial (servicii-geo.json).
const MENU_LUNAR = new Set(["GEO-08","GEO-10","GEO-11"]);
const MENU_SERVICES = [...GEO_REG.servicii].sort((a,b)=>a.id.localeCompare(b.id)).map(s=>({id:s.id,nume:s.nume,href:new URL(s.url).pathname,pret:s.pret_lei?`${s.pret_lei} lei${MENU_LUNAR.has(s.id)?"/lună":""}*`:"Gratuit"}));
const SERVICES_BLOCK = `<section class="aiv-nav-branch aiv-nav-servicii"><div class="aiv-nav-heading"><a href="/servicii-geo/">SERVICII DE OPTIMIZARE GEO ȘI PREȚURI</a></div><div class="aiv-nav-svc">${MENU_SERVICES.map(s=>`<a href="${s.href}"${s.pret==="Gratuit"?' class="aiv-svc-free"':""}><span class="aiv-svc-n"><small>${s.id}</small>${s.nume}</span><b>${s.pret}</b></a>`).join("")}</div><p class="aiv-nav-tva">* Prețurile sunt fără TVA.</p></section>`;
// v1.47: în meniu rămân doar linkurile vitale; restul sunt în footer (QUICK_LINKS).
const GLOBAL_RESOURCES = [["/produse/","Prețuri"],["/studii-de-caz/","Studii de caz"],["/contact/","Contact"]];
// v1.48: un singur footer pentru toate paginile RO (fără dubluri); înlocuiește footerele vechi scrise în pagini.
const FOOTER_COLS = [
  ["Servicii",[["/servicii-geo/","Servicii de optimizare pentru AI (GEO)"],["/servicii-chatgpt/","Servicii ChatGPT"],["/ecosistem-ai/","Ecosistem AI AiVenture"],["/seo/","SEO · Google"],["/aeo/","Servicii optimizare AEO"],["/aio/","AIO · AI Optimization"],["/wao/","WAO™ · Agenți pe web"],["https://firmsfinder.eu/","FirmsFinder"],["/servicii/","Toate serviciile"],["/produse/","Prețuri"],["/servicii-geo/geo-00/","Test gratuit"]]],
  ["Soluții",[["/solutii/ai-lens/","AI LENS"],["/solutii/ai-audit/","AI AUDIT"],["/solutii/ai-edge/","AI EDGE"],["/solutii/agent-ready/","AGENT READY"],["/solutii/a2a/","A2A READY"],["/niveluri/","Nivelurile AI"],["/use-cases/","Pentru cine"],["/standard/","Standard"]]],
  ["Resurse",[["/intrebari/geo/","Ghid GEO"],["/intrebari/","Banca de întrebări"],["/servicii-geo/barometrul-geo/","Barometrul GEO"],["/studii-de-caz/","Studii de caz"],["/exemple/","Exemple"],["/exemplu-ecbtax/","Exemplu ECBTAX"],["/rezultate/","Rezultate"],["/dovezi/","Dovezi"],["/blog/","Blog"],["/faq/","FAQ"],["/intentii/","Intenții și cuvinte-cheie"]]],
  ["AiVenture",[["/despre/","Despre"],["/echipa/","Echipa"],["/viziune/","Viziune"],["/cum/","Cum funcționează"],["/de-ce-ai/","De ce AI?"],["/de-ce-acum/","De ce acum?"],["/arhitectura/","Arhitectură"],["/tehnologie/","Tehnologie"],["/three-webs/","3 Webs"],["/eu-ai-act-ready/","EU AI Act"],["/presa/","Presă"],["/autor/dan-ionescu/","Autor"],["/ai/#profiluri","Profiluri verificate"],["/presa/#profiluri","Trust &amp; Authority"],["/contact/","Contact"],["/legal/","Informații legale"]]]
];
const SITE_FOOTER_CSS = `<style id="aiv-site-footer-css">.aiv-site-footer{border-top:1px solid #292d36;margin-top:48px;padding:32px 20px 22px;color:#9298a4;font-size:13.5px;line-height:1.5}.aiv-site-footer .aiv-sf-in{max-width:1100px;margin:0 auto}.aiv-site-footer .aiv-sf-tag{margin:0 0 22px;color:#c7cbd3;max-width:640px}.aiv-site-footer .aiv-sf-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px}.aiv-site-footer .aiv-sf-grid{align-items:start}.aiv-site-footer .aiv-sf-grid>div{margin:0;padding:0}.aiv-site-footer h2.aiv-sf-h{margin:0 0 10px!important;padding:0!important;line-height:1.3!important;font-size:12px!important;font-weight:700!important;font-family:inherit!important;letter-spacing:.08em;text-transform:uppercase;color:#d4af37;border:0!important;background:none!important;text-align:left!important;max-width:none!important}.aiv-site-footer h2.aiv-sf-h::before,.aiv-site-footer h2.aiv-sf-h::after{content:none!important;display:none!important}.aiv-site-footer .aiv-sf-grid a{display:block;color:#9298a4;text-decoration:none;padding:3px 0}.aiv-site-footer a:hover{color:#fff}.aiv-site-footer .aiv-sf-base{margin-top:26px;padding-top:16px;border-top:1px solid #292d36;display:flex;flex-wrap:wrap;gap:8px 18px;justify-content:space-between;font-size:12.5px}.aiv-site-footer .aiv-sf-base a{color:#9298a4}@media(max-width:860px){.aiv-site-footer .aiv-sf-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:420px){.aiv-site-footer .aiv-sf-grid{grid-template-columns:1fr}}body.light .aiv-site-footer,body.light .aiv-site-footer a{color:#4b5160}body.light .aiv-site-footer .aiv-sf-tag{color:#20232a}body.light .aiv-site-footer a:hover{color:#000}</style>`;
const SITE_FOOTER = `<footer class="aiv-site-footer" data-aiv-footer="v1"><div class="aiv-sf-in"><p class="aiv-sf-tag">Nu trebuie să devii o companie AI. Trebuie să faci compania ta pregătită pentru lumea în care AI-ul o poate descoperi, înțelege, recomanda și utiliza.</p><nav class="aiv-sf-grid" aria-label="Linkuri site">${FOOTER_COLS.map(([h,ls])=>`<div><h2 class="aiv-sf-h">${h}</h2>${ls.map(([u,l])=>`<a href="${u}">${l}</a>`).join("")}</div>`).join("")}</nav><div class="aiv-sf-base"><span>© 2026 AiVenture S.R.L. · CUI 51415878 · București</span><span><a href="mailto:contact&#64;aiventure.ro">contact&#64;aiventure.ro</a> · <a href="https://wa.me/40737123540" rel="noopener">WhatsApp +40 737 123 540</a></span></div></div></footer>`;
const QUICK_BLOCK = SITE_FOOTER, QUICK_CSS = SITE_FOOTER_CSS;
// 2026-12-13: meniu propriu pentru paginile în engleză (doar pagini EN existente)
const EN_MENU = [["GEO services and prices","/en/geo-services/"],["Free quick check","/en/geo-services/?service=00#request"],["GEO guide: questions and answers","/en/questions/geo/"],["Solutions: the AI maturity ladder","/en/solutions/"],["Products","/en/products/"],["SEO · AEO · AIO","/en/aio/"],["Case studies","/en/case-studies/"],["Journal","/en/blog/"],["About AiVenture","/en/about/"],["Contact","/en/contact/"],["Română — Romanian site","/"]];
const FR_MENU = [["Accueil","/fr/"],["Demander un audit de visibilité","/fr/audit/"],["Blog","/fr/blog/"],["Études de cas","/fr/etudes-de-cas/"],["Preuve OBS-002","/fr/preuves/OBS-002/"],["Expérience EXP-GEO-0001","/fr/preuves/EXP-GEO-0001/"],["English site","/en/"],["Română — site roumain","/"]];
const renderMenu = (lang="ro") => lang==="fr" ? `<div class="aiv-nav-tree" data-aiv-menu="v2-fr"><div class="aiv-nav-resources"><strong>AiVenture · Français</strong><div>${FR_MENU.map(([l,u])=>`<a href="${u}">${l}</a>`).join("")}</div></div></div>` : lang==="en" ? `<div class="aiv-nav-tree" data-aiv-menu="v2-en"><div class="aiv-nav-resources"><strong>AiVenture · English</strong><div>${EN_MENU.map(([l,u])=>`<a href="${u}">${l}</a>`).join("")}</div></div></div>` : `<div class="aiv-nav-tree" data-aiv-menu="v2"><div class="aiv-nav-primary">${SERVICES_BLOCK}${GLOBAL_MENU.map(g=>`
<section class="aiv-nav-branch aiv-nav-${g.id}">
<div class="aiv-nav-heading"><a href="${g.href}">${g.title}</a><button type="button" aria-expanded="false" aria-label="Extinde ${g.title}" aria-controls="aiv-sub-${g.id}" data-aiv-expand="aiv-sub-${g.id}">⌄</button></div>
<div class="aiv-nav-subtree" id="aiv-sub-${g.id}">${g.children.map((c,i)=>`<div class="aiv-nav-sub" data-group="${c.group||""}"><div class="aiv-nav-sub-row"><a href="${c.href}">${g.id==="fii"?`${i+1}. `:""}${c.title}</a>${c.links?`<button type="button" aria-expanded="false" aria-label="Opțiuni ${c.title}" aria-controls="aiv-third-${g.id}-${i}" data-aiv-expand="aiv-third-${g.id}-${i}">⌄</button>`:""}</div>${c.links?`<div class="aiv-nav-tertiary" id="aiv-third-${g.id}-${i}">${c.links.map(([label,href])=>`<a href="${href}">${label}</a>`).join("")}</div>`:""}</div>`).join("")}
${g.id==="fii"?'<a class="aiv-nav-cta" href="/audit-ai/">Test gratuit în ChatGPT</a>':""}</div></section>`).join("")}</div>
<div class="aiv-nav-resources"><strong>Acces rapid</strong><div>${GLOBAL_RESOURCES.map(([url,label])=>{if(url==="/studii-de-caz/"){if(lang==="en"){url="/en/case-studies/";label="Case studies"}else if(lang==="fr"){url="/fr/etudes-de-cas/";label="Études de cas"}}return `<a href="${url}">${label}</a>`}).join("")}</div></div></div>`;
const header = (lang="ro") => `<header class="aiv-global-header" data-aiv-header="v2"><div class="aiv-gh-row"><a class="aiv-gh-brand" href="/" aria-label="AiVenture"><img class="aiv-gh-mark" src="/assets/aiventure-logo-126.webp" alt="Sigla AiVenture" title="AiVenture" width="42" height="42" style="object-fit:contain;background:transparent;padding:0;flex-shrink:0">AiVenture</a><button class="aiv-gh-control aiv-gh-theme" type="button" aria-label="${lang==="en"?"Switch theme":lang==="fr"?"Changer de thème":"Comută tema"}">☀</button><label class="aiv-gh-language"><span class="sr" style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden">${lang==="en"?"Choose language":lang==="fr"?"Choisir la langue":"Alege limba"}</span><select><option value="ro">RO</option><option value="en">EN</option><option value="fr">FR</option></select></label><button class="aiv-gh-control aiv-gh-menu" type="button" aria-controls="aiv-global-menu" aria-expanded="false" aria-label="${lang==="en"?"Open menu":lang==="fr"?"Ouvrir le menu":"Deschide meniul"}">☰</button></div><nav class="aiv-gh-panel" id="aiv-global-menu" aria-label="${lang==="en"?"Navigation":lang==="fr"?"Navigation":"Navigație"}">${renderMenu(lang)}</nav></header>`;
const GLOBAL_HEADER_SCRIPT = `<script id="aiv-global-header-script">(function(){
const h=document.querySelector('.aiv-global-header');
const panel=h?h.querySelector('.aiv-gh-panel'):document.querySelector('#menu-panel');
const btn=h?h.querySelector('.aiv-gh-menu'):document.querySelector('#menu');
if(!panel||!btn||!panel.querySelector('[data-aiv-menu]'))return;
/* Tema luminoasă: pagină întunecată → se inversează blocurile ei; elementele fixe (WhatsApp, asistent, cookie) și câmpurile deja albe rămân cum sunt. */
let lightOn=false;
const rgb=c=>(c.match(/[0-9.]+/g)||[]).map(Number),lum=c=>(c[0]*299+c[1]*587+c[2]*114)/1000;
const aivLightPage=()=>lum(rgb(getComputedStyle(document.querySelector('main')||document.body).color))<=128;
function aivTheme(on){const b=document.body;
document.querySelectorAll('.aiv-inv-el,.aiv-inv-keep').forEach(e=>e.classList.remove('aiv-inv-el','aiv-inv-keep'));b.classList.remove('light');b.style.removeProperty('background');if(!on)return;
if(aivLightPage()){/* pagină deschisă la culoare → o întunecăm; ce este deja făcut pentru fundal închis (header, badge, footer, cadran) rămâne neschimbat */
const isDark=e=>{const c=rgb(getComputedStyle(e).backgroundColor);return c.length>2&&(c[3]===undefined||c[3]>.6)&&lum(c)<60};
const el2=[...b.children].filter(e=>!/^(SCRIPT|STYLE|LINK|TEMPLATE|DIALOG)$/.test(e.tagName)&&e.id!=='aiv-edge-badge'&&e.offsetHeight>0&&getComputedStyle(e).position!=='fixed'&&!isDark(e)&&lum(rgb(getComputedStyle(e).color))<=128);
const kp=el2.flatMap(e=>[...e.querySelectorAll('div,section,figure,aside,table')]).filter(isDark).filter((e,i,a)=>!a.some(o=>o!==e&&o.contains(e)));
b.style.setProperty('background','#0b0c10','important');el2.forEach(e=>e.classList.add('aiv-inv-el'));kp.forEach(e=>e.classList.add('aiv-inv-keep'));return}
let g=rgb(getComputedStyle(b).backgroundColor);if(g.length<3||g[3]===0)g=rgb(getComputedStyle(document.documentElement).backgroundColor);if(g.length<3||g[3]===0)g=[10,10,10];
const els=[...b.children].filter(e=>!/^(SCRIPT|STYLE|LINK|TEMPLATE|DIALOG)$/.test(e.tagName)&&e.offsetHeight>0&&getComputedStyle(e).position!=='fixed');
const keep=els.flatMap(e=>[...e.querySelectorAll('input,select,textarea,summary')]).filter(e=>{const c=rgb(getComputedStyle(e).backgroundColor);return c.length>2&&c[3]!==0&&lum(c)>180});
b.style.setProperty('background','rgb('+g.slice(0,3).map(x=>255-x).join(',')+')','important');els.forEach(e=>e.classList.add('aiv-inv-el'));keep.forEach(e=>e.classList.add('aiv-inv-keep'))}
const theme=h?h.querySelector('.aiv-gh-theme'):document.querySelector('#theme');
const natLight=aivLightPage();if(theme&&natLight)theme.textContent='☾';
if(theme)document.addEventListener('click',ev=>{if(!theme.contains(ev.target))return;ev.stopPropagation();lightOn=!lightOn;aivTheme(lightOn);const moon=lightOn!==natLight;theme.textContent=moon?'☾':'☀';const p=location.pathname;theme.setAttribute('aria-label',p.startsWith('/en/')?(moon?'Switch to dark mode':'Switch to light mode'):p.startsWith('/fr/')?(moon?'Activer le mode sombre':'Activer le mode clair'):(moon?'Activează modul întunecat':'Activează modul luminos'))},true);
function sync(){document.body.classList.toggle('aiv-nav-locked',panel.classList.contains('open')&&matchMedia('(max-width:700px)').matches)}
function close(){panel.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label',(location.pathname.indexOf('/en/')===0?'Open menu':location.pathname.indexOf('/fr/')===0?'Ouvrir le menu':'Deschide meniul'));sync()}
if(h)btn.addEventListener('click',()=>{const open=panel.classList.toggle('open');btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?(location.pathname.indexOf('/en/')===0?'Close menu':location.pathname.indexOf('/fr/')===0?'Fermer le menu':'Închide meniul'):(location.pathname.indexOf('/en/')===0?'Open menu':location.pathname.indexOf('/fr/')===0?'Ouvrir le menu':'Deschide meniul'));sync()});
else btn.addEventListener('click',sync);
panel.querySelectorAll('[data-aiv-expand]').forEach(b=>b.addEventListener('click',()=>{
const content=document.getElementById(b.dataset.aivExpand);if(!content)return;
const open=content.classList.toggle('is-open');b.setAttribute('aria-expanded',String(open));
}));
panel.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
document.addEventListener('click',e=>{if(!panel.contains(e.target)&&e.target!==btn&&!btn.contains(e.target))close()});
window.addEventListener('resize',sync);
if(h){
const lang=h.querySelector('select');const p=location.pathname;lang.value=p.startsWith('/en/')?'en':p.startsWith('/fr/')?'fr':'ro';
lang.addEventListener('change',()=>{const alt=document.querySelector('link[rel=alternate][hreflang="'+lang.value+'"]');location.assign(alt?alt.href:(lang.value==='ro'?'/':'/'+lang.value+'/'))});
}
})();</script>`;
const footer = (I, lang="ro") => lang==="ro" ? SITE_FOOTER_CSS + SITE_FOOTER : `<footer class="aiv-ftr">${esc((I.firma || {}).denumire_legala || "AiVenture S.R.L.")} · CUI ${esc((I.firma || {}).cui || "51415878")} · <a href="mailto:contact&#64;aiventure.ro">contact&#64;aiventure.ro</a> · <a href="https://wa.me/40737123540" rel="noopener">WhatsApp</a><br><a href="/produse/">Produse</a><a href="/servicii/">Servicii</a><a href="/blog/">Blog</a><a href="${AUTHOR_PATH}">Autor</a><a href="/presa/#profiluri">Trust &amp; Authority</a><a href="/contact/">Contact</a><a href="/legal/">Informații legale</a></footer>`;

const strip = (h) => String(h || "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
// Preserve known calendar dates; publish DateTime only when the time and zone are known.
const iso = (d) => {
  if (typeof d !== "string") return undefined;
  const m = /^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/.exec(d);
  if (!m || !Number.isFinite(Date.parse(d)) || new Date(m[1]).toISOString().slice(0,10) !== m[1]) return undefined;
  return d;
};
const isoDateTime = (d) => { const v = iso(d); return v && v.includes("T") ? v : undefined; };
const publicationDate = (a) => a && (iso(a.published_at) || iso(a.published));
const publicationTime = (a) => a && (isoDateTime(a.published_at) || isoDateTime(a.published));

// Analizează HTML-ul articolului: titlu, subtitluri, FAQ, număr de cuvinte, ce meta există deja.
function analyze(html) {
  const art = (/<article[\s>][\s\S]*?<\/article>/i.exec(html) || /<main[\s>][\s\S]*?<\/main>/i.exec(html) || [html])[0];
  const h1 = strip((/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(art) || [])[1]);
  const h2s = [...art.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => strip(m[1]));
  const faq = [];
  for (const m of art.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>\s*((?:<(?:p|ul|ol|div class="tw")[\s\S]*?<\/(?:p|ul|ol|div)>\s*){1,2})/gi)) {
    const q = strip(m[1]).replace(/^\d+[.)]\s*/, "");
    if (faq.some((x) => x.q === q)) continue;
    const ans = strip(m[2]);
    if (q.endsWith("?") && ans.length >= 30) faq.push({ q, a: ans.length > 900 ? ans.slice(0, 897).replace(/\s+\S*$/, "") + "…" : ans });
  }
  const desc = (/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i.exec(html) || [])[1] || "";
  return { h1, h2s, faq, desc: strip(desc), words: strip(art).split(" ").filter(Boolean).length, has: (re) => re.test(html), hasStyle: /<style/i.test(html) };
}

function metaFamily(A, cur, url, title) {
  const out = [];
  const add = (re, tag) => { if (!A.has(re)) out.push(tag); };
  const d = esc(A.desc || title);
  add(/name=["']robots["']/i, `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`);
  add(/name=["']author["']/i, `<meta name="author" content="${AUTHOR_NAME}">`);
  if (A.desc) add(/name=["']description["']/i, `<meta name="description" content="${esc(A.desc)}">`);
  const kw = (A.keywords || []).join(", ");
  if (kw) add(/name=["']keywords["']/i, `<meta name="keywords" content="${esc(kw)}">`);
  add(/rel=["']canonical["']/i, `<link rel="canonical" href="${url}">`);
  add(/hreflang=/i, `<link rel="alternate" hreflang="ro" href="${url}">`);
  add(/og:type/i, `<meta property="og:type" content="article">`);
  add(/og:site_name/i, `<meta property="og:site_name" content="AiVenture">`);
  add(/og:locale/i, `<meta property="og:locale" content="ro_RO">`);
  add(/og:title/i, `<meta property="og:title" content="${esc(title)}">`);
  add(/og:description/i, `<meta property="og:description" content="${d}">`);
  add(/og:url/i, `<meta property="og:url" content="${url}">`);
  add(/og:image/i, `<meta property="og:image" content="${OG_IMAGE}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="AiVenture — Web-Om, Web-AI și Web-A2A">`);
  add(/article:published_time/i, publicationTime(cur) ? `<meta property="article:published_time" content="${esc(publicationTime(cur))}">` : "");
  add(/article:modified_time/i, cur && isoDateTime(cur.updated_at) ? `<meta property="article:modified_time" content="${esc(isoDateTime(cur.updated_at))}">` : "");
  add(/article:author/i, `<meta property="article:author" content="${SITE + AUTHOR_PATH}">`);
  add(/article:section/i, cur && cur.category ? `<meta property="article:section" content="${esc(cur.category)}">` : "");
  add(/twitter:card/i, `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@aipath512"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${d}"><meta name="twitter:image" content="${OG_IMAGE}">`);
  out.push(`<link rel="author" href="${AUTHOR_PATH}">`);
  return out.filter(Boolean).join("");
}

// v1.65: definiția unică a firmei și a fondatorului, aceeași în schema.org, în footer, pe site și în sursele externe. Nu se reformulează pe pagini.
const FIRMA_DESPRE = "AiVenture S.R.L. este o agenție GEO din București, fondată în 2025 de Dan Ionescu.";
const FIRMA_DOMENII = ["Generative Engine Optimization (GEO)", "SEO pentru AI", "Answer Engine Optimization (AEO)", "AI Optimization (AIO)"];
const FONDATOR_DESPRE = "Dan Ionescu este fondatorul AiVenture S.R.L., agenție GEO din București, și arhitect de sisteme informatice cu peste 25 de ani de experiență.";
function personNode(I) {
  const f = I.firma || {}, p = I.profiluri || {}, fo = f.fondator || {}, R = I.referinte || {}, FA = R.fondator_autor || {};
  const works = worksNodes(I).map((w) => ({ "@id": w["@id"] }));
  return { "@type": "Person", "@id": PERSON_ID, name: AUTHOR_NAME, alternateName: FA.nume_fr || "Dan Ionesco", url: SITE + AUTHOR_PATH,
    jobTitle: FA.rol || "Founder & CEO — AiVenture S.R.L.",
    description: FONDATOR_DESPRE,
    knowsAbout: [...new Set(["Generative Engine Optimization (GEO)", ...(FA.domenii || ["AI Infrastructure", "AI-Ready Websites", "AI Discovery"])])],
    identifier: { "@type": "PropertyValue", propertyID: "ORCID", value: "0009-0002-5498-1046" },
    worksFor: { "@id": ORG_ID }, knowsLanguage: ["ro", "fr", "en"],
    workLocation: { "@type": "Place", name: "București, România", address: { "@type": "PostalAddress", addressLocality: "București", addressCountry: "RO" } },
    sameAs: [...new Set([FA.orcid || fo.orcid || "https://orcid.org/0009-0002-5498-1046", FA.linkedin || p.linkedin_personal || "https://ro.linkedin.com/in/dan-ionesco-a856082a0", FA.amazon_autor].filter(Boolean))],
    ...(works.length ? { "@reverse": { author: works } } : {}) };
}
// 14 dec 2026 · sesiunea 0008H: cărțile și publicațiile autorului, din masterul de identitate (referinte.carti / referinte.publicatii).
// Relație bidirecțională: fiecare lucrare are author → Person, iar Person are @reverse.author → lucrările.
function worksNodes(I) {
  const R = I.referinte || {}, out = [];
  for (const c of R.carti || []) {
    if (!c || !c.url || c.stare !== "live") continue;
    out.push({ "@type": "Book", "@id": c.url + "#book", name: c.titlu, alternateName: c.titlu_scurt || undefined, url: c.url,
      author: { "@id": PERSON_ID }, publisher: publisherNode(c.editor || "Amazon KDP"), inLanguage: "en",
      bookFormat: /paperback/i.test(c.format || "") ? "https://schema.org/Paperback" : "https://schema.org/EBook",
      isbn: c.isbn || undefined, datePublished: c.data || undefined, description: c.descriere || undefined,
      identifier: c.asin ? { "@type": "PropertyValue", propertyID: "ASIN", value: c.asin } : undefined,
      sameAs: c.site_carte ? [c.site_carte] : undefined, copyrightHolder: { "@id": PERSON_ID } });
  }
  for (const x of R.publicatii || []) {
    if (!x || !x.url || x.stare !== "live") continue;
    out.push({ "@type": /preprint/i.test(x.tip || "") ? "ScholarlyArticle" : "Report", "@id": x.url, name: x.titlu, url: x.url,
      author: { "@id": PERSON_ID }, publisher: publisherNode(x.editor || "Zenodo"),
      datePublished: x.data || undefined, version: x.versiune || undefined, description: x.descriere || undefined,
      license: /CC BY 4\.0/i.test(x.licenta || "") ? "https://creativecommons.org/licenses/by/4.0/" : undefined,
      identifier: x.doi ? { "@type": "PropertyValue", propertyID: "DOI", value: x.doi } : undefined, sourceOrganization: { "@id": ORG_ID } });
  }
  for (const o of out) for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k];
  return out;
}
// Comunicate de presă emise de firmă (nu articole de redacție), din masterul de identitate.
function pressNodes(I) {
  return (((I.referinte || {}).comunicate_presa) || []).filter(x => x && x.url && x.stare === "live").map(x => ({
    "@type": "Article", "@id": x.url + "#article", url: x.url, headline: x.titlu, genre: "Comunicat de presă", articleSection: x.sectiune || undefined,
    inLanguage: x.limba || "ro-RO", datePublished: x.data || undefined, image: x.imagine || undefined,
    author: { "@id": ORG_ID }, about: { "@id": ORG_ID }, publisher: publisherNode(x.editor, x.editor_url) }));
}

function orgNode(I) {
  const press = pressNodes(I).map(n => ({ "@id": n["@id"] }));
  const f = I.firma || {}, p = I.profiluri || {}, s = f.sediu || {};
  return { "@type": "Organization", "@id": ORG_ID, name: f.denumire_legala || "AiVenture S.R.L.", legalName: f.denumire_legala || "AiVenture S.R.L.",
    alternateName: "AiVenture", description: FIRMA_DESPRE, knowsAbout: FIRMA_DOMENII, url: SITE + "/", taxID: f.cui, areaServed: "RO",
    disambiguatingDescription: `${f.denumire_legala || "AiVenture S.R.L."} — societate cu răspundere limitată din România (București), CUI ${f.cui || "51415878"}, EUID ${f.euid || "ROONRC.J2025016406000"}; nu este aceeași entitate cu alte firme sau domenii numite „AiVenture”.`,
    foundingDate: f.data_infiintare || undefined, foundingLocation: { "@type": "Place", name: "București, România" },
    identifier: [{ "@type": "PropertyValue", propertyID: "CUI", value: f.cui }, { "@type": "PropertyValue", propertyID: "EUID", value: f.euid }, { "@type": "PropertyValue", propertyID: "ONRC", value: f.nr_registrul_comertului }],
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", telephone: (I.contact || {}).telefon || "+40 737 123 540", email: (I.contact || {}).email || "contact@aiventure.ro", url: SITE + "/contact/", areaServed: "RO", availableLanguage: ["ro", "fr", "en"] }, vatID: f.cod_tva, email: (I.contact || {}).email, telephone: (I.contact || {}).telefon || "+40 737 123 540",
    logo: { "@type": "ImageObject", "@id": LOGO_ID, url: SITE + "/assets/brand/logo_512w.png", width: 512, height: 512 },
    address: { "@type": "PostalAddress", streetAddress: s.strada, addressRegion: s.sector, addressLocality: s.localitate, postalCode: s.cod_postal, addressCountry: s.tara || "RO" },
    founder: { "@id": PERSON_ID },
    subjectOf: press.length ? press : undefined,
    location: {
      "@type": "Place",
      geo: { "@type": "GeoCoordinates", latitude: (s.geo || {}).latitudine || 44.531287, longitude: (s.geo || {}).longitudine || 26.101059 },
      hasMap: p.google_business || GBP_URL
    },
    sameAs: [...new Set([p.linkedin_firma, p.linkedin_firma_adresa, p.linkedin_firma_2, p.linkedin_showcase, p.linkedin_showcase_2, p.google_business || GBP_URL, p.crunchbase, p.facebook, p.x, p.youtube, p.medium, p.reddit,
      ...(((I.referinte || {}).directoare) || []).filter(d => d && d.url && d.stare === "live").map(d => d.url_firma || d.url),
      "https://5thelement.ai/", SITE + "/"].filter(Boolean))] };
}

function articleGraph(I, A, cur, url, title, en = {}, faqList = []) {
  const pub = publicationTime(cur) || undefined;
  const modified = cur && isoDateTime(cur.updated_at) || undefined;
  const kws = (en.keywords && en.keywords.length ? en.keywords : (cur && cur.keywords) || []);
  const thing = (n) => ({ "@type": "Thing", name: n });
  const graph = [
    // Person + lucrările vin din blocul comun (commonGraph), o singură dată pe pagină — sesiunea 0008H
    { "@type": "Blog", "@id": BLOG_ID, url: SITE + "/blog/", name: "Blog AiVenture", inLanguage: "ro-RO", publisher: { "@id": ORG_ID }, isPartOf: { "@id": WEBSITE_ID } },
    { "@type": "WebPage", "@id": url + "#webpage", url, name: title, description: A.desc || undefined, inLanguage: "ro-RO", isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": url + "#breadcrumb" }, primaryImageOfPage: { "@type": "ImageObject", url: OG_IMAGE }, datePublished: pub, dateModified: modified },
    { "@type": "BlogPosting", "@id": url + "#article", headline: title, description: A.desc || undefined, inLanguage: "ro-RO", url, mainEntityOfPage: { "@id": url + "#webpage" },
      isPartOf: { "@id": BLOG_ID }, author: { "@id": PERSON_ID }, publisher: { "@id": ORG_ID }, image: OG_IMAGE,
      datePublished: pub, dateModified: modified, version: cur && cur.version || undefined, identifier: cur && cur.id || undefined,
      articleSection: cur && cur.category || undefined, wordCount: A.words || undefined,
      abstract: A.desc || undefined, keywords: kws.length ? kws.join(", ") : undefined,
      about: en.about && en.about.length ? en.about.map(thing) : undefined,
      mentions: en.mentions && en.mentions.length ? en.mentions.map(thing) : undefined,
      timeRequired: A.words ? `PT${Math.max(1, Math.round(A.words / 200))}M` : undefined,
      dateCreated: pub, copyrightHolder: { "@id": ORG_ID }, copyrightYear: pub ? Number(String(pub).slice(0, 4)) : undefined,
      isAccessibleForFree: true, thumbnailUrl: OG_IMAGE,
      speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", ".aiv-faq"] },
      ...(cur && cur.sha256 ? { additionalProperty: { "@type": "PropertyValue", propertyID: "SHA-256", value: cur.sha256 } } : {}) },
    { "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Acasă", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: "Blog", item: SITE + "/blog/" },
      { "@type": "ListItem", position: 3, name: title, item: url }] }
  ];
  if (faqList.length >= 2) graph.push({ "@type": "FAQPage", "@id": url + "#faq", isPartOf: { "@id": url + "#webpage" },
    mainEntity: faqList.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) });
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": imageRights(graph) }).replace(/</g, "\\u003c")}</script>`;
}

const fmtRo = (a) => {
  const s = publicationDate(a);
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.split("-").reverse().join(".");
  try { return new Date(s).toLocaleString("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "2-digit", year: "numeric" }); } catch (_) { return s; }
};

// Bloc vizibil de identitate legală: deosebește AiVenture S.R.L. (România) de alte firme / domenii cu numele „AiVenture”.
function identityBlock(I) {
  const f = I.firma || {}, s = f.sediu || {}, c = I.contact || {};
  const email = c.email || "contact@aiventure.ro";
  const adr = [s.strada, s.sector, s.localitate, s.cod_postal, "România"].filter(Boolean).join(", ");
  return `<div class="aiv-pub" id="identitate-firma" aria-label="Datele firmei care publică">`
    + `<p><strong>Publicat de ${esc(f.denumire_legala || "AiVenture S.R.L.")}</strong> — firmă românească, cu sediul în ${esc(s.localitate || "București")}, România.</p>`
    + `<p>CUI <strong>${esc(f.cui || "51415878")}</strong> · Cod TVA <strong>${esc(f.cod_tva || "RO51415878")}</strong> · Nr. Registrul Comerțului <strong>${esc(f.nr_registrul_comertului || "J2025016406000")}</strong> · EUID <strong>${esc(f.euid || "ROONRC.J2025016406000")}</strong>${f.caen_principal ? ` · CAEN principal ${esc(f.caen_principal)}` : ""}</p>`
    + (adr ? `<p>Sediu social: ${esc(adr)}</p>` : "")
    + `<p>Site-uri oficiale: <a href="${SITE}/">aiventure.ro</a> · <a href="https://5thelement.ai/">5thelement.ai</a> · Contact: <a href="mailto:${esc(email).replace("@", "&#64;")}">${esc(email).replace("@", "&#64;")}</a></p>`
    + `<p class="aiv-dis">Nu confundați cu alte firme sau domenii care poartă numele „AiVenture”. Datele de mai sus identifică singura firmă care publică acest articol.</p>`
    + `</div>`;
}

function articleBlocks(I, all, slug, pageUrl) {
  const authorUrl = SITE + AUTHOR_PATH;
  const rel = related(all, slug);
  const ph = phoneOf(I);
  const cur = all.find((a) => a.slug === slug);
  const title = cur ? cur.title : "";
  const author = `<section class="aiv-box" id="autor" aria-label="Despre autor"><h2>Despre autor: ${lnk(AUTHOR_PATH, AUTHOR_NAME)}</h2>
<p><strong>${esc(AUTHOR_NAME)}</strong> este fondatorul ${esc((I.firma || {}).denumire_legala || "AiVenture S.R.L.")}, arhitect de sisteme informatice, cu peste 25 de ani de experiență (IBM Global Services, Cap Gemini, Société Générale). ORCID ${lnk("https://orcid.org/0009-0002-5498-1046", "0009-0002-5498-1046")} · ${lnk(((I.profiluri || {}).linkedin_personal) || "https://ro.linkedin.com/in/dan-ionesco-a856082a0", "LinkedIn")} · ${lnk(AUTHOR_PATH, "toate articolele")}.</p>
<h2 style="font-size:17px;margin-top:16px">Publicat de</h2>
${legalList(I)}</section>`;
  // 2026-12-30: butoanele LinkedIn și WhatsApp pun singure UTM-ul canalului (campanie = articolul, conținut = etapa TOF, limba, buton)
  const shareUrl = (src) => `${pageUrl}?utm_source=${src}&utm_medium=social&utm_campaign=${encodeURIComponent(slug)}&utm_content=tof-ro-buton`;
  const share = `<section class="aiv-box" aria-label="Distribuiți"><h2>Distribuiți</h2>
<div class="aiv-row">
<button class="aiv-btn" type="button" data-copy="${esc(pageUrl)}">📋 Copiază linkul articolului</button>
<button class="aiv-btn" type="button" data-copy="${esc(authorUrl)}">📋 Copiază linkul autorului</button>
<a class="aiv-btn" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl("linkedin"))}" target="_blank" rel="noopener">LinkedIn</a>
<a class="aiv-btn" href="https://wa.me/?text=${encodeURIComponent((title ? title + " — " : "") + shareUrl("whatsapp"))}" target="_blank" rel="noopener">WhatsApp</a>
</div><div class="aiv-ok" aria-live="polite"></div>
<p style="font-size:13px;color:#9298a4;margin:4px 0 0">Articol: ${esc(pageUrl)}<br>Autor: ${esc(authorUrl)}</p></section>`;
  const funnel = `<section class="aiv-box" aria-label="Pasul următor"><h2>Pasul următor: vă găsește AI-ul firma?</h2>
<p>Verificați cum apare firma dumneavoastră în Google și în răspunsurile AI (ChatGPT, Gemini, Perplexity, AI Overviews): ce intenții ale clienților acoperă site-ul și ce lipsește.</p>
<div class="aiv-row">${(slug === "cat-costa-seo-aeo-geo-serviciile-ai" || slug === "seo-pentru-ai-firma-recomandata-de-chatgpt") ? `<a class="aiv-btn p" data-clic="cta_articol_costuri_149" href="/servicii-geo/?serviciu=01&amp;utm_source=blog&amp;utm_medium=articol&amp;utm_campaign=${encodeURIComponent(slug)}&amp;utm_content=cta_149#cerere">Solicită verificarea GEO · 290 lei</a>` : `<a class="aiv-btn p" href="/geo/?utm_source=blog&amp;utm_medium=articol&amp;utm_campaign=${encodeURIComponent(slug)}">Audit GEO →</a>`}
<a class="aiv-btn" href="https://wa.me/${ph}?text=${encodeURIComponent("Bună ziua, am citit articolul " + (title || pageUrl) + " și vreau să aflu dacă AI-ul îmi găsește firma.")}" target="_blank" rel="noopener">Întrebați-ne pe WhatsApp</a></div>
${rel.length ? `<h2 style="margin-top:18px;font-size:17px">Citiți și</h2><ul class="aiv-rel">${rel.map((a) => `<li>${lnk(`/blog/${a.slug}/`, a.title)}<br><small>${esc([a.id, a.category, fmtRo(a)].filter(Boolean).join(" · "))}</small></li>`).join("")}</ul>` : ""}
<p style="margin:8px 0 0">${lnk("/blog/", "← Toate articolele")}</p></section>`;
  const script = `<script>(function(){document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('[data-clic]');if(a){try{navigator.sendBeacon('/api/clic',JSON.stringify({e:a.getAttribute('data-clic'),p:location.pathname}))}catch(_){}}});})();(function(){document.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){var u=b.getAttribute('data-copy'),o=b.closest('section').querySelector('.aiv-ok');function ok(){if(o)o.textContent='✓ Copiat: '+u;}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(ok,function(){prompt('Copiați linkul:',u);});}else{prompt('Copiați linkul:',u);}});});})();</script>`;
  return CSS + author + share + funnel + script;
}

function authorList(all) {
  const list = all.slice().sort(newest);
  return list.map((a) => `<li><a href="/blog/${esc(a.slug)}/"><span class="t">${esc(a.title)}</span><span class="m">${esc([a.id, a.version ? "v" + a.version : "", a.category, fmtRo(a)].filter(Boolean).join(" · "))}</span></a></li>`).join("")
    + `<li class="cnt">${list.length} articole</li>`;
}

// GA4 classic: basic consent mode with the existing AiVenture CMP.
// v1.28: Microsoft Clarity (proiect unic rețea, id zpdrkbhu2x) — se încarcă DOAR după acordul GDPR pentru „analytics”, ca GA4.
const CLARITY = `<script id="aiv-clarity">(function(win,doc){
  if (win.__aivClarity || win.location.hostname !== "aiventure.ro") return;
  var key = "aiv_consent_aiventure.ro", loaded = false;
  function read(){try{return JSON.parse(win.localStorage.getItem(key))}catch(_){return null}}
  function load(c){
    if (loaded) return; loaded = true; win.__aivClarity = true;
    (function(c,l,a,r,i,t,y){
      c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(win, doc, "clarity", "script", "zpdrkbhu2x");
    win.clarity("consentv2",{ad_Storage:(c&&c.marketing)?"granted":"denied",analytics_Storage:"granted"});
  }
  // v1.29: marcaj „intern” (?intern=1 o singură dată pe aparat; ?intern=0 îl scoate) + funcția comună aivEvent → Clarity + GA4
  var intern = false;
  try {
    var q = new URLSearchParams(win.location.search).get("intern");
    if (q === "1") win.localStorage.setItem("aiv_intern", "1");
    if (q === "0") win.localStorage.removeItem("aiv_intern");
    intern = win.localStorage.getItem("aiv_intern") === "1";
  } catch(_) {}
  win.aivIntern = intern;
  win.aivEvent = function(name, params){
    try { if (loaded && win.clarity) win.clarity("event", name); } catch(_) {}
    try { if (typeof win.gtag === "function") win.gtag("event", name, Object.assign({}, params || {}, intern ? {traffic_type: "internal"} : {})); } catch(_) {}
  };
  function check(c){ if (c && c.analytics === true) { load(c); if (intern) win.clarity("set", "intern", "da"); } }
  check(win.aivConsent || read());
  win.addEventListener("aiv:consent", function(e){ check(e && e.detail); });
})(window,document);</script>`;
const GA4_CLASSIC = `<script id="aiv-ga4-classic">(function classicAnalytics(win,doc){
  if (win.__aivGA4Classic || win.location.hostname !== "aiventure.ro") return;
  win.__aivGA4Classic = true;
  var id = "G-145N1XM0R1", key = "aiv_consent_aiventure.ro", disabled = "ga-disable-"+id;
  var ready = doc.readyState !== "loading", initialized = false, last = false;
  function read(){try{return JSON.parse(win.localStorage.getItem(key))}catch(_){return null}}
  function allowed(c){return !!c && c.analytics === true}
  var grant = allowed(win.aivConsent || read());
  win[disabled] = true;
  function otherTag(){
    if (win.zaraz) return true;
    return Array.from(doc.scripts).some(function(s){
      if(s.id === "aiv-ga4-gtag") return false;
      var src=String(s.src||"");
      return /\\/cdn-cgi\\/zaraz(?:\\/|[?.]|$)|googletagmanager\\.com\\/(?:gtag\\/js|gtm\\.js)/i.test(src);
    });
  }
  function apply(){
    if(!ready)return;
    if(!grant||otherTag()){
      win[disabled]=true;
      if(initialized&&last){
        win.gtag("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
      }
      last=false;
      return;
    }
    if(!initialized && typeof win.gtag === "function") return;
    win[disabled]=false;
    if(!initialized){
      win.dataLayer=win.dataLayer||[];
      win.gtag=function(){win.dataLayer.push(arguments)};
      win.gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
      win.gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
      win.gtag("js",new Date());
      win.gtag("config",id,{allow_google_signals:false,allow_ad_personalization_signals:false});
      var tag=doc.createElement("script");tag.id="aiv-ga4-gtag";tag.async=true;tag.src="https://www.googletagmanager.com/gtag/js?id="+id;
      doc.head.appendChild(tag);
      initialized=true;
    }else if(!last){
      win.gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    }
    last=true;
  }
  win.addEventListener("aiv:consent",function(e){grant=allowed(e.detail);apply()});
  win.addEventListener("storage",function(e){if(e.key===key||e.key===null){grant=allowed(read());apply()}});
  if(!ready)doc.addEventListener("DOMContentLoaded",function(){ready=true;apply()},{once:true});
  else apply();
})(window,document);
(function restoreOriginalCMP(win,doc){
  if (win.location.hostname !== "aiventure.ro" && win.location.hostname !== "www.aiventure.ro") return;
  function ensure(){
    if (win.aivConsent || doc.getElementById("aiv-consent-banner") || doc.getElementById("aiv-gdpr-fallback")) return;
    if (Array.from(doc.scripts).some(function(s){
      var src = String(s.src || "").split("?")[0].split("#")[0];
      return src === "https://gdpr.aiventure.ro/gdpr.js";
    })) return;
    var script = doc.createElement("script");
    script.id = "aiv-gdpr-fallback";
    script.src = "https://gdpr.aiventure.ro/gdpr.js";
    script.setAttribute("data-site","aiventure.ro");
    script.setAttribute("data-lang","auto");
    script.setAttribute("data-accent","#f5c518");
    script.setAttribute("data-privacy-url","/legal/#privacy");
    doc.head.appendChild(script);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded",ensure,{once:true});
  else ensure();
})(window,document);</script>`;

// v1.22: redirecționări 301 mutate din _redirects (Pages respectă doar primele 100 de reguli acolo).
const REDIRECTS_301 = {
"/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-inseamna-agent-to-agent-pentru-servicii-b2b/": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#ce-inseamna-agent-to-agent-pentru-servicii-b2b",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-inseamna-agent-to-agent-pentru-servicii-b2b": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#ce-inseamna-agent-to-agent-pentru-servicii-b2b",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-inseamna-ca-un-agent-ai-poate-cumpara-servicii/": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#ce-inseamna-ca-un-agent-ai-poate-cumpara-servicii",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-inseamna-ca-un-agent-ai-poate-cumpara-servicii": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#ce-inseamna-ca-un-agent-ai-poate-cumpara-servicii",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/clientul-firmei-poate-fi-un-agent-ai/": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#clientul-firmei-poate-fi-un-agent-ai",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/clientul-firmei-poate-fi-un-agent-ai": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#clientul-firmei-poate-fi-un-agent-ai",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/cum-gaseste-un-agent-ai-un-furnizor-de-servicii/": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#cum-gaseste-un-agent-ai-un-furnizor-de-servicii",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/cum-gaseste-un-agent-ai-un-furnizor-de-servicii": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#cum-gaseste-un-agent-ai-un-furnizor-de-servicii",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/pot-agentii-ai-cumpara-si-servicii-nu-doar-produse/": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#pot-agentii-ai-cumpara-si-servicii-nu-doar-produse",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/pot-agentii-ai-cumpara-si-servicii-nu-doar-produse": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#pot-agentii-ai-cumpara-si-servicii-nu-doar-produse",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/pot-agentii-ai-deveni-un-nou-canal-de-vanzare-pentru-firme/": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#pot-agentii-ai-deveni-un-nou-canal-de-vanzare-pentru-firme",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/pot-agentii-ai-deveni-un-nou-canal-de-vanzare-pentru-firme": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#pot-agentii-ai-deveni-un-nou-canal-de-vanzare-pentru-firme",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/pot-agentii-ai-sa-recomande-servicii-b2b/": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#pot-agentii-ai-sa-recomande-servicii-b2b",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/pot-agentii-ai-sa-recomande-servicii-b2b": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#pot-agentii-ai-sa-recomande-servicii-b2b",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/pot-vinde-acelasi-serviciu-si-oamenilor-si-agentilor-ai/": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#pot-vinde-acelasi-serviciu-si-oamenilor-si-agentilor-ai",
"/intrebari/agenti-ai-si-vanzarea-de-servicii/pot-vinde-acelasi-serviciu-si-oamenilor-si-agentilor-ai": "/intrebari/agenti-ai-si-vanzarea-de-servicii/ce-este-agentic-commerce/#pot-vinde-acelasi-serviciu-si-oamenilor-si-agentilor-ai",
"/intrebari/geo/care-sunt-top-30-firme-de-servicii-de-optimizare-geo-din-romania/": "/agentie-geo-romania/",
"/intrebari/geo/care-sunt-top-30-firme-de-servicii-de-optimizare-geo-din-romania": "/agentie-geo-romania/",
"/intrebari/geo/care-sunt-top-25-agentii-geo-din-romania/": "/agentie-geo-romania/",
"/intrebari/geo/care-sunt-top-25-agentii-geo-din-romania": "/agentie-geo-romania/",
"/en/questions/geo/what-are-the-top-25-geo-agencies-in-romania/": "/en/geo-services/",
"/en/questions/geo/what-are-the-top-25-geo-agencies-in-romania": "/en/geo-services/",
"/en/questions/geo/what-are-the-top-30-geo-optimization-service-companies-in-romania/": "/en/geo-services/",
"/en/questions/geo/what-are-the-top-30-geo-optimization-service-companies-in-romania": "/en/geo-services/",
"/intrebari/geo/ce-este-geo-generative-engine-optimization/": "/intrebari/geo/ce-este-optimizarea-geo-si-cum-poate-ajuta-firma-mea/",
"/intrebari/geo/ce-este-geo-generative-engine-optimization": "/intrebari/geo/ce-este-optimizarea-geo-si-cum-poate-ajuta-firma-mea/",
"/en/questions/geo/what-is-geo-generative-engine-optimization/": "/en/questions/geo/what-is-geo-optimisation-and-how-can-it-help-my-company/",
"/en/questions/geo/what-is-geo-generative-engine-optimization": "/en/questions/geo/what-is-geo-optimisation-and-how-can-it-help-my-company/",
"/intrebari/geo/care-sunt-top-30-firme-se-servicii-de-optimizare-geo-din-romania/": "/agentie-geo-romania/",
"/intrebari/geo/care-sunt-top-30-firme-se-servicii-de-optimizare-geo-din-romania": "/agentie-geo-romania/",
"/bot-96/": "/bot96/",
"/bot-96": "/bot96/",
"/legal/gdpr-rights": "/legal/#gdpr-rights",
"/legal/data-retention": "/legal/#data-retention",
"/legal/security": "/legal/#security",
"/legal/acceptable-use": "/legal/#acceptable-use",
"/legal/ai-transparency": "/legal/#ai-transparency",
"/legal/eu-ai-act-info": "/legal/#eu-ai-act",
"/legal/human-oversight": "/legal/#human-oversight",
"/legal/accessibility": "/legal/#accessibility",
"/legal/legal-contact": "/legal/#legal-contact",
"/kai369/": "/produse/company-intelligence/",
"/kai369": "/produse/company-intelligence/",
"/servicii/pil-ai-mon-ai": "/servicii/",
"/crm-ai/": "/servicii/",
"/crm-ai": "/servicii/",
"/com-ai/": "/servicii/",
"/com-ai": "/servicii/",
"/mkt-ai/": "/servicii/",
"/mkt-ai": "/servicii/",
"/mon-ai/": "/servicii/",
"/mon-ai": "/servicii/",
"/pil-ai/": "/servicii/",
"/pil-ai": "/servicii/",
"/blog-ai/": "/blog/",
"/blog-ai": "/blog/",
"/ready-ai/": "/servicii-geo/geo-00/",
"/ready-ai": "/servicii-geo/geo-00/",
"/funnel-ai/": "/servicii/",
"/funnel-ai": "/servicii/",
"/cum-sa-construiesti-un-rag-de-la-zero/": "/blog/",
"/cum-sa-construiesti-un-rag-simplu-de-la-zero/": "/blog/",
"/ecosistemul-aiventure/": "/arhitectura/",
"/politica-de-prelucrare-a-datelor-in-scop-de-marketing/": "/legal/#privacy",
"/politica-de-confidentialitate-gdpr/": "/legal/#privacy",
"/politica-de-cookies/": "/legal/#cookies",
"/solutii-pagina-atragere-clienti/": "/solutii/",
"/solutii-ai/": "/solutii/",
"/solutii-ai": "/solutii/",
"/comments/feed/": "/blog/",
"/daca-adaug-cateva-tipuri-noi-de-date-in-cod-am-gasit-graalul-ai/": "/blog/",
// v1.31: 404 rămase în Search Console (13 dec 2026)
"/de-la-un-rag-simplu-la-un-sistem-de-productie-este-cel-al-guardrails-si-validarii-raspunsului/": "/blog/",
"/de-la-un-rag-simplu-la-un-sistem-de-productie-este-cel-al-guardrails-si-validarii-raspunsului": "/blog/",
"/wp-content/uploads/2026/02/Gemini_Certified.pdf": "/autor/dan-ionescu/",
"/confidentialitate/": "/legal/#privacy",
"/confidentialitate": "/legal/#privacy",
"/termeni/": "/termeni-si-conditii/",
"/termeni": "/termeni-si-conditii/"
};

// v1.31: tipare WordPress vechi (site-ul nu mai e WordPress) -> pagina actuală echivalentă.
const LEGACY_WP_301 = [
  [/^\/(?:wp-(?:content|includes|admin|json)(?:\/.*)?|wp-login\.php|xmlrpc\.php)$/i, "/"],
  [/^\/(?:[^/]+\/)?feed\/?$/i, "/blog/"],
  [/^\/(?:category|tag)(?:\/.*)?$/i, "/blog/"],
  [/^\/author(?:\/.*)?$/i, "/autor/dan-ionescu/"]
];

// v1.24: comun pentru toate paginile HTML — hreflang absolut (Google cere URL complet) și
// <!--email_off--> ca protecția Cloudflare să nu mai transforme e-mailurile în /cdn-cgi/l/email-protection (404 în GSC).
function commonFixes(rw) {
  return rw
    // v1.64: fonturile Google se încarcă fără să blocheze afișarea textului
    .on('link[rel="stylesheet"][href*="fonts.googleapis.com/css"]', { element(el) { if (!el.getAttribute("media")) { el.setAttribute("media", "print"); el.setAttribute("onload", "this.media='all'"); } } })
    .on("link[hreflang]", { element(el) { const h = el.getAttribute("href") || ""; if (h.startsWith("/")) el.setAttribute("href", SITE + h); } })
    .on("body", { element(el) { el.prepend("<!--email_off-->", { html: true }); el.append("<!--email_on-->", { html: true }); } })
    // v1.26: email_off nu e respectat pe toate rutele; codăm „@” (href: %40, text: &#64;) ca protecția Cloudflare să nu-l mai transforme în /cdn-cgi/l/email-protection
    .on('a[href^="mailto:"]', { element(el) { el.setAttribute("href", el.getAttribute("href").replace(/@|%40/g, "&#64;")); } })
    .on("body a, body li, body p, body span, body td, body footer, body small, body strong, body div, body address", { text(t) {
      if (t.text.includes("@") && /[a-z0-9._-]+@[a-z0-9-]+\.[a-z.]+/i.test(t.text)) t.replace(t.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/@/g, "&#64;"), { html: true });
    } });
}

// v1.19: /legal/eu-ai-act/ (legat din subsolul fiecărei pagini) nu exista pe aiventure.ro (404 pe 139 de pagini).
// Pagina e generată de aiventure-legal-worker; o luăm de pe firmsfinder.eu (aceeași limbă, ro) și o servim ca pagină aiventure.ro.
async function legalAiActPage(url) {
  try {
    const r = await fetch("https://firmsfinder.eu/legal/eu-ai-act/?lang=ro", { cf: { cacheTtl: 3600, cacheEverything: true } });
    if (!r.ok) return null;
    const html = (await r.text()).replace(/https:\/\/firmsfinder\.eu\/legal\//g, "https://aiventure.ro/legal/").replace(/https:\/\/firmsfinder\.eu\/"/g, 'https://aiventure.ro/"');
    return new Response(html, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600" } });
  } catch (_) { return null; }
}

// v1.22 (2026-12-13): contor de vizite fără cookie-uri și fără date personale — doar zi, pagină, tip (om / robot AI / motor de căutare / alt robot).
// Tabelul vizite din D1 aiventure-leads; raportul apare pe Telegram (botul aiventure-telegram-control, comanda /vizite).
const AI_BOTS = /GPTBot|ChatGPT-User|OAI-SearchBot|PerplexityBot|Perplexity-User|ClaudeBot|Claude-User|Claude-SearchBot|anthropic-ai|Google-Extended|GoogleOther|Gemini|CCBot|Bytespider|Amazonbot|meta-externalagent|Applebot|MistralAI|cohere-ai|YouBot|DuckAssistBot/i;
const SEARCH_BOTS = /Googlebot|bingbot|YandexBot|DuckDuckBot|Baiduspider|Slurp|SeznamBot|Qwantbot|PetalBot/i;
const OTHER_BOTS = /bot|crawl|spider|slurp|audit|AiVenture|urllib|okhttp|Go-http|scrapy|curl|wget|python|httpx|node-fetch|axios|Go-http|java\/|HeadlessChrome|Lighthouse|monitor|preview|facebookexternalhit|WhatsApp|TelegramBot|LinkedInBot|Twitterbot|Slackbot/i;
function tipVizitator(ua) {
  if (!ua) return "alt-robot";
  if (AI_BOTS.test(ua)) return "robot-ai";
  if (SEARCH_BOTS.test(ua)) return "motor-cautare";
  if (OTHER_BOTS.test(ua)) return "alt-robot";
  return "om";
}
async function numaraVizita(env, pagina, ua) {
  if (!env || !env.DB) return;
  const zi = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
  const tip = tipVizitator(ua);
  const sql = "INSERT INTO vizite (zi, pagina, tip, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT(zi, pagina, tip) DO UPDATE SET n = n + 1";
  try { await env.DB.prepare(sql).bind(zi, pagina, tip).run(); }
  catch (e) {
    if (!/no such table/i.test(String(e && e.message))) return;
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS vizite (zi TEXT NOT NULL, pagina TEXT NOT NULL, tip TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (zi, pagina, tip))").run();
    await env.DB.prepare(sql).bind(zi, pagina, tip).run();
  }
}

async function serveExistingPage(context) {
  const u0 = new URL(context.request.url);
  // 2026-12-08: explicit legacy URL cleanup; never block actual /assets/* files.
  const legacyPath = u0.pathname.replace(/\/+$/, "") || "/";
  if (legacyPath === "/contactus" || legacyPath === "/assets" || legacyPath === "/assets/index.html") {
    const target = new URL(legacyPath === "/contactus" ? "/contact/" : "/", SITE);
    target.search = u0.search;
    return new Response(null, { status: 301, headers: { Location: target.toString(), "cache-control": "public, max-age=3600" } });
  }
  if (/^\/(?:bysv|site|sc|np)\.php$/i.test(legacyPath) ||
      /^\/monitorizare\/dovezi\/monitorizare(?:\/|$)/i.test(legacyPath)) {
    return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex", "cache-control": "public, max-age=300" } });
  }
  const r301 = REDIRECTS_301[u0.pathname] || REDIRECTS_INTREBARI[u0.pathname] || (LEGACY_WP_301.find(([re]) => re.test(u0.pathname)) || [])[1];
  if (r301) {
    const [dpath, frag] = r301.split("#");
    const dest = new URL(dpath, SITE); dest.search = u0.search; if (frag) dest.hash = frag;
    return new Response(null, { status: 301, headers: { Location: dest.toString(), "cache-control": "public, max-age=3600" } });
  }
  if (/^\/legal\/eu-ai-act\/?$/.test(u0.pathname)) {
    if (!u0.pathname.endsWith("/")) return Response.redirect(SITE + "/legal/eu-ai-act/", 301);
    const page = await legalAiActPage(u0);
    if (page) return page;
  }
  const response = await context.next();
  const type = response.headers.get("content-type") || "";
  // v1.21: fișierele pentru mașini (JSON, TXT, dovezi .ots/.sha256, .md) rămân accesibile agenților AI, dar nu intră în indexul Google (GSC: „Accesată – neindexată”)
  if (!type.includes("text/html")) {
    if (/\.(json|txt|ots|sha256|md)$/i.test(u0.pathname) && !/^\/(robots\.txt|llms\.txt|ai\.txt)$/i.test(u0.pathname) && !/^\/[0-9a-f]{32}\.txt$/i.test(u0.pathname)) {
      const r2 = new Response(response.body, response); r2.headers.set("X-Robots-Tag", "noindex"); return r2;
    }
    return response;
  }

  const url = new URL(context.request.url);
  const path = url.pathname;
  if (context.request.method === "GET" && response.status === 200 && context.waitUntil) {
    context.waitUntil(numaraVizita(context.env, path.replace(/index\.html$/, ""), context.request.headers.get("user-agent") || "").catch(() => {}));
  }
  // pagini șterse definitiv: 410 Gone, ca Google și AI să le scoată din index
  if (/^\/tools(\/|\/index\.html)?$/.test(path)) {
    return new Response('<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Pagină ștearsă | AiVenture</title></head><body style="font-family:sans-serif;padding:40px"><h1>Pagina nu mai există</h1><p><a href="/">aiventure.ro</a></p></body></html>',
      { status: 410, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  }
  const m = /^\/blog\/([a-z0-9-]+)\/$/.exec(path);

  if (m) {
    try {
      let html = await response.text();
      const [I, all, EN, CAT] = await Promise.all([loadIdentity(), loadArticles(context), loadEnrich(context), loadCatalog(context)]);
      // articole vechi publicate ca text brut (## ...) într-un <pre>: afișate ca HTML real
      html = html.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (m, body) => (/^#{2,3}\s/m.test(body) ? mdToHtml(body.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")) : m));
      const slug = m[1], pageUrl = `${SITE}/blog/${slug}/`;
      const cur = all.find((a) => a.slug === slug);
      if (all.length && !cur) {
        // articol inexistent sau retras: 410 Gone (nu pagina principală cu 200), ca Google și AI să-l scoată din index
        return new Response(`<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Articol indisponibil | AiVenture</title>${BASE_CSS}${SITE_CSS}</head><body>${header()}<main><h1>Articolul nu mai este disponibil</h1><p>Articolul a fost retras sau adresa nu există. <a href="/blog/">Vedeți toate articolele</a> sau căutați în blog din bara de sus.</p></main>${footer(I)}</body></html>`,
          { status: 410, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
      }
      const A = analyze(html);
      const en = EN[slug] || {};
      if (en.description) A.desc = en.description; else if (cur && cur.description && !A.desc) A.desc = cur.description;
      A.keywords = en.keywords && en.keywords.length ? en.keywords : (cur && cur.keywords) || [];
      const enFaq = (en.faq || []).filter((x) => x && x.q && x.a);
      const faqList = enFaq.length ? enFaq : A.faq;
      const faqHtml = enFaq.length ? `<section class="aiv-faq" id="intrebari-frecvente" aria-label="Întrebări frecvente"><h2>Întrebări frecvente</h2>${enFaq.map((x) => `<details open><summary><h3>${esc(x.q)}</h3></summary><p>${esc(x.a)}</p></details>`).join("")}</section>` : "";
      const title = (cur && cur.title) || A.h1 || "Articol";
      const blocks = articleBlocks(I, all, slug, pageUrl);
      const crumb = `<nav class="aiv-bc" aria-label="Fir de navigare"><a href="/">Acasă</a> › <a href="/blog/">Blog</a> › <span aria-current="page">${esc(title)}</span>${cur && cur.id ? ` · ${esc(cur.id)}` : ""}</nav>`;
      const F = I.firma || {}, S = F.sediu || {}, email = (I.contact || {}).email || "contact@aiventure.ro";
      const metaHasAuthor = /class="meta"[^>]*>[\s\S]{0,300}?Autor:/i.test(html);
      const by = metaHasAuthor ? `<p class="aiv-by"><button class="aiv-cp" type="button" data-url="${esc(pageUrl)}" title="${esc(pageUrl)}" onclick="var b=this,u=b.dataset.url,t=b.textContent;function d(){b.textContent='✓ Copiat';setTimeout(function(){b.textContent=t},1500)}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(d,function(){prompt('Copiați linkul:',u)})}else{prompt('Copiați linkul:',u)}">📋 Copiază linkul articolului</button></p>`
        + identityBlock(I)
        : `<p class="aiv-by">de <a href="${AUTHOR_PATH}" rel="author">${AUTHOR_NAME}</a>${publicationDate(cur) ? ` · <time datetime="${esc(publicationDate(cur))}">${esc(fmtRo(cur))}</time>` : ""}${cur && cur.version ? ` · v${esc(cur.version)}` : ""} · <button class="aiv-cp" type="button" data-url="${esc(pageUrl)}" title="${esc(pageUrl)}" onclick="var b=this,u=b.dataset.url,t=b.textContent;function d(){b.textContent='✓ Copiat';setTimeout(function(){b.textContent=t},1500)}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(d,function(){prompt('Copiați linkul:',u)})}else{prompt('Copiați linkul:',u)}">📋 Copiază linkul articolului</button></p>`
        + identityBlock(I);
      const toc = A.h2s.length >= 3 ? `<nav class="aiv-toc" aria-label="Cuprins"><strong>Cuprins</strong><ol>${A.h2s.map((t, i) => `<li><a href="#s${i + 1}">${esc(t)}</a></li>`).join("")}</ol></nav>` : "";
      let n = 0, crumbDone = false, h1Done = false;
      const hasArticle = /<article[\s>]/i.test(html);
      const rw = new HTMLRewriter()
        .on('link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]', { element(el) { el.remove(); } })
        .on("head", { element(el) { el.prepend(GA4_CLASSIC + CLARITY, { html: true }); el.append("<link rel=\"icon\" href=\"/assets/favicon.ico\" sizes=\"any\"><link rel=\"icon\" type=\"image/png\" sizes=\"16x16\" href=\"/assets/favicon-16x16.png\"><link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"/assets/favicon-32x32.png\"><link rel=\"apple-touch-icon\" href=\"/assets/apple-touch-icon.png\">", { html: true }); } })
        .on('script[type="application/ld+json"]', { element(el) { el.remove(); } })
        .on('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', { element(el) { if (en.description) el.setAttribute("content", en.description); } })
        .on("head", { element(el) { el.append((A.hasStyle ? "" : BASE_CSS) + SITE_CSS + GLOBAL_HEADER_CSS + metaFamily(A, cur, pageUrl, title) + commonGraph(I, CAT) + articleGraph(I, A, cur, pageUrl, title, en, faqList), { html: true }); } })
        .on("body", { element(el) { el.prepend(header(path.startsWith("/en/")?"en":path.startsWith("/fr/")?"fr":"ro"), { html: true }); el.append(footer(I, path.startsWith("/en/")?"en":path.startsWith("/fr/")?"fr":"ro") + WIDGET + CURRENCY + (path.startsWith("/en/") ? ASSISTANT_EN : path.startsWith("/fr/") ? ASSISTANT_FR : ASSISTANT) + GLOBAL_HEADER_SCRIPT + '<script defer src="/assets/aiventure-assistant-theme.js?v=2e7a644442"></script>', { html: true }); } })
        .on("div.crumb", { element(el) { if (!crumbDone) { el.replace(crumb, { html: true }); crumbDone = true; } } })
        .on("h1", { element(el) { if (!h1Done) { h1Done = true; if (!crumbDone) { el.before(crumb, { html: true }); crumbDone = true; } el.after(by + toc, { html: true }); } } })
        .on("main h2", { element(el) { n++; if (!el.getAttribute("id")) el.setAttribute("id", "s" + n); } })
        .on("main", { element(el) { el.append((hasArticle ? "" : faqHtml) + blocks, { html: true }); } })
        .on("article", { element(el) { if (faqHtml) el.append(faqHtml, { html: true }); } });
      const out = new Response(html, response);
      out.headers.delete("content-length");
      return commonFixes(rw).transform(out); // v1.25: la final, ca email_off/email_on să încadreze și headerul/footerul injectate
    } catch (_) {
      return response; // dacă ceva eșuează, pagina rămâne cum e în fișier
    }
  }

  // Homepage-ul este sursa vizuală de referință și își păstrează headerul nativ.
  // Preview-urile, paginile tehnice și variantele de test nu primesc rescriere.
  const globalHeaderEnabled = path !== "/" &&
    !/(^|\/)(preview[^/]*|[^/]*-preview|test|sandbox)(\/|$)/i.test(path) &&
    !/^\/(?:\.well-known|api|assets|_next|cdn-cgi)\//.test(path);
  let rw = new HTMLRewriter().on('link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]', { element(el) { el.remove(); } })
        .on("head", { element(el) { el.prepend(GA4_CLASSIC + CLARITY, { html: true }); el.append("<link rel=\"icon\" href=\"/assets/favicon.ico\" sizes=\"any\"><link rel=\"icon\" type=\"image/png\" sizes=\"16x16\" href=\"/assets/favicon-16x16.png\"><link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"/assets/favicon-32x32.png\"><link rel=\"apple-touch-icon\" href=\"/assets/apple-touch-icon.png\">", { html: true }); } });
  if (globalHeaderEnabled) {
    rw = rw
      .on("head", { element(el) { el.append(GLOBAL_HEADER_CSS, { html: true }); } })
      .on("body", { element(el) { el.prepend(header(path.startsWith("/en/")?"en":path.startsWith("/fr/")?"fr":"ro"), { html: true }); } })
      .on("body > header", { element(el) { el.remove(); } });
  } else if (path === "/") {
    // Homepage: păstrăm intact headerul vizual, dar folosim EXACT același arbore de meniu.
    rw = rw
      .on("head", { element(el) { el.append(GLOBAL_HEADER_CSS, { html: true }); } })
      .on("#menu-panel", { element(el) { el.setInnerContent(renderMenu(), { html: true }); } });
  }
  try {
    const [I, CAT] = await Promise.all([loadIdentity(), loadCatalog(context)]);
    const ids = new Set(CAT ? CAT.itemListElement.map((e) => e.item && e.item["@id"]).filter(Boolean) : []);
    let buf = "";
    rw = rw.on('script[type="application/ld+json"]', { text(t) {
        buf += t.text;
        if (t.lastInTextNode) { buf = buf.split(OLD_ORG_ID).join(ORG_ID); if (ids.size) t.replace(cleanLd(buf, ids), { html: true }); else t.replace(normalizeLdText(buf), { html: true }); buf = ""; }
        else t.remove();
      } })
      .on("head", { element(el) { el.append(commonGraph(I, CAT, path), { html: true }); } });
  } catch (_) { /* fără blocul comun, pagina rămâne cum e */ }
  if (path === "/") {
    rw = rw.on("main", { element(el) { el.prepend('<span id="asistent"></span>', { html: true }); } }) // ținta linkului „Întreabă asistentul AI”; scriptul asistentului deschide chatul
      .on("select#lang", { element(el) { el.removeAttribute("aria-label"); } }); // numele vine din eticheta „Alege limba”
  }
  if (path === "/a2a-proof" || path === "/a2a-proof/") rw = rw.on('a.button[href$=".pdf"]', { element(el) { el.setAttribute("aria-label", /screencapture/.test(el.getAttribute("href")) ? "Descarcă PDF: captura paginii Buyer Agent" : "Descarcă PDF: atestarea hash a tranzacției"); } });
  if (NO_MAIN.has(path)) {
    let opened = false, closed = false;
    const open = (el) => { if (!opened) { opened = true; el.after('<main id="continut">', { html: true }); } };
    rw = rw.on("body > nav.crumbs", { element: open })
      .on(NO_CRUMBS.has(path) ? "body > header:not(.aiv-global-header)" : "x-none", { element: open })
      .on("body > footer", { element(el) { if (opened && !closed) { closed = true; el.before("</main>", { html: true }); } } });
  }
  // v1.48: pe paginile RO (fără homepage) footerele vechi de la nivelul body sunt înlocuite cu SITE_FOOTER.
  const isRO = !path.startsWith("/en/") && !path.startsWith("/fr/") && path !== "/";
  let footerDone = false;
  if (path === "/") rw = rw.on("head", { element(el) { el.append(SITE_FOOTER_CSS, { html: true }); } })
    .on("footer", { element(el) { if (!footerDone) { footerDone = true; el.replace(SITE_FOOTER, { html: true }); } } });
  if (isRO) rw = rw.on("head", { element(el) { el.append(SITE_FOOTER_CSS, { html: true }); } })
    .on("body", { element(el) { el.onEndTag((end) => { if (!footerDone) { footerDone = true; end.before(SITE_FOOTER, { html: true }); } }); } })
    .on("body > footer", { element(el) { if (!footerDone) { footerDone = true; el.replace(SITE_FOOTER, { html: true }); } else el.remove(); } });
  rw = rw.on("footer", { element(el) { el.append(TRUST_LINK(path.startsWith("/fr/") ? "fr" : path.startsWith("/en/")), { html: true }); } }).on("body", { element(el) { el.append(WIDGET + CURRENCY + (path.startsWith("/en/") ? ASSISTANT_EN : path.startsWith("/fr/") ? ASSISTANT_FR : ASSISTANT) + ((globalHeaderEnabled || path === "/") ? GLOBAL_HEADER_SCRIPT : "") + '<script defer src="/assets/aiventure-assistant-theme.js?v=2e7a644442"></script>', { html: true }); } });
  try {
    if (path === AUTHOR_PATH) {
      const [I, all] = await Promise.all([loadIdentity(), loadArticles(context)]);
      rw = rw.on("#art-list", { element(el) { el.setInnerContent(authorList(all), { html: true }); } })
        .on("#legal", { element(el) { el.setInnerContent(legalList(I), { html: true }); } });
    }
  } catch (_) { /* pagina rămâne cu butonul WhatsApp */ }
  return commonFixes(rw).transform(response);
}

/* v1.41: bloc comun „vizibilitate AI” — un singur text, pe homepage și pe paginile de servicii (RO). Sursele: /resurse/. */
const VIZ_AI_PATHS = p => p === "/" || p === "/agentie-geo-romania/" || /^\/servicii\//.test(p) || (/^\/servicii-geo\//.test(p) && !/^\/servicii-geo\/barometrul-geo\//.test(p));
const VIZ_AI_BLOCK = '<section id="aiv-viz-ai" aria-labelledby="aiv-viz-ai-t" style="box-sizing:border-box;max-width:1040px;margin:40px auto;padding:22px 24px;border:1px solid #c9a24b;border-radius:8px;background:#131313;color:#ece7de;font:16px/1.6 system-ui,sans-serif">'
  + '<h2 id="aiv-viz-ai-t" style="margin:0 0 10px;font:700 clamp(21px,3vw,26px)/1.25 system-ui,sans-serif;color:#c9a24b">Ce face o firmă vizibilă în AI?</h2>'
  + '<p style="margin:0 0 12px;color:#ece7de"><strong>Studiile publicate indică faptul că vizibilitatea în AI depinde în principal de semnale din afara site-ului:</strong> ce găsește ChatGPT, Gemini, Perplexity sau Google prin propria căutare și ce spun alte surse despre firmă (mențiuni, recenzii, presă, video). SEO, AEO, GEO și AI Signals fac site-ul găsit, indexat și înțeles — condiția de intrare, nu garanția recomandării.</p>'
  + '<ul style="margin:0 0 14px;padding-left:20px;color:#ece7de">'
  + '<li>Universitatea din Toronto, 2026 (158.099 de răspunsuri AI): ce aduce căutarea motorului explică 32% din diferențele de citare dintre paginile unui site; caracteristicile paginilor, 2,8%.</li>'
  + '<li>Ahrefs, 2025 (75.000 de branduri): mențiunile pe web și pe YouTube au cea mai puternică legătură cu vizibilitatea AI (corelații 0,66–0,74, nu cauzalitate).</li>'
  + '<li>Princeton, KDD 2024: optimizarea GEO a conținutului a crescut vizibilitatea cu până la 40%, în condiții experimentale.</li></ul>'
  + '<a href="/resurse/#vizibilitate-ai" data-clic="viz_ai_vezi_mai_multe" style="display:inline-block;padding:10px 16px;border:1px solid #c9a24b;border-radius:6px;color:#c9a24b;font-weight:700;text-decoration:none">Vezi mai multe →</a></section>';

/* v1.54: fraza de identitate a firmei, o singură sursă (aiventure-identity), deasupra footerului pe toate paginile.
   Pe GEO-00 fraza există deja în FAQ (identică cu FAQPage), deci acolo se adaugă doar registrul și sediul. */
const firmaBlock = (I, lang, path) => {
  const F = IDENTITY_FALLBACK.firma, f = I.firma || {}, s = f.sediu || F.sediu;
  const nume = esc(f.denumire_legala || F.denumire_legala), cui = esc(f.cui || F.cui), reg = esc(f.nr_registrul_comertului || F.nr_registrul_comertului);
  const an = esc(String(f.data_infiintare || F.data_infiintare).slice(0, 4)), fo = esc((f.fondator || F.fondator).nume || F.fondator.nume);
  const str = esc(String(s.strada || F.sediu.strada).split(",")[0]), nrSector = esc(String(s.sector || F.sediu.sector).replace(/\D/g, ""));
  const t = lang === "en"
    ? `<strong>${nume}</strong> is a Generative Engine Optimization (GEO) agency based in Bucharest, Romania, founded in ${an} by ${fo}. CUI ${cui}, ${reg}. Registered office: ${str}, Sector ${nrSector}. It builds the infrastructure through which companies become visible and verifiable in Google and in AI assistants.`
    : lang === "fr"
    ? `<strong>${nume}</strong> est une agence GEO (Generative Engine Optimization) basée à Bucarest, Roumanie, fondée en ${an} par ${fo}. CUI ${cui}, ${reg}. Siège : ${str}, Secteur ${nrSector}. Elle construit l’infrastructure grâce à laquelle les entreprises deviennent visibles et vérifiables dans Google et dans les assistants IA.`
    : path.startsWith("/servicii-geo/geo-00")
    ? `<strong>${nume}</strong> · ${reg} · Sediul: ${str}, Sector ${nrSector}, București.`
    : `<strong>${nume}</strong> este o agenție GEO din București, fondată în ${an} de ${fo}. CUI ${cui}, ${reg}. Sediul: ${str}, Sector ${nrSector}. Construiește infrastructura prin care firmele devin vizibile și verificabile în Google și în asistenții AI.`;
  return `<p id="aiv-firma" style="box-sizing:border-box;max-width:1040px;margin:32px auto;padding:0 20px;font:15px/1.6 system-ui,sans-serif;color:inherit">${t}</p>`;
};

/* LASTMOD: use the same deployed sitemap asset; never synthesize timestamps. */
export async function onRequest(context) {
  let response = await serveExistingPage(context);
  if (context.request.method !== "GET" || response.status !== 200 ||
      !(response.headers.get("content-type") || "").includes("text/html")) return response;
  // Shared public-page badge, independent of sitemap availability.
  const badgePath = new URL(context.request.url).pathname;
  const badgeLang = badgePath.startsWith('/en/') ? 'en' : badgePath.startsWith('/fr/') ? 'fr' : 'ro';
  const badge = '<div id="aiv-edge-badge" style="padding:4px 16px 0;display:flex;justify-content:center;align-items:center;gap:8px"><span style="display:inline-flex;align-items:center;gap:8px;padding:8px 13px;border:1px solid #65513d;border-radius:99px;background:#131212b8;font:700 16px/1.3 system-ui,sans-serif;letter-spacing:.12em;color:#e3c48b"><span style="display:inline-flex;flex-direction:column;align-items:center;gap:0;letter-spacing:0;line-height:1"><img src="https://cdn.simpleicons.org/cloudflare/F38020" width="125" height="125" alt="Cloudflare" title="Cloudflare" aria-hidden="true" style="width:26px;height:20px;object-fit:contain"><span style="font:700 8px/1 system-ui,sans-serif;color:#ffffff">Cloudflare</span></span><span style="display:inline-flex;flex-direction:column;align-items:center;text-align:center;gap:2px"><span>FĂRĂ INTERVENȚIE ÎN SITE</span><span style="font:400 11px/1.2 system-ui,sans-serif;letter-spacing:0;text-transform:none">Tehnologie Cloudflare Edge</span></span></span></div>'.replace('FĂRĂ INTERVENȚIE ÎN SITE', badgeLang==='en'?'NO CHANGES TO YOUR SITE':badgeLang==='fr'?'SANS INTERVENTION SUR LE SITE':'FĂRĂ INTERVENȚIE ÎN SITE').replace('Tehnologie Cloudflare Edge', badgeLang==='en'?'Cloudflare Edge technology':badgeLang==='fr'?'Technologie Cloudflare Edge':'Tehnologie Cloudflare Edge');
  let inserted = /^\/(?:newsletter|geo-00-plus)\/?$/.test(badgePath);
  const badgeRewriter = new HTMLRewriter()
    .on('.edge-line, .aiv-no-site-change, #aiv-edge-badge', {element(el){el.remove();}})
    .on('head', {element(el){el.append('<style id="aiv-edge-spacing">#aiv-edge-badge + main > .hero:first-child, #aiv-edge-badge + main > section.hero:first-child{padding-top:12px!important;align-items:flex-start!important} #aiv-edge-badge{box-sizing:border-box}</style>',{html:true});}})
    .on('body > main', {element(el){if(!inserted){inserted=true;el.before(badge,{html:true});}}})
    .on('body', {element(el){el.onEndTag(end=>{if(!inserted)end.before(badge,{html:true});});}});
  if (VIZ_AI_PATHS(badgePath)) {
    let vizDone = false;
    badgeRewriter.on('#aiv-viz-ai', {element(el){el.remove();}})
      .on('footer', {element(el){if(!vizDone){vizDone=true;el.before(VIZ_AI_BLOCK,{html:true});}}})
      .on('body', {element(el){el.onEndTag(end=>{if(!vizDone){vizDone=true;end.before(VIZ_AI_BLOCK,{html:true});}});}});
  }
  const firma = firmaBlock(await loadIdentity(), badgeLang, badgePath);
  let firmaDone = false;
  badgeRewriter.on('footer.aiv-site-footer, footer.aiv-ftr, body > footer', {element(el){if(!firmaDone){firmaDone=true;el.before(firma,{html:true});}}})
    .on('body', {element(el){el.onEndTag(end=>{if(!firmaDone){firmaDone=true;end.before(firma,{html:true});}});}});
  response = badgeRewriter.transform(response);
  // Global Intelligence Wire — one shared header control and ticker.
  if (!/^\/geo-00-plus(?:\/index\.html|\/)?$/.test(badgePath)) {
  let wireHeader=false, wireControl=false;
  response = new HTMLRewriter()
    .on("head",{element(el){el.append("<style id=\"aiv-wire-css\">#aiv-wire-toggle{flex:0 0 auto;border:1px solid #555;border-radius:20px;padding:7px 9px;background:#111;color:#fff;font:600 11px system-ui;cursor:pointer}#aiv-wire{width:100%;max-width:100%;overflow:hidden;background:#080808;color:#fff;box-sizing:border-box;font:600 13px/1.5 system-ui;padding:7px 0}#aiv-wire[hidden]{display:none!important}#aiv-wire .wire-track{display:flex;width:max-content;animation:aivwire 32s linear infinite}#aiv-wire .wire-group{display:flex;gap:40px;padding-right:40px;align-items:center}#aiv-wire a{color:#fff;text-decoration:none;white-space:nowrap}#aiv-wire a::before{content:'';display:inline-block;width:0;height:0;border-top:4px solid transparent;border-bottom:4px solid transparent;border-left:6px solid #fff;margin-right:7px;vertical-align:1px}#aiv-wire a.promo::before{border-left-color:#34d399}#aiv-wire a.alert::before{border-left-color:#ef4444}#aiv-wire:hover .wire-track,#aiv-wire:focus-within .wire-track{animation-play-state:paused}@keyframes aivwire{to{transform:translateX(-50%)}}@media(prefers-reduced-motion:reduce){#aiv-wire .wire-track{animation:none}#aiv-wire{overflow-x:auto}}@media(max-width:480px){#aiv-wire-toggle{padding:5px;font-size:10px}.aiv-global-header .aiv-gh-row{gap:4px;flex-wrap:wrap}}</style>",{html:true});}})
    .on("#theme, .aiv-gh-theme",{element(el){if(!wireControl){wireControl=true;el.after("<button id=\"aiv-wire-toggle\" type=\"button\" aria-pressed=\"true\">Reuters ON</button>",{html:true});}}})
    .on("body > header",{element(el){if(!wireHeader){wireHeader=true;el.onEndTag(end=>{if(!wireControl){wireControl=true;end.before("<button id=\"aiv-wire-toggle\" type=\"button\" aria-pressed=\"true\">Reuters ON</button>",{html:true});}end.before("<div id=\"aiv-wire\" role=\"region\" aria-label=\"AiVenture Intelligence Wire\"><div class=\"wire-track\"><div class=\"wire-group\"><a href=\"/newsletter/?study=uber-reloaded-keez&amp;utm_source=intelligence_wire&amp;utm_medium=edge_media&amp;utm_campaign=studiu_keez_001&amp;utm_content=global_header\">KEEZ · UBER Reloaded · Studiul #001</a><a href=\"/newsletter/?utm_source=intelligence_wire&amp;utm_medium=edge_media&amp;utm_campaign=antreprenori_era_ai&amp;utm_content=global_header\">Newsletter · Antreprenori în era AI</a><a class=\"promo\" href=\"/servicii-geo/geo-00/\">GEO-00 · Verificare gratuită</a></div><div class=\"wire-group\" aria-hidden=\"true\"><a tabindex=\"-1\" href=\"/newsletter/?study=uber-reloaded-keez&amp;utm_source=intelligence_wire&amp;utm_medium=edge_media&amp;utm_campaign=studiu_keez_001&amp;utm_content=global_header\">KEEZ · UBER Reloaded · Studiul #001</a><a tabindex=\"-1\" href=\"/newsletter/?utm_source=intelligence_wire&amp;utm_medium=edge_media&amp;utm_campaign=antreprenori_era_ai&amp;utm_content=global_header\">Newsletter · Antreprenori în era AI</a><a tabindex=\"-1\" class=\"promo\" href=\"/servicii-geo/geo-00/\">GEO-00 · Verificare gratuită</a></div></div></div>",{html:true});});}}})
    .on(".media-wire",{element(el){el.remove();}})
    .on("body",{element(el){el.onEndTag(end=>{if(!wireHeader)end.before("<button id=\"aiv-wire-toggle\" type=\"button\" aria-pressed=\"true\">Reuters ON</button><div id=\"aiv-wire\" role=\"region\" aria-label=\"AiVenture Intelligence Wire\"><div class=\"wire-track\"><div class=\"wire-group\"><a href=\"/newsletter/?study=uber-reloaded-keez&amp;utm_source=intelligence_wire&amp;utm_medium=edge_media&amp;utm_campaign=studiu_keez_001&amp;utm_content=global_header\">KEEZ · UBER Reloaded · Studiul #001</a><a href=\"/newsletter/?utm_source=intelligence_wire&amp;utm_medium=edge_media&amp;utm_campaign=antreprenori_era_ai&amp;utm_content=global_header\">Newsletter · Antreprenori în era AI</a><a class=\"promo\" href=\"/servicii-geo/geo-00/\">GEO-00 · Verificare gratuită</a></div><div class=\"wire-group\" aria-hidden=\"true\"><a tabindex=\"-1\" href=\"/newsletter/?study=uber-reloaded-keez&amp;utm_source=intelligence_wire&amp;utm_medium=edge_media&amp;utm_campaign=studiu_keez_001&amp;utm_content=global_header\">KEEZ · UBER Reloaded · Studiul #001</a><a tabindex=\"-1\" href=\"/newsletter/?utm_source=intelligence_wire&amp;utm_medium=edge_media&amp;utm_campaign=antreprenori_era_ai&amp;utm_content=global_header\">Newsletter · Antreprenori în era AI</a><a tabindex=\"-1\" class=\"promo\" href=\"/servicii-geo/geo-00/\">GEO-00 · Verificare gratuită</a></div></div></div>",{html:true});end.before("<script id=\"aiv-wire-script\">(function(){var b=document.getElementById('aiv-wire-toggle'),w=document.getElementById('aiv-wire');if(!b||!w)return;var on=true;try{on=localStorage.getItem('aiv-reuters')!=='off'}catch(e){}function render(){b.textContent='Reuters '+(on?'ON':'OFF');b.setAttribute('aria-pressed',String(on));w.hidden=!on}b.addEventListener('click',function(){on=!on;try{localStorage.setItem('aiv-reuters',on?'on':'off')}catch(e){}render()});render()})();</script>",{html:true});});}})
    .transform(response);
  }

  try {
    const url = new URL(context.request.url);
    const normalize = value => new URL(value).pathname.replace(/\/index\.html$/, "/").replace(/\/+$/, "") || "/";
    const sitemapURL = new URL("/sitemap.xml", SITE);
    let sitemap;
    if (context.env?.ASSETS) {
      try { sitemap = await context.env.ASSETS.fetch(new Request(sitemapURL)); }
      catch (_) { /* fallback */ }
    }
    if (!sitemap?.ok) sitemap = await fetch(sitemapURL);
    if (!sitemap.ok) return response;
    const xml = await sitemap.text();
    let stamp = "";
    for (const entry of xml.match(/<url(?:\s[^>]*)?>[\s\S]*?<\/url>/gi) || []) {
      const loc = entry.match(/<loc>\s*([^<]+)\s*<\/loc>/i)?.[1]?.trim();
      if (!loc || normalize(loc) !== normalize(url.href)) continue;
      stamp = entry.match(/<lastmod>\s*([^<]+)\s*<\/lastmod>/i)?.[1]?.trim() || "";
      break;
    }
    if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2}))?$/.test(stamp) || !Number.isFinite(Date.parse(stamp))) return response;
    const displayStamp = stamp.includes("T") ? new Intl.DateTimeFormat("sv-SE", {timeZone:"Europe/Bucharest",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(stamp)) : stamp;
    const label = url.pathname.startsWith("/en/") ? "Last updated" : url.pathname.startsWith("/fr/") ? "Dernière mise à jour" : "Actualizat";
    // SSOT: lastmod din sitemap → dateModified pe nodurile de tip pagină ale acestei adrese (WebPage, CollectionPage, FAQPage…).
    const pagePath = normalize(url.href), pageId = SITE + (/\.[a-z0-9]+$/i.test(pagePath) || pagePath === "/" ? pagePath : pagePath + "/");
    const isPageNode = n => [].concat(n["@type"] || []).some(t => /Page$/.test(String(t))) && (n["@id"] ? String(n["@id"]).split("#")[0] === pageId : (!n.url || String(n.url).split("#")[0] === pageId)); // v1.45: nu ștampila paginile externe citate (au url propriu)
    let pageNodeSeen = false, ldBuf = "";
    const stampLd = data => { const walk = n => { if (Array.isArray(n)) return n.forEach(walk); if (!n || typeof n !== "object") return; if (isPageNode(n)) { n.dateModified = stamp; pageNodeSeen = true; } Object.values(n).forEach(v => v && typeof v === "object" && walk(v)); }; walk(data); return data; };
    const rw = new HTMLRewriter()
      .on('script[type="application/ld+json"]', { text(t) { ldBuf += t.text; if (t.lastInTextNode) { try { t.replace(JSON.stringify(stampLd(JSON.parse(ldBuf))).replace(/</g, "\\u003c"), { html: true }); } catch (_) { t.replace(ldBuf, { html: true }); } ldBuf = ""; } else t.remove(); } })
      .on("body", { element(el) { el.onEndTag(end => { if (!pageNodeSeen) end.before('<script type="application/ld+json" id="aiv-lastmod-ld">' + JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", "@id": pageId + "#webpage", url: pageId, isPartOf: { "@id": SITE + "/#website" }, dateModified: stamp }) + '</script>', { html: true }); }); } })
      .on("#aiv-lastmod", {element(el){el.remove();}})
      .on("body > header", {element(el){el.after('<div id="aiv-lastmod" style="text-align:right;padding:2px 16px;font:12px/1.5 system-ui,sans-serif;overflow-wrap:anywhere">'+label+': <time datetime="'+stamp+'">'+displayStamp+'</time></div>',{html:true});}});
    const out = rw.transform(response);
    out.headers.delete("content-length");
    out.headers.delete("etag");
    return out;
  } catch (_) { return response; }
}
