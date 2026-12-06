# OBS-001 — La visibilité d'AiVenture dans les recherches de ses propres services

**Version :** v1.0 (traduction française ; le texte de référence est l'original roumain)
**Date et heure de l'observation :** 2026-12-06, ~15:06 (Europe/Bucharest, UTC+02:00)
**Observateur :** Claude (Anthropic), outil WebSearch, à la demande de Dan Ionesco, AiVenture S.R.L. (CUI 51415878)
**Utilisé dans :** TRUSTED BY MACHINES, chap. 5 (corroboration indépendante) et annexe D
**Original roumain :** https://aiventure.ro/dovezi/OBS-001/ (SHA-256 eb1aba06749fc6970798998eb04badc9a33210c17ae5bc0f76eb360ba2a89770)

## La question

Pourquoi aiventure.ro, techniquement bien construit pour l'IA, reste-t-il invisible dans les recherches de ses propres services ?

## Méthode

Deux recherches web, exécutées une seule fois, sans répétition :

1. Requête `servicii GEO optimizare AI firme România`
2. Requête `aiventure.ro`

## Ce qui a été observé

### Requête 1 : services GEO en Roumanie

Les résultats provenaient de sources tierces, et non des sites des agences :

- classements et listes publiés par des tiers : ranktracker.com/ro/blog/top-geo-aeo-agencies/, ranktracker.com/ro/blog/best-geo-agencies/, blog.applabx.com/top-10-geo-agencies-in-romania-in-2026
- annuaires d'agences : designrush.com, sortlist.com, clutch.co, techbehemoths.com
- presse : financiarul.ro (article sur GEOflux.ai)

AiVenture S.R.L. et aiventure.ro n'apparaissaient dans aucun résultat.

### Requête 2 : aiventure.ro

- aiventure.ro n'apparaissait pas parmi les résultats.
- D'autres entités portant le même nom apparaissaient : un projet eTwinning « AIventure » (school-education.ec.europa.eu) et une application de voyage (aiventure.pages.dev).
- La fiche de l'entreprise sur targetare.ro/51415878/aiventure-srl affichait des données d'identification correctes et la mention « Aucune page web trouvée ».

## Diagnostic

1. Absence de corroboration externe : les sources à partir desquelles la réponse se forme (classements, annuaires, presse) ne mentionnent pas AiVenture.
2. Ambiguïté de l'entité : le nom « AiVenture » est aussi utilisé par d'autres entités.
3. Lien registre → site absent : le registre public n'associe pas l'entreprise à son site.

Cela correspond à l'écart P2 → P3 décrit dans *Can AI Find Your Business?* : l'écart relève de l'autorité et de l'indexation externes, non du site, et ne se corrige pas en périphérie (edge).

## Ce qui manque

- Des tests dans ChatGPT, Gemini, Perplexity et Claude en tant qu'assistant conversationnel (seule la recherche web a été utilisée ici).
- Une répétition indépendante des mêmes requêtes, à une autre date ou depuis un autre lieu.

## Limites

- Une seule exécution, un seul moteur de recherche ; les résultats varient selon le moment et le lieu.
- Le document décrit ce que la recherche a renvoyé au moment indiqué. Ce n'est pas une mesure de la visibilité dans l'ensemble des systèmes d'IA.
- L'empreinte SHA-256 et l'horodatage OpenTimestamps prouvent que ce document n'a pas été modifié et qu'il existait au moment de l'ancrage. Ils ne prouvent pas que l'observation soit complète ou vraie : INTÉGRITÉ ≠ VÉRITÉ.
