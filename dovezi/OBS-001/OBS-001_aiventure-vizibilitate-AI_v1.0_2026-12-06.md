# OBS-001 — Vizibilitatea AiVenture în căutarea serviciilor sale

**Versiune:** v1.0
**Data și ora observației:** 2026-12-06, ~15:06 (Europe/Bucharest, UTC+02:00)
**Observator:** Claude (Anthropic), instrumentul WebSearch, la cererea lui Dan Ionescu, AiVenture S.R.L. (CUI 51415878)
**Folosit în:** TRUSTED BY MACHINES, Cap. 5 (confirmarea independentă) și Anexa D

## Întrebarea

De ce este aiventure.ro un site bine construit tehnic pentru AI, dar invizibil în căutările pentru serviciile sale?

## Metoda

Două căutări web, rulate o singură dată, fără repetare:

1. Interogarea `servicii GEO optimizare AI firme România`
2. Interogarea `aiventure.ro`

## Ce s-a observat

### Interogarea 1: servicii GEO în România

Rezultatele au venit din surse terțe, nu din site-urile agențiilor:

- clasamente și liste publicate de terți: ranktracker.com/ro/blog/top-geo-aeo-agencies/, ranktracker.com/ro/blog/best-geo-agencies/, blog.applabx.com/top-10-geo-agencies-in-romania-in-2026
- directoare de agenții: designrush.com, sortlist.com, clutch.co, techbehemoths.com
- presă: financiarul.ro (articol despre GEOflux.ai)

AiVenture S.R.L. și aiventure.ro nu au apărut în niciun rezultat.

### Interogarea 2: aiventure.ro

- aiventure.ro nu a apărut printre rezultate.
- Au apărut alte entități cu același nume: un proiect eTwinning „AIventure” (school-education.ec.europa.eu) și o aplicație de călătorii (aiventure.pages.dev).
- Fișa firmei pe targetare.ro/51415878/aiventure-srl afișa date de identificare corecte și mențiunea „Nu au fost găsite pagini web”.

## Diagnostic

1. Lipsa confirmării externe: sursele din care se formează răspunsul (clasamente, directoare, presă) nu menționează AiVenture.
2. Ambiguitatea entității: numele „AiVenture” este folosit și de alte entități.
3. Legătura registru → site lipsește: registrul public nu asociază firma cu site-ul ei.

Corespunde golului P2 → P3 din *Can AI Find Your Business?*: golul ține de autoritatea și indexarea externă, nu de site, și nu se repară la edge.

## Ce lipsește

- Teste în ChatGPT, Gemini, Perplexity și Claude ca asistent conversațional (aici s-a folosit doar căutarea web).
- O repetare independentă a acelorași interogări, la altă dată sau din altă locație.

## Limite

- O singură rulare, un singur motor de căutare; rezultatele variază în funcție de moment și locație.
- Documentul descrie ce a returnat căutarea la momentul indicat. Nu este o măsurătoare a vizibilității în toate sistemele AI.
- Amprenta SHA-256 și marcajul OpenTimestamps dovedesc că acest document nu a fost modificat și că exista la momentul ancorării. Nu dovedesc că observația este completă sau adevărată: INTEGRITATE ≠ ADEVĂR.
