# Roadmap – premier incrément

Hypothèse de cadence : un sprint ≈ une semaine pour un développeur assisté par un agent IA.
Chaque sprint se termine par un critère de sortie vérifiable sur les trois cibles (Web, iOS, Android) sauf mention contraire.

Les contrats déjà posés sont la référence : `src/domain/types.ts`, `src/domain/ageProfiles.ts`,
`src/services/ai/types.ts`, `src/services/ai/prompts/system.ts`, `docs/project-rules.md`.

---

## Sprint 0 – Socle multiplateforme

**But :** une coquille Expo qui démarre partout, avec les garde-fous en place.

- Projet Expo (SDK à vérifier le jour J) avec Expo Router dans `src/app/`, TypeScript strict, alias `@/`.
- Sortie Web en SPA, manifeste PWA minimal.
- NativeWind configuré (compatibilité NativeWind / Tailwind / Reanimated vérifiée dans la doc officielle).
- Biome (lint, format, frontières entre couches) ; Jest (`jest-expo`) ; scripts `typecheck`, `lint`, `test`.
- `.gitignore` couvrant `.env*`, scan de secrets dans la CI (gitleaks ou équivalent).
- Routes vides de l'arborescence cible, `src/i18n/fr.ts`, polices embarquées.
- **Spike streaming** : appel de démonstration en streaming via `expo/fetch` (natif) et `fetch` (Web) vers un fournisseur gratuit, clé saisie à la main, rien de persisté.

**Sortie :** l'app démarre sur Web, simulateur iOS et émulateur Android ; CI verte ; le spike affiche un flux de texte sur les trois cibles.

**État (18/10/2026) :**

- Fait : Expo SDK 57 (SDK 58 sorti le 14/10 mais NativeWind stable 4.2.7 ne le supporte pas encore), Node 24 LTS,
  Expo Router en SPA, NativeWind 4 + Tailwind 3, Biome avec frontières de couches vérifiées, Jest,
  routes vides, `fr.ts`, manifeste PWA, écran de spike streaming (`/dev/streaming`, dev uniquement),
  intégration de l'environnement IA du boilerplate, CI GitHub Actions (Biome, types, tests, versions Expo,
  export Web, gitleaks).
- Vérifié : `npm run verify` vert (10 tests), export Web de production et rendu dans Chrome, écran de spike en dev Web.
- Reste : exécuter le spike avec une vraie clé sur Web, iOS et Android (Expo Go SDK 57 sur téléphone, aucun simulateur
  sur la machine actuelle) ; polices embarquées (sprint 2, avec la charte graphique).

## Sprint 1 – Domaine et persistance

**But :** le document `Hunt` vit, se valide et survit au redémarrage.

- `schemas.ts` (Zod) alignés sur `types.ts` avec vérification de type.
- Règles pures : `setupRules`, `routeRules`, `storyRules`, `storyContext`, `heroToken`, `privacyLint`, `contentChecks`.
- `HuntRepository` natif (expo-sqlite) et Web (IndexedDB), migrations, `navigator.storage.persist()`.
- `huntDraftStore` + `autosave`, écran d'accueil listant les chasses.
- Export/import JSON.

**Sortie :** tests unitaires du domaine verts ; une chasse créée, fermée, rouverte est identique ; export puis import sur une autre plateforme fonctionne.

**État (18/10/2026) :**

- Fait : schémas Zod vérifiés contre `types.ts` à la compilation ; règles pures avec tests ;
  `buildStoryContext` refuse tout libellé contenant le prénom, un e-mail, un téléphone ou une adresse ;
  dépôts IndexedDB et SQLite, migrations (fixture v1), export/import JSON (l'import reçoit un nouvel id) ;
  `huntDraftStore` + autosave (500 ms, flush en arrière-plan et à la fermeture) ; accueil listant les chasses.
- Vérifié : 57 tests verts dont création → modification → fermeture → réouverture identique ;
  dans Chrome, chasse créée, présente après rechargement complet et lisible dans IndexedDB.
- Reste : tester SQLite, l'export (feuille de partage) et l'import sur iOS et Android ;
  l'import Web via le sélecteur de fichiers n'a pas été cliqué en automatique.

## Sprint 2 – Phases 1 et 2 (paramétrage et carte)

**But :** le parent compose une chasse complète sans IA.

- Catalogue d'archétypes (thèmes, personnages, compagnons, quêtes) sans nom sous licence, champ « thème libre ».
- Grille de cartes illustrées animées (Reanimated, mouvement réduit respecté).
- Terrain, zones, cachettes avec suggestions, cachette finale, construction du parcours.
- Bornes d'étapes issues du profil d'âge, alertes du `privacyLint` sur les libellés.

**Sortie :** une chasse valide (paramétrage complet + parcours conforme) se crée en moins de cinq minutes sur les trois cibles.

**État (18/10/2026) :**

- Fait : 8 univers génériques avec rôles, compagnons et quêtes compatibles, choix libre « Autre… » ;
  pictogrammes `@expo/vector-icons` (Material Community, police embarquée, hors ligne) ;
  cartes animées (Reanimated, mouvement réduit du système respecté) ; terrain, pièces et cachettes suggérées
  (sans appareil électrique, eau ni hauteur), trésor, parcours ordonné avec boutons monter/descendre ;
  bornes d'étapes du profil d'âge ; alertes `privacyLint` sous chaque libellé ; prénom facultatif local.
- Vérifié : 71 tests ; dans Chrome, chasse complète (paramétrage + 4 étapes) créée, alerte prénom affichée,
  tout est restauré après rechargement ; `aria-checked` exposé, pictogrammes masqués aux lecteurs d'écran.
- Reste : mesurer le parcours sur iOS et Android (Expo Go) ; renommer une pièce ou une cachette et la note
  privée du parent (`parentNote`) n'ont pas encore d'interface.

## Sprint 3 – Couche IA

**But :** un fournisseur gratuit produit des lignes validées en streaming.

- `SecretStore` natif (expo-secure-store) et Web (WebCrypto + IndexedDB, mode session).
- Assistant « Obtenir une clé gratuite » pour Gemini et Groq, test de clé, avis sur l'usage des données.
- Fournisseurs `gemini`, `openaiCompatible` (groq, openrouter, ollama en dev seulement), `config.ts` avec identifiants vérifiés.
- Transport SSE, parseur JSON Lines, repli non-streaming, mapping des erreurs, CSP `connect-src`.
- Prompts de tâche (`generateStory`, `regenerateStep`, `refineStep`) et fixtures de sorties réelles.

**Sortie :** une histoire complète arrive ligne par ligne pour chaque tranche d'âge avec Gemini et Groq ; les tests du parseur couvrent sorties tronquées, enveloppées de Markdown et désordonnées.

**État (18/10/2026) :**

- Fait : `SecretStore` (Keychain/Keystore sur mobile, AES-GCM avec clé WebCrypto non exportable sur le Web,
  mode « session » en mémoire) ; une seule clé par appareil, changer de service la remplace ;
  fournisseurs Gemini (`gemini-3.8-flash`, réflexion `LOW`), Groq (`openai/gpt-oss-120b`, `reasoning_effort: low`),
  OpenRouter (`google/gemma-4-31b-it:free`) et Ollama (dev seulement), identifiants vérifiés dans les docs ;
  mapping des erreurs HTTP et en cours de flux, 2 nouvelles tentatives au plus (`Retry-After` respecté),
  repli non-streaming si le flux échoue avant toute ligne ; parseur JSON Lines tolérant ;
  validation Zod + `contentChecks` de chaque ligne ; prompts de tâche ; écran « Fournisseur d'IA »
  avec assistant de clé et avis sur les données ; CSP injectée par `scripts/build-web.mjs` ;
  écran dev « Test de génération » à la place du spike.
- Vérifié : 93 tests ; dans Chrome (build de production), CSP sans violation et hôte inconnu bloqué ;
  en dev avec un faux serveur Ollama, clé chiffrée dans IndexedDB, conservée ou non selon le choix,
  histoire reçue en streaming et validée ligne par ligne, seule la `StoryContext` envoyée.
- Reste : essai réel avec une clé Gemini et une clé Groq sur les trois tranches d'âge (écran dev) ;
  ajuster les prompts et remplacer les fixtures par des sorties réelles ; essai sur iOS et Android.

## Sprint 4 – Phase 3 (co-création de l'histoire)

**But :** le parent obtient une histoire qu'il a relue et validée.

- Écran histoire : affichage progressif, statuts, éditer, régénérer, affiner, revenir à une version, réordonner.
- Étapes marquées `stale` après réordonnancement ou modification amont, sans écrasement des textes du parent.
- Barrière de validation : passage à `ready` seulement si tout est validé.
- Hors ligne : actions IA désactivées avec explication, édition manuelle toujours possible.

**Sortie :** parcours complet création → histoire validée sur les trois cibles ; coupure réseau pendant un streaming gérée sans perte.

**État (18/10/2026) :**

- Fait : domaine `storyEdits` (squelette, application des lignes, édition, validation par bloc et
  « Tout valider », version précédente, échec) et `retokenizeHero` ; le store resynchronise les étapes
  avec le parcours (seules les étapes déplacées passent « À revoir ») ; écran Histoire avec génération
  en streaming, Modifier, Régénérer, Reformuler (textes envoyés passés par `privacyLint`),
  Monter/Descendre, bandeaux hors ligne, sans clé et contexte incomplet.
- Vérifié : 111 tests ; dans Chrome (dev, faux serveur Ollama) : génération, prénom affiché et
  ré-encodé en `[[HERO]]` à l'enregistrement, « Tout valider » → `ready` conservé après rechargement,
  coupure en plein flux sans perte des lignes reçues puis « Écrire les textes manquants ».
- Reste : essai réel avec Gemini et Groq ; essai sur iOS et Android.

## Sprint 5 – Mode parent et PWA hors ligne

**But :** jouer la partie sans réseau, y compris sur le Web.

- Mode maître du jeu : étape courante, réponse pour le parent, indices progressifs avec délai, écran maintenu allumé, reprise de session.
- `ParentalGate` pour quitter le jeu et accéder aux réglages.
- Service worker (cache du shell, des polices, des SVG, repli de navigation vers `index.html`), bandeau de mise à jour, aide à l'installation iOS.
- Script de build Web : export, injection de la CSP dans `dist/index.html`, génération du service worker ; réécriture SPA côté hébergeur.
- Test Playwright : hors ligne → rechargement → rejeu.

**Sortie :** une chasse `ready` se joue de bout en bout en mode avion sur iOS, Android et la PWA installée.

**État (18/10/2026) :** découpé en deux PR.

- 5a fait : mode maître du jeu (énigme, indices dévoilés sans délai, réponse et cachette masquées
  derrière « Voir la réponse », reprise de session, écran maintenu allumé, « Quitter » par appui long
  de 3 s). Vérifié : 118 tests ; parcours complet dans Chrome (dev) avec reprise après rechargement.
- 5b fait : service worker généré au build (tous les fichiers exportés précachés, navigation servie
  par `index.html` en cache, appels IA jamais interceptés), bandeau « Mettre à jour » sans rechargement
  automatique, aide à l'installation (carte iOS, bouton quand le navigateur propose l'installation).
  Vérifié dans Chrome sur le build de production, serveur arrêté : lien direct, accueil et partie
  hors ligne ; nouvelle version → bandeau → mise à jour ; carte iOS et masquage mémorisé.
- Reste : choisir l'hébergeur et ajouter sa réécriture SPA ; essai sur iPhone et Android réels.

## Sprint 6 – Kit imprimable et finition

**But :** un kit prêt à découper, et une app prête pour une bêta.

- `renderPrintKit` : cartes d'indices, diplôme, feuille de route, page de test d'alignement.
- Impression native (expo-print + partage) et Web (iframe + `print()`), consignes de marges sur le Web.
- Tests visuels sur WKWebView, WebView Android, Chrome, Safari, Firefox.
- Passe accessibilité, textes d'interface, fiches store (catégorie Famille, audience adulte, déclarations de confidentialité).
- Relecture des conditions d'utilisation des fournisseurs (usage grand public des clés gratuites).

**Sortie :** kit imprimé en A4 sur les trois cibles avec cartes alignées aux traits de coupe ; build bêta TestFlight / test interne Play et PWA déployée.

**État (18/10/2026) :** découpé en deux PR.

- 6a fait : kit imprimable (cartes A6 recto, 4 par page A4, feuille de route parent, diplôme,
  page de test d’échelle). Impression Web par iframe + `print()`, mobile via `expo-print` (A4
  explicite) et partage PDF. Les cartes enfant n’ont jamais la réponse, les indices ni les notes
  du parent. Vérifié : 123 tests + instantané HTML ; Chrome (build de production) : écran d’impression,
  génération du kit, CSP respectée, aperçu des cartes / route / diplôme.
- 6b (web) : page Vie privée (app + `privacy.html`), notices fournisseurs relues (Gemini EEE /
  facturation, Groq développeurs, OpenRouter modèles gratuits), contraste et focus clavier,
  `vercel.json` + job de deploy sur `main` (skip si secrets absents). Stores / EAS hors PR.
- Reste : brancher le projet Vercel (secrets GitHub), essai impression réelle, iOS/Android,
  TestFlight / Play plus tard.
