# OBS-002 — Vizibilitatea AiVenture în căutarea serviciilor sale (repetarea săptămânală a OBS-001)

**Versiune:** v1.0
**Data și ora observației:** 2026-12-13, ~10:49 (Europe/Bucharest, UTC+02:00)
**Observator:** Claude (Anthropic), instrumentul WebSearch, rulare săptămânală programată, pentru Dan Ionescu, AiVenture S.R.L. (CUI 51415878)
**Observația anterioară:** OBS-001, https://aiventure.ro/dovezi/OBS-001/ (SHA-256 eb1aba06749fc6970798998eb04badc9a33210c17ae5bc0f76eb360ba2a89770)

## Întrebarea

Apare aiventure.ro (sau AiVenture S.R.L.) în aceleași două căutări ca în OBS-001 și ce s-a schimbat față de observația anterioară?

## Metoda

Aceleași două căutări web ca în OBS-001, rulate o singură dată, fără repetare:

1. Interogarea `servicii GEO optimizare AI firme România`
2. Interogarea `aiventure.ro`

Fișa targetare.ro apărută în rezultatele interogării 2 a fost deschisă o dată (~10:50) pentru a citi ce afișează despre site.

## Ce s-a observat

### Interogarea 1: servicii GEO în România

16 rezultate, în ordinea returnată:

1. designrush.com/agency/profile/fujix-optimization
2. ranktracker.com/ro/blog/top-geo-aeo-agencies/
3. financiarul.ro/companii/ai-investit-in-seo-ce-trebuie-analizat-pentru-ca-brandul-tau-sa-fie-mai-vizibil-si-in-raspunsurile-ai/
4. financiarul.ro/companii/ai-investit-in-seo-ce-trebuie-analizat-pentru-ca-brandul-tau-sa-fie-mai-vizibil-si-in-raspunsurile-ai/index.html.md
5. ranktracker.com/ro/blog/best-geo-agencies/
6. ranktracker.com/ro/blog/top-geo-agencies/
7. blog.applabx.com/top-10-geo-agencies-in-romania-in-2026
8. ranktracker.com/ro/blog/ai-seo-agency/
9. designrush.com/agency/profile/seo-ai
10. techbehemoths.com/companies/seo/bucharest
11. ranktracker.com/ro/blog/best-aiseo-agencies/
12. ranktracker.com/ro/blog/seo-vs-geo-get-recommended/
13. ranktracker.com/ro/blog/top-geo-5-agencies-for-saas-in-2025/
14. webfx.com/seo/services/sge-optimization
15. sortlist.com/agency/websem-ai-visibility-aeo-geo
16. clutch.co/go-to-review/servicii-seo-bucuresti/355972

aiventure.ro: nu a apărut. AiVenture S.R.L.: nu a apărut. Alte entități numite AiVenture/AIventure: niciuna. Registre (targetare.ro sau altele): niciunul.

### Interogarea 2: aiventure.ro

13 rezultate, în ordinea returnată:

1. targetare.ro/51415878/aiventure-srl
2. school-education.ec.europa.eu/sq/etwinning/projects/aiventure
3. aiventure.pages.dev/pages/about.html
4. semrush.com/website/aventurescu.ro/overview
5. it.semrush.com/website/aventurescu.ro/competitors
6. it.semrush.com/website/aventurescu.ro/overview
7. webrate.org/index.php/site/aventurescu.ro/
8. builtwith.com/aivrea.ro
9. ted.europa.eu/el/notice/165353-2024/pdf
10. ro.linkedin.com/in/ruxandraion
11. ro.linkedin.com/in/intellidream
12. ro.linkedin.com/in/virgil-senopol
13. ro.linkedin.com/in/alex-goja-726428365

- aiventure.ro: nu a apărut.
- AiVenture S.R.L.: da, poziția 1, doar prin fișa de registru targetare.ro (nu prin site-ul propriu).
- Alte entități numite AiVenture/AIventure: proiectul eTwinning „AIventure” (poziția 2) și aplicația aiventure.pages.dev (poziția 3).
- Rezultatele 4–8 privesc alte domenii cu nume asemănătoare (aventurescu.ro, aivrea.ro). Pentru rezultatele 9–13 nu s-a stabilit dacă au legătură cu AiVenture; căutarea a returnat doar titlul și adresa.
- Fișa targetare.ro (deschisă ~10:50): „AIVENTURE SRL”, CUI 51415878, Municipiul București, Sector 1; câmpul „Website” afișează „-”; secțiunea „Pagini web relevante” afișează „Nu au fost găsite pagini web care ar putea avea legătură cu această companie.”

## Comparație cu observația anterioară

Aceleași ca în OBS-001:

- Interogarea 1: aiventure.ro și AiVenture S.R.L. lipsesc. Rezultatele vin tot din clasamente terțe (ranktracker.com, blog.applabx.com), directoare (designrush.com, sortlist.com, clutch.co, techbehemoths.com) și presă (financiarul.ro).
- Interogarea 2: aiventure.ro lipsește; apar aceleași două entități omonime (eTwinning „AIventure”, aiventure.pages.dev); targetare.ro afișează în continuare că nu a găsit pagini web pentru firmă.

Diferențe:

- Interogarea 1: apare un domeniu care nu figura în OBS-001: webfx.com. Articolul financiarul.ro returnat acum are titlul returnat „ai investit in seo ce trebuie analizat pentru ca brandul tau sa fie mai vizibil si in raspunsurile ai”; OBS-001 notase un articol despre GEOflux.ai, fără adresă, deci nu se poate stabili dacă este același articol.
- Interogarea 2: apar rezultate care nu figurau în OBS-001: semrush.com și webrate.org (aventurescu.ro), builtwith.com (aivrea.ro), ted.europa.eu și patru profiluri LinkedIn. OBS-001 nu a înregistrat lista completă, deci nu se poate stabili dacă acestea lipseau atunci sau doar nu au fost notate.
- Poziția fișei targetare.ro (1) nu poate fi comparată: OBS-001 nu a notat ordinea rezultatelor.

Nu se afirmă nicio cauză a acestor diferențe.

## Diagnostic

Cele trei constatări din OBS-001 rămân valabile la data acestei observații:

1. Lipsa confirmării externe: clasamentele, directoarele și presa returnate nu menționează AiVenture.
2. Ambiguitatea entității: numele este folosit și de alte entități, care apar în rezultate, în timp ce aiventure.ro nu apare.
3. Legătura registru → site lipsește: targetare.ro nu asociază firma cu site-ul ei.

## Ce lipsește

- Teste în ChatGPT, Gemini, Perplexity și Claude ca asistent conversațional (aici s-a folosit doar căutarea web).
- Ordinea și lista completă a rezultatelor din OBS-001, necesare pentru o comparație poziție cu poziție.
- Conținutul paginilor din rezultate (în afară de fișa targetare.ro), deci și relevanța rezultatelor 9–13 din interogarea 2.
- O repetare din altă locație sau cu alt motor de căutare.

## Limite

- O singură rulare, un singur motor de căutare; rezultatele variază în funcție de moment și locație.
- Documentul descrie ce a returnat căutarea la momentul indicat. Nu este o măsurătoare a vizibilității în toate sistemele AI.
- Amprenta SHA-256 și marcajul OpenTimestamps dovedesc că acest document nu a fost modificat și că exista la momentul ancorării. Nu dovedesc că observația este completă sau adevărată: INTEGRITATE ≠ ADEVĂR.
