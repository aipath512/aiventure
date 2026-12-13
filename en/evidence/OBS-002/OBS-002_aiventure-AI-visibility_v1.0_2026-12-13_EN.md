# OBS-002 — AiVenture's visibility in searches for its own services (weekly repeat of OBS-001)

**Version:** v1.0 (English translation; the canonical text is the Romanian original)
**Date and time of observation:** 2026-12-13, ~10:49 (Europe/Bucharest, UTC+02:00)
**Observer:** Claude (Anthropic), WebSearch tool, scheduled weekly run, for Dan Ionescu, AiVenture S.R.L. (CUI 51415878)
**Previous observation:** OBS-001, https://aiventure.ro/dovezi/OBS-001/ (SHA-256 eb1aba06749fc6970798998eb04badc9a33210c17ae5bc0f76eb360ba2a89770)
**Romanian original:** https://aiventure.ro/dovezi/OBS-002/ (SHA-256 3df587834df2145031a3d17a4df6eb1d9b3b9c6790cd3b864ed6ee886ba577e9)

## The question

Does aiventure.ro (or AiVenture S.R.L.) appear in the same two searches as in OBS-001, and what has changed since the previous observation?

## Method

The same two web searches as in OBS-001, run once, not repeated:

1. Query `servicii GEO optimizare AI firme România`
2. Query `aiventure.ro`

The targetare.ro record returned by query 2 was opened once (~10:50) to read what it shows about a website.

## What was observed

### Query 1: GEO services in Romania

16 results, in the order returned:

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

aiventure.ro: did not appear. AiVenture S.R.L.: did not appear. Other entities named AiVenture/AIventure: none. Registries (targetare.ro or others): none.

### Query 2: aiventure.ro

13 results, in the order returned:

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

- aiventure.ro: did not appear.
- AiVenture S.R.L.: yes, position 1, only through the targetare.ro registry record (not through its own website).
- Other entities named AiVenture/AIventure: the eTwinning project "AIventure" (position 2) and the app aiventure.pages.dev (position 3).
- Results 4–8 concern other domains with similar names (aventurescu.ro, aivrea.ro). For results 9–13 it was not determined whether they relate to AiVenture; the search returned only the title and address.
- targetare.ro record (opened ~10:50): "AIVENTURE SRL", CUI 51415878, Municipiul București, Sector 1; the "Website" field shows "-"; the "Pagini web relevante" section shows "Nu au fost găsite pagini web care ar putea avea legătură cu această companie." ("No web pages were found that could be related to this company.")

## Comparison with the previous observation

Same as in OBS-001:

- Query 1: aiventure.ro and AiVenture S.R.L. are absent. Results still come from third-party rankings (ranktracker.com, blog.applabx.com), directories (designrush.com, sortlist.com, clutch.co, techbehemoths.com) and press (financiarul.ro).
- Query 2: aiventure.ro is absent; the same two namesake entities appear (eTwinning "AIventure", aiventure.pages.dev); targetare.ro still shows that it found no web pages for the company.

Differences:

- Query 1: a domain not listed in OBS-001 appears: webfx.com. The financiarul.ro article returned now has the title "ai investit in seo ce trebuie analizat pentru ca brandul tau sa fie mai vizibil si in raspunsurile ai"; OBS-001 noted an article about GEOflux.ai, without its address, so it cannot be determined whether it is the same article.
- Query 2: results not listed in OBS-001 appear: semrush.com and webrate.org (aventurescu.ro), builtwith.com (aivrea.ro), ted.europa.eu and four LinkedIn profiles. OBS-001 did not record the full list, so it cannot be determined whether these were absent then or merely not noted.
- The position of the targetare.ro record (1) cannot be compared: OBS-001 did not record the order of results.

No cause is claimed for these differences.

## Diagnosis

The three findings of OBS-001 still hold at the date of this observation:

1. No external corroboration: the rankings, directories and press returned do not mention AiVenture.
2. Entity ambiguity: the name is also used by other entities, which appear in the results while aiventure.ro does not.
3. Missing registry → website link: targetare.ro does not associate the company with its website.

## What is missing

- Tests in ChatGPT, Gemini, Perplexity and Claude as a conversational assistant (only web search was used here).
- The order and full list of results from OBS-001, needed for a position-by-position comparison.
- The content of the result pages (other than the targetare.ro record), and therefore the relevance of results 9–13 of query 2.
- A repetition from another location or with another search engine.

## Limits

- One run, one search engine; results vary with time and location.
- The document describes what the search returned at the stated time. It is not a measurement of visibility across all AI systems.
- The SHA-256 hash and the OpenTimestamps proof show that this document has not been modified and that it existed at the time of anchoring. They do not prove that the observation is complete or true: INTEGRITY ≠ TRUTH.
