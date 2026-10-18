# Déploiement Vercel

À faire une fois, dans le compte Vercel puis dans les secrets GitHub du dépôt.

1. Crée un projet Vercel lié à ce dépôt (framework : Other, output : `dist`, build : `npm run build`).
2. Dans GitHub → Settings → Secrets and variables → Actions, ajoute :
   - `VERCEL_TOKEN` (token du compte)
   - `VERCEL_ORG_ID` (Settings du compte Vercel → Team ID)
   - `VERCEL_PROJECT_ID` (Settings du projet → Project ID)
3. Un push sur `main` qui passe la CI lance `npx vercel deploy --prod`.
   Si un secret manque, le job s’arrête sans échec.

`vercel.json` envoie toute navigation vers `index.html`, sauf `sw.js`, `_expo/`, `assets/`,
`manifest.json` et `privacy.html`.
