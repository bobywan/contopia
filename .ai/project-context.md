# Contexte projet

> Mets à jour ce fichier à chaque fois que le contexte du projet évolue significativement.
> Il est lu automatiquement par les agents IA au début des sessions de travail.

---

## Objectif du projet

Contopia aide un parent à créer une chasse au trésor immersive pour son enfant, à la maison.
Le parent choisit un univers (arbre de choix), cartographie les pièces et cachettes, co-écrit l'histoire
et les énigmes avec un modèle de langage, imprime un kit PDF, puis anime la partie en mode maître du jeu.
Cible : Web (PWA hors ligne), iOS et Android. Catégorie store : Famille.

---

## Stack technique

| Outil                 | Version                                                              | Rôle                                                          |
| --------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------- |
| Expo SDK              | 57                                                                   | Plateforme (SDK 58 écarté : NativeWind stable non compatible) |
| React Native / React  | 0.86 / 19.2                                                          | UI                                                            |
| Expo Router           | 57                                                                   | Routes dans `src/app`, `typedRoutes`, web en `single` (SPA)   |
| NativeWind / Tailwind | 4.2 / 3.4                                                            | Styles, `darkMode: 'class'`                                   |
| Zustand + Immer, Zod  | —                                                                    | État, validation                                              |
| TypeScript            | 6 (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) | Typage                                                        |
| Biome                 | 2.5                                                                  | Lint, format, frontières entre couches                        |
| Jest (`jest-expo`)    | —                                                                    | Tests                                                         |
| Node.js               | 24 LTS                                                               | Outillage                                                     |

---

## Architecture

```
src/app/        # Routes, écrans fins
src/features/   # setup, house-map, story, play, print, settings, pwa, dev-tools
src/state/      # Stores Zustand
src/services/   # ai (fournisseurs, prompts, transport), persistance, clé API
src/domain/     # Types et règles métier, TypeScript pur
src/ui/         # Composants partagés
src/i18n/       # Textes français
```

**Principes :**

- Dépendances `app → features → state → services → domain`, appliquées par Biome (`overrides`).
- Pas d'import entre features. Le domaine n'importe ni React ni Expo.
- Fichier sans suffixe = web, `.native.ts` = iOS/Android.
- Produit en français, code et identifiants en anglais.

---

## Contraintes métier

- Aucune clé API dans le dépôt ni le bundle : le parent fournit sa clé, stockée sur l'appareil
  (expo-secure-store sur mobile, WebCrypto + IndexedDB ou session sur le web).
- Le modèle ne reçoit qu'un `StoryContext` en liste blanche : pièce, cachette, thème, âge, ton.
  Jamais d'adresse, nom de famille, photo, géolocalisation, ni `parentNote`.
- Prénom optionnel, exclu de l'appel par défaut : jeton `[[HERO]]` substitué localement.
- Le parent valide tout texte avant que l'enfant le voie.
- IA gratuite d'abord : Gemini (`gemini-3.8-flash`) par défaut, Groq et OpenRouter en alternative,
  Ollama en développement uniquement.
- Hors périmètre : comptes, synchronisation, multijoueur, GPS, AR, génération d'images, boutique,
  analytics nominatifs.

---

## Outils IA

Claude Code. Règles du projet : `AGENTS.md` et `docs/project-rules.md`.

---

## Points d'entrée importants

- `npm run web` / `npm start` — développement
- `npm run verify` — typecheck + Biome + tests, avant chaque commit
- `npm run build` — export web dans `dist/`
- `docs/roadmap.md` — sprints et critères de sortie
- `src/domain/types.ts`, `src/services/ai/types.ts` — contrats centraux
- `src/services/ai/prompts/system.ts` — system prompt (`PROMPT_VERSION`)
- `docs/design/design-system.md` et `docs/design/maquettes/` — refonte visuelle cible (Google Stitch, direction « Île au trésor vive », thèmes par univers), pas encore implémentée
