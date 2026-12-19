# Contopia

[![CI](https://github.com/bobywan/contopia/actions/workflows/ci.yml/badge.svg)](https://github.com/bobywan/contopia/actions/workflows/ci.yml)
[![Expo](https://img.shields.io/badge/Expo-SDK%2057-000020?logo=expo)](https://docs.expo.dev/)
[![Node](https://img.shields.io/badge/Node.js-24%20LTS-green?logo=node.js)](https://nodejs.org/)
[![Biome](https://img.shields.io/badge/Biome-lint%20%26%20format-60A5FA?logo=biome)](https://biomejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Application Web, iOS et Android qui aide un parent à créer une chasse au trésor immersive pour son enfant :
choix de l'univers, cartographie de la maison, histoire co-écrite avec un modèle de langage, kit à imprimer
et mode maître du jeu.

## Principes non négociables

- Aucune clé API dans le dépôt, le bundle ou le code source. Le parent colle sa propre clé, stockée sur l'appareil.
- La carte des lieux reste sur l'appareil. Le modèle ne reçoit que les libellés utiles à l'histoire
  (pièce, cachette, thème, âge, ton) : ni adresse, ni nom de famille, ni photo, ni géolocalisation.
- Le prénom de l'enfant est optionnel et n'est jamais envoyé par défaut (jeton `[[HERO]]` substitué localement).
- Le parent valide chaque texte avant que l'enfant le voie.

Détails : [`docs/project-rules.md`](docs/project-rules.md) et [`docs/roadmap.md`](docs/roadmap.md).

## Stack

| Outil                                      | Usage                                    |
| ------------------------------------------ | ---------------------------------------- |
| Expo SDK 57 / React Native 0.86 / React 19 | Application multiplateforme              |
| Expo Router (sortie web `single`)          | Navigation par fichiers, SPA sur le web  |
| NativeWind 4 + Tailwind 3                  | Styles                                   |
| Zustand + Immer, Zod                       | État et validation                       |
| TypeScript 6 (strict)                      | Typage                                   |
| Biome 2                                    | Lint, format et frontières entre couches |
| Jest (`jest-expo`)                         | Tests                                    |
| Node.js 24 LTS                             | Outillage                                |

Fournisseurs de modèle (gratuits en premier) : Gemini par défaut, Groq et OpenRouter via l'adaptateur
compatible OpenAI. Ollama sert uniquement en développement, jamais embarqué.

## Démarrage

```bash
nvm use            # Node 24, lu depuis .nvmrc
npm install
npm run web        # navigateur
npm start          # QR code pour Expo Go (iOS / Android)
```

Aucune variable d'environnement n'est nécessaire pour lancer l'application. `.env.example` ne contient
que des réglages d'outillage, jamais de secret.

En développement, l'écran `/dev/streaming` permet de tester le streaming Gemini avec une clé saisie
à la main (non enregistrée).

## Scripts

| Commande                          | Description                                             |
| --------------------------------- | ------------------------------------------------------- |
| `npm run web` / `ios` / `android` | Lance Metro sur la plateforme                           |
| `npm run build`                   | Export web statique dans `dist/`                        |
| `npm run typecheck`               | Vérifie les types                                       |
| `npm run lint`                    | Analyse Biome                                           |
| `npm run check`                   | Lint + format + tri des imports, avec correction        |
| `npm run ci`                      | Vérification Biome en lecture seule                     |
| `npm test`                        | Tests Jest                                              |
| `npm run verify`                  | Typecheck + Biome + tests, à lancer avant chaque commit |

## Structure

```
src/
├── app/        # Routes Expo Router (écrans fins)
├── features/   # Une fonctionnalité par dossier, sans import croisé
├── state/      # Stores Zustand
├── services/   # IA, persistance, stockage de la clé
├── domain/     # Types et règles métier, TypeScript pur
├── ui/         # Composants partagés
└── i18n/       # Textes (français)
docs/roadmap.md # Sprints et critères de sortie
```

Les dépendances vont de `app` vers `domain`, jamais dans l'autre sens. Biome bloque les imports
interdits (`biome.json`, section `overrides`). Les fichiers `.native.ts` portent l'implémentation
iOS et Android, le fichier sans suffixe celle du web.

## Environnement de développement IA

Le dépôt est travaillé avec Claude Code.

- Règles du projet : [`AGENTS.md`](AGENTS.md) (importé par `CLAUDE.md`) et [`docs/project-rules.md`](docs/project-rules.md).
- Mémoire projet : `.ai/project-context.md` et `.ai/decisions.md`, à tenir à jour.

## Licence

MIT
