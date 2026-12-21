# Contribuer à Contopia

Ce guide s'adresse aussi bien à une personne qu'à une IA. Le [`README.md`](README.md) décrit le produit, la pile technique, les scripts et la structure du code : il n'est pas recopié ici.

## Installation

```bash
nvm use            # Node 24 LTS, lu depuis .nvmrc
npm ci             # installe les dépendances du lockfile
npm run web        # serveur de développement dans le navigateur
```

Aucune variable d'environnement n'est nécessaire. Aucune clé API n'entre dans le dépôt, le bundle ni un test.

Les dépendances Expo s'ajoutent avec `npx expo install`, jamais avec `npm install` seul : les versions doivent suivre le SDK installé.

## Commandes

Les scripts sont listés dans la section « Scripts » du [`README.md`](README.md). Avant chaque commit :

```bash
npm run check      # Biome : lint, format et tri des imports, avec correction
npm run verify     # typecheck + Biome en lecture seule + tests
```

`npm run release:plan` montre les versions que la CI posera au prochain merge sur `main`, sans rien créer.

## Structure et règles de code

La structure des dossiers est dans le [`README.md`](README.md). Les règles dossier par dossier (couches, vie privée, domaine, état, persistance, IA, impression, interface, tests) sont dans [`docs/project-rules.md`](docs/project-rules.md) ; les consignes pour les agents sont dans [`AGENTS.md`](AGENTS.md). En résumé :

- les textes visibles (interface, histoires, PDF) sont en français ; le code, les identifiants et les commentaires de code sont en anglais ;
- les imports vont de `app` vers `domain`, jamais dans l'autre sens ; Biome bloque les imports interdits ;
- Biome est le seul outil de lint et de format ;
- pas de `any`, de `as any` ni de `@ts-ignore`.

## Branches et pull requests

- On ne travaille pas sur `main`. Une branche par sujet, nommée `<type>/<sujet>` : `feat/`, `fix/`, `chore/`, `docs/`.
- Une pull request par sujet, vers `main`. La CI doit passer (Biome, types, tests, build, scan de secrets) avant le merge.
- Les tags et les Releases sont posés par la CI au merge ; on ne pose ni ne pousse jamais un tag à la main.

## Commits et versions

Message : `type(portée): description`, en français, à l'impératif, court. La portée est facultative : `feat(admin): ajoute la case Principale`.

Le type décide de la version SemVer posée au merge sur `main` :

| Type                                                  | Version                                  |
| ----------------------------------------------------- | ---------------------------------------- |
| `feat`                                                | mineure                                  |
| `fix`, `perf`, `refactor`, `revert`                   | correctif                                |
| `type!:` ou un pied `BREAKING CHANGE: …`              | majeure                                  |
| `docs`, `test`, `ci`, `chore`, `style`, `build` seuls | aucune, publiés avec la version suivante |

Un commit sans type valide ne casse rien : il apparaît dans la section « Autres » des notes.

Après chaque merge sur `main`, le job `release` de [`.github/workflows/ci.yml`](.github/workflows/ci.yml) lance `node scripts/release.js --tag --push`, puis crée une Release GitHub avec les notes du tag. Les Releases GitHub tiennent lieu de changelog : il n'y a pas de `CHANGELOG.md`.

Les fichiers `scripts/release.js` et `scripts/lib/release.js` sont tenus à l'identique d'un dépôt à l'autre : Biome les ignore (`biome.json`), et `scripts/package.json` les déclare en modules ES, pour que le `package.json` racine reste en CommonJS.

## Tests

Jest (`jest-expo`), via `npm test`. Les tests vivent à côté du code (`*.test.ts`), les fabriques de données dans `src/test/`. Les règles par dossier (domaine, IA, persistance, impression) sont dans la section « Tests » de [`docs/project-rules.md`](docs/project-rules.md). Aucun test n'appelle une vraie API.

Toute logique non triviale a son test. `src/test/release.test.ts` couvre le calcul des versions.

## Contributeurs

- **Boby** ([@bobywan](https://github.com/bobywan)) : auteur et mainteneur.
- **Claude** (Anthropic) : assistant IA, qui participe au code, aux tests et à la documentation sous la relecture de l'auteur.
