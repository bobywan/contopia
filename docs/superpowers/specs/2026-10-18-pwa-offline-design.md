# Sprint 5b – PWA hors ligne (design)

Validé avec l'utilisateur le 18/10/2026.

## Objectif

Une chasse `ready` se joue sur le Web sans réseau, y compris après rechargement ou depuis l'app installée.

## Décisions

- **Hébergeur** : pas encore choisi. Le service worker sert `index.html` pour toute navigation ;
  la réécriture SPA côté hébergeur sera ajoutée avec son choix.
- **Mise à jour** : bandeau « Nouvelle version disponible » et bouton « Mettre à jour » ;
  jamais de rechargement automatique (ne pas couper une partie).
- **Installation** : carte d'aide sur iOS Safari (« Partager → Sur l'écran d'accueil ») ;
  bouton « Installer l'app » quand le navigateur propose l'installation ; masquable, rien si déjà installée.
- Aucune dépendance ajoutée.

## Service worker

- `scripts/build-web.mjs` génère `dist/sw.js` depuis `scripts/sw.template.js` : liste de tous les
  fichiers exportés et version = empreinte de leur contenu.
- `install` : précache de tout ; pas d'activation automatique.
- `activate` : suppression des anciens caches, prise de contrôle des pages.
- `fetch` : GET de même origine seulement ; navigation → `index.html` en cache ;
  autre fichier → cache, sinon réseau. Les appels aux services d'IA ne sont jamais interceptés.
- Message `skipWaiting` : active la nouvelle version à la demande.

## Code

- `services/pwa/pwa.ts` (Web) / `pwa.native.ts` (vide) : enregistrement en production,
  abonnement « mise à jour prête », `applyUpdate()`, invite d'installation capturée au lancement,
  détection iOS et mode installé, choix « masquer l'aide » mémorisé.
- `features/pwa/UpdateBanner` (layout racine) et `features/pwa/InstallHelp` (accueil).

## Tests

Chrome sur le build de production : hors ligne → rechargement → ouverture d'une chasse et partie ;
nouvelle version → bandeau → mise à jour ; iPhone simulé → carte iOS, masquage mémorisé.

## Hors périmètre

Configuration de l'hébergeur, notifications.
