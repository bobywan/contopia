# Sprint 6b – Finition web (design)

Validé avec l'utilisateur le 18/10/2026.

## Périmètre

Page Vie privée, passe accessibilité, relecture des notices fournisseurs, déploiement PWA sur
Vercel (config + CI). Pas de TestFlight, Play ni EAS.

## Vie privée

Même texte dans l'app (`/settings/privacy`) et dans `dist/privacy.html` (écrit par
`scripts/build-web.mjs` à partir de `src/i18n/fr.ts`).

Paragraphes : données locales, `StoryContext` envoyé au modèle, clé sur l'appareil, pas
d'analytics, service worker, export / suppression.

## Accessibilité

Sans nouvelle dépendance : contraste, cibles 44 pt, rôles et labels, focus visible sur le Web,
`lang=fr`. Le bouton d'appui long reste un geste de 3 s si « réduire les animations » est actif
(la jauge peut être remplacée par un compte).

## Fournisseurs

Relire Gemini, Groq et OpenRouter (usage perso d'une clé gratuite). Ne changer les notices
de Réglages que si elles sont inexactes.

## Vercel

- `vercel.json` : réécriture SPA vers `index.html`, sans intercepter `sw.js`, `_expo`, `assets`,
  `manifest.json`, `privacy.html`.
- Job GitHub sur `main` après un build vert : `npm run build` puis déploiement de `dist/`.
  Skip si `VERCEL_TOKEN`, `VERCEL_ORG_ID` ou `VERCEL_PROJECT_ID` manquent.

## Hors périmètre

Stores, EAS, comptes Apple/Google.
