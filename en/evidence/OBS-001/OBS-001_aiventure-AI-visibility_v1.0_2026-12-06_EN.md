# OBS-001 — AiVenture's visibility in searches for its own services

**Version:** v1.0 (English translation; the canonical text is the Romanian original)
**Date and time of observation:** 2026-12-06, ~15:06 (Europe/Bucharest, UTC+02:00)
**Observer:** Claude (Anthropic), WebSearch tool, at the request of Dan Ionescu, AiVenture S.R.L. (CUI 51415878)
**Used in:** TRUSTED BY MACHINES, Ch. 5 (independent corroboration) and Appendix D
**Romanian original:** https://aiventure.ro/dovezi/OBS-001/ (SHA-256 eb1aba06749fc6970798998eb04badc9a33210c17ae5bc0f76eb360ba2a89770)

## The question

Why is aiventure.ro technically well built for AI, yet invisible in searches for its own services?

## Method

Two web searches, run once, not repeated:

1. Query `servicii GEO optimizare AI firme România`
2. Query `aiventure.ro`

## What was observed

### Query 1: GEO services in Romania

Results came from third-party sources, not from agency websites:

- rankings and lists published by third parties: ranktracker.com/ro/blog/top-geo-aeo-agencies/, ranktracker.com/ro/blog/best-geo-agencies/, blog.applabx.com/top-10-geo-agencies-in-romania-in-2026
- agency directories: designrush.com, sortlist.com, clutch.co, techbehemoths.com
- press: financiarul.ro (article about GEOflux.ai)

AiVenture S.R.L. and aiventure.ro did not appear in any result.

### Query 2: aiventure.ro

- aiventure.ro did not appear among the results.
- Other entities with the same name appeared: an eTwinning project "AIventure" (school-education.ec.europa.eu) and a travel app (aiventure.pages.dev).
- The company record at targetare.ro/51415878/aiventure-srl showed correct identification data and the note "No web pages found".

## Diagnosis

1. No external corroboration: the sources the answer is built from (rankings, directories, press) do not mention AiVenture.
2. Entity ambiguity: the name "AiVenture" is also used by other entities.
3. Missing registry → website link: the public registry does not associate the company with its website.

This matches the P2 → P3 gap in *Can AI Find Your Business?*: the gap lies in external authority and indexing, not in the website, and it cannot be fixed at the edge.

## What is missing

- Tests in ChatGPT, Gemini, Perplexity and Claude as a conversational assistant (only web search was used here).
- An independent repetition of the same queries, at another date or from another location.

## Limits

- One run, one search engine; results vary with time and location.
- The document describes what the search returned at the stated time. It is not a measurement of visibility across all AI systems.
- The SHA-256 hash and the OpenTimestamps proof show that this document has not been modified and that it existed at the time of anchoring. They do not prove that the observation is complete or true: INTEGRITY ≠ TRUTH.
