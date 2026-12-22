# Journal des décisions d'architecture

> Documente ici toute décision structurelle non triviale.
> Format : date ISO, titre court, contexte, décision, alternatives écartées, conséquences.
> Consulté automatiquement par les agents IA pour éviter de remettre en question les choix passés.

---

## [2026-06-27] Choix de BiomeJS v2 comme unique outil de lint/format

**Contexte :** Le projet a besoin d'un outil de lint et de format. ESLint + Prettier est la stack traditionnelle mais implique deux outils, deux configs, et des conflits fréquents entre les deux.

**Décision :** BiomeJS v2 remplace à la fois ESLint et Prettier — un seul outil, une seule config (`biome.json`), une seule commande (`npm run check`).

**Alternatives écartées :**

- ESLint + Prettier : deux outils à maintenir, conflits de règles, plus lent
- oxlint : performant mais moins mature, pas de formatter intégré

**Conséquences :** Configuration plus simple, CI plus rapide. Quelques règles ESLint avancées non disponibles dans Biome (acceptable pour ce cas d'usage).

---

## [2026-06-27] Intégration Context Mode + Headroom (double MCP)

**Contexte :** Deux serveurs MCP de gestion de contexte sont configurés : `headroom` (compression) et `context-mode` (sandbox, session persistante, FTS5).

**Décision :** Les deux coexistent — ils couvrent des besoins complémentaires. Headroom compresse les payloads entrants, Context Mode gère la persistance de session et les outils sandbox.

**Alternatives écartées :**

- Context Mode seul : perd la compression Headroom déjà en place
- Headroom seul : pas de session persistante, pas de sandbox tools

**Conséquences :** Deux prérequis machine à installer (`pip install headroom-ai[mcp]` et `npm install -g context-mode`). Documenter clairement dans le README.

---

## [2026-06-27] Ponytail comme règle Cursor (pas de plugin)

**Contexte :** Ponytail propose un plugin pour Claude Code, Codex, etc., mais pour Cursor il fonctionne uniquement via une règle `.mdc` copiée dans `.cursor/rules/`.

**Décision :** Copie directe de `.cursor/rules/ponytail.mdc` depuis le repo officiel. Aucune dépendance, aucun hook.

**Alternatives écartées :**

- Attendre un plugin Cursor natif : pas de date prévue
- Ne pas intégrer Ponytail : perdre le bénéfice du YAGNI ladder

**Conséquences :** Mise à jour manuelle de `ponytail.mdc` si le repo upstream change (vérifier périodiquement).

---

## [2026-06-27] Intégration Serena (navigation symbolique via LSP)

**Contexte :** Les outils Cursor natifs (Read, Grep, Shell) opèrent à niveau texte — trouver des références, renommer un symbole cross-file ou déplacer une fonction nécessite plusieurs étapes manuelles fragiles. Serena expose ces opérations comme outils MCP en s'appuyant sur le Language Server Protocol.

**Décision :** Ajout de Serena comme serveur MCP avec `--context=ide --project-from-cwd`. Le contexte `ide` est recommandé pour Cursor/Windsurf — il désactive les outils Serena qui doublonnent les capacités natives (Shell, Read, search) pour éviter la surcharge de contexte.

**Alternatives écartées :**

- Ne pas ajouter Serena : perd le rename cross-file symbolique, les find-references et le refactoring sûr
- Contexte `claude-code` : trop de doublons avec les outils Cursor natifs

**Conséquences :** Prérequis supplémentaire (`uv` + `serena-agent`). En contrepartie, l'agent peut renommer un symbole dans tout le projet en un appel MCP au lieu de plusieurs grep + replace successifs. Le projet TypeScript est supporté nativement via `typescript-language-server`.

---

## [2026-10-18] Expo SDK 57 plutôt que 58

**Contexte :** Le SDK 58 vient de sortir, mais NativeWind stable (4.2) ne le supporte pas et Expo Go 58 n'est pas publié.

**Décision :** Expo SDK 57 (RN 0.86, React 19.2). Versions alignées par `npx expo install`, `expo-doctor` vert.

**Alternatives écartées :**

- SDK 58 : NativeWind 5 encore en préversion, pas de test possible dans Expo Go

**Conséquences :** Montée en 58 à planifier quand NativeWind la supporte ; il faudra alors un build de développement si Expo Go ne propose plus le 57.

---

## [2026-10-18] NativeWind 4 + Tailwind 3 (remplace Tailwind v4 du boilerplate)

**Contexte :** NativeWind 4 exige Tailwind 3 et un `tailwind.config.js`.

**Décision :** `tailwind.config.js` avec preset NativeWind, `darkMode: 'class'` (obligatoire sur le web), palette du produit.

**Alternatives écartées :**

- Tailwind v4 : non supporté par NativeWind stable
- StyleSheet seul : plus verbeux, pas de partage avec le web

**Conséquences :** Directives `@tailwind` dans `global.css` ; Biome a besoin d'un override `noUnknownAtRules` pour ce fichier.

---

## [2026-10-18] Biome seul, frontières de couches dans `biome.json`

**Contexte :** L'architecture impose des dépendances à sens unique et aucune feature ne doit importer une autre. ESLint aurait permis `eslint-config-expo` et des règles de frontières, mais le boilerplate est standardisé sur Biome.

**Décision :** Biome partout. Les frontières sont des `noRestrictedImports` (patterns) dans des `overrides` par dossier, une par feature.

**Alternatives écartées :**

- ESLint + Prettier : deux outils, contraire au boilerplate

**Conséquences :** Perte des règles spécifiques Expo/React Hooks d'ESLint. Toute nouvelle feature doit recevoir son override dans `biome.json`.

---

## [2026-10-18] Fournisseurs LLM gratuits, clé fournie par le parent

**Contexte :** Le produit doit être gratuit au départ et ne jamais embarquer de secret.

**Décision :** Abstraction maison `LlmProvider` sur `fetch` (pas de SDK). Gemini natif par défaut (`gemini-3.8-flash`), adaptateur compatible OpenAI pour Groq, OpenRouter et Ollama (dev uniquement). Clé collée par le parent : expo-secure-store sur mobile, WebCrypto + IndexedDB (ou session seule) sur le web. Streaming SSE puis JSON Lines.

**Alternatives écartées :**

- Proxy backend : coût et exploitation, reporté hors du premier incrément
- SDK officiels : poids du bundle, compatibilité React Native incertaine

**Conséquences :** Les appels partent directement de l'appareil ; le palier gratuit Gemini peut utiliser les données pour l'entraînement, d'où le `StoryContext` en liste blanche.

---

## [2026-10-18] Web en SPA + PWA, CSP injectée à l'export

**Contexte :** Le web doit fonctionner hors ligne.

**Décision :** Expo Router en sortie `single`, page HTML dans `public/index.html`. Service worker et CSP ajoutés au sprint 5 ; la CSP est injectée dans `dist/index.html` au build, jamais en dev (elle casserait le rechargement de Metro).

**Alternatives écartées :**

- Sortie `static` : rendu serveur inutile, complique le service worker

**Conséquences :** L'hébergeur et le service worker doivent réécrire les routes profondes vers `index.html` (`navigateFallback`).

---

## [2026-10-18] Script de synchronisation du boilerplate retiré

**Contexte :** Le script de sync écrase des fichiers d'infrastructure pensés pour Next.js (règles, CI, Biome) que Contopia a adaptés.

**Décision :** Pas de `scripts/sync-boilerplate.sh` ni de `npm run sync` pour l'instant. Les éléments génériques (règles 00-06, MCP, mémoire `.ai/`, Ponytail) sont conservés.

**Conséquences :** Les mises à jour du boilerplate se reportent à la main, après comparaison.

---

## [2026-10-18] Une seule clé IA par appareil

**Contexte :** Le parent configure un service d'IA ; il faut savoir lequel utiliser sans ajouter de stockage de réglages.

**Décision :** Le `SecretStore` garde un seul identifiant `{ providerId, apiKey }`. Le service actif est celui de cette clé, avec le modèle par défaut de `providers/config.ts`. La clé n'est enregistrée qu'après un appel de vérification réussi.

**Alternatives écartées :**

- Une clé par service et un réglage « service actif » : un second stockage pour un cas rare

**Conséquences :** Changer de service remplace la clé précédente. Le choix du modèle par le parent n'existe pas.

---

## [2026-10-18] Hôtes de la CSP lus dans la configuration des fournisseurs

**Contexte :** Tout nouvel hôte sortant doit figurer dans `connect-src`.

**Décision :** `scripts/build-web.mjs` importe `providers/config.ts` (suppression des types native de Node 24) et construit `connect-src` à partir des fournisseurs non réservés au dev. `config.ts` reste donc de la donnée pure, sans `__DEV__`.

**Conséquences :** Ajouter un fournisseur met la CSP à jour automatiquement ; Ollama n'y figure jamais.

---

## [2026-10-18] Le prénom est ré-encodé à l'enregistrement d'une modification

**Contexte :** Le parent relit l'histoire avec le vrai prénom ; le texte stocké est renvoyé au modèle lors des régénérations.

**Décision :** L'édition affiche le prénom ; `editBlock` le remplace par `[[HERO]]` (`retokenizeHero`, mot entier, casse et accents tolérés). Tout texte envoyé au modèle passe en plus par `privacyLint`.

**Conséquences :** Un prénom mal orthographié par le parent n'est pas reconnu ; `privacyLint` ne le détecte pas non plus.

---

## [2026-10-18] Une génération complète ne remplit que les blocs vides

**Contexte :** Une coupure laisse une histoire partielle ; relancer ne doit pas écraser ce qui a été reçu ou relu.

**Décision :** « Écrire les textes manquants » relance la génération complète et n'applique que les lignes des blocs vides. Un bloc rempli se change par « Régénérer » (remplacement forcé, ancienne version conservée). Un échec ne marque `failed` que les blocs vides.

**Conséquences :** Une requête complète pour combler quelques blocs ; le texte reste cohérent avec le reste de l'histoire.

---

## [2026-10-18] La partie est enregistrée à chaque action

**Contexte :** Une partie doit reprendre après la fermeture de l'application, sans perdre d'indice ni d'étape.

**Décision :** `playSessionStore` enregistre la session dès chaque commande (pas de debounce : quelques événements par partie). Les écritures sont chaînées pour qu'une ancienne n'arrive jamais après une récente. Un échec est affiché, la progression reste en mémoire.

**Conséquences :** Une session illisible est ignorée (le parent recommence) ; la chasse elle-même n'est pas touchée.

---

## [2026-10-18] Service worker écrit à la main, généré par le script de build

**Contexte :** La PWA doit fonctionner hors ligne ; l'export Web compte une trentaine de fichiers (environ 4 Mo).

**Décision :** `scripts/build-web.mjs` génère `dist/sw.js` depuis `scripts/sw.template.js` : précache de tous les fichiers exportés, version = empreinte de leur contenu, navigation servie par `index.html` en cache. Une nouvelle version attend que le parent touche « Mettre à jour ».

**Alternatives écartées :**

- Workbox : une dépendance de build pour une quarantaine de lignes

**Conséquences :** Chaque déploiement retélécharge tout le précache (quelques Mo). Si l'export dépasse largement cette taille, passer à un cache à la demande pour les gros fichiers.

---

## [2026-10-18] Cartes A6 recto, 4 par page A4

**Contexte :** Le parent imprime un kit à découper ; un décalage recto-verso ruine les cartes.

**Décision :** Cartes au format A6 (105 × 148,5 mm), 4 par feuille A4, recto seul. Un numéro d’étape
discret dans un coin suffit au parent. Traits de coupe en pointillés. Polices système, comme l’app.

**Conséquences :** Plus de papier qu’un format 6 cartes/page. Le réglage recto-verso de l’imprimante
n’intervient pas.

---

## [2026-10-18] expo-print reçoit un format A4 explicite

**Contexte :** `printToFileAsync` / `printAsync` sont en US Letter (612 × 792 pt) par défaut.

**Décision :** Passer `width: 595, height: 842` (A4 à 72 pt/pouce) et des marges à 0 : le HTML du kit
dessine déjà ses pages.

**Conséquences :** Sans ce réglage, les cartes A6 seraient écrasées sur du Letter.

---

## [2026-10-18] Notices IA alignées sur les conditions d’octobre 2026

**Contexte :** Une appli proposée à des parents en France (EEE), clé collée par le parent.

**Décision :**

- Gemini : en EEE Google demande un projet facturé pour un client API ; les textes ne servent alors
  pas à l’entraînement. Hors EEE, l’offre gratuite sans facturation peut améliorer les produits.
  Titulaire de la clé : 18 ans. L’enfant n’appelle pas le modèle.
- Groq Cloud : « not for consumer use », 18 ans ; pas d’entraînement annoncé sur les prompts.
- OpenRouter gratuit : l’hébergeur du modèle peut conserver / entraîner.

Les notices dans Réglages reprennent ces points, sans copier les contrats.

---

## [2026-10-18] Déploiement Vercel après CI, secrets optionnels

**Contexte :** PWA à publier ; le compte Vercel n’est pas dans le dépôt.

**Décision :** `vercel.json` (rewrite SPA) et un job GitHub sur `main` après un `ci` vert. Si
`VERCEL_TOKEN` / `ORG_ID` / `PROJECT_ID` manquent, le job se termine sans échec.

**Conséquences :** Tant que les secrets ne sont pas posés, ce job est vert sans rien déployer. Depuis,
l’intégration GitHub de Vercel déploie `main` : voir `docs/deploy-vercel.md`.

## [2026-12-12] Cursor abandonné, seul Claude Code

**Contexte :** Cursor n'est plus utilisé ; Claude Code ne lit jamais `.cursor/`.

**Décision :** Cursor abandonné, seul Claude Code. Les règles propres au projet sont rapatriées dans `AGENTS.md` et `docs/project-rules.md`, `.cursor/` est supprimé. Les règles génériques (00-06, ponytail, typescript-react, context-mode) sont abandonnées.

**Conséquences :** Les entrées précédentes sur Context Mode, Headroom, Serena et Ponytail (règle Cursor) sont obsolètes.

---

<!-- Ajoute tes décisions ci-dessous en suivant le même format -->
