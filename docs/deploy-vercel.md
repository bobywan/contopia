# Déploiement Vercel

L'intégration GitHub de Vercel déploie déjà chaque push : `main` en production
(<https://contopia.vercel.app>), les autres branches en préversion. Elle n'attend pas la CI.

Le job « Deploy PWA » de la CI ne sert que sans cette intégration. Tant que ses secrets manquent, il
réussit sans rien déployer. Pour l'utiliser :

1. Crée un projet Vercel lié à ce dépôt (framework : Other, output : `dist`, build : `npm run build`).
2. Dans GitHub → Settings → Secrets and variables → Actions, ajoute :
   - `VERCEL_TOKEN` (token du compte)
   - `VERCEL_ORG_ID` (Settings du compte Vercel → Team ID)
   - `VERCEL_PROJECT_ID` (Settings du projet → Project ID)
3. Un push sur `main` qui passe la CI lance `npx vercel deploy --prod`.
   Si un secret manque, le job s’arrête sans échec.

`vercel.json` envoie toute navigation vers `index.html`, sauf `sw.js`, `_expo/`, `assets/`,
les icônes, `manifest.json` et `privacy.html`.

## Numéro de version

`scripts/app-version.mjs` calcule au build la version affichée dans les Réglages, avec les mêmes règles
que la release. Vercel clone le dépôt sans tags : le script les récupère sur GitHub. S'il échoue, le
build continue et les Réglages n'affichent pas de version.

## Icônes

`assets/icon.svg` est la source de toutes les icônes (`assets/`, `public/`).
