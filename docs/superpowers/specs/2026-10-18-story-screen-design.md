# Sprint 4 – Écran Histoire (design)

Validé avec l'utilisateur le 18/10/2026.

## Objectif

Le parent obtient une histoire qu'il a relue et validée : génération en streaming, édition, régénération,
reformulation, retour à une version, réordonnancement, puis passage de la chasse à `ready`.

## Décisions

- **Validation** : un bouton « Valider » par bloc, plus « Tout valider » placé en bas de la liste
  (il faut dérouler l'histoire pour l'atteindre). « Tout valider » ne touche que les blocs
  `generated` ou `edited` ; un bloc `stale` se valide un par un.
- **Prénom** : le parent lit et tape le vrai prénom ; à l'enregistrement d'une modification,
  le prénom redevient `[[HERO]]` (`retokenizeHero`), il n'est donc jamais renvoyé au modèle.
- **Orchestration** : le hook `useStoryGeneration` appelle `storyService` et applique chaque ligne
  validée par une commande synchrone du store (une commande par ligne). L'autosave persiste
  au fil de l'eau : une coupure ne perd que les lignes non reçues. Quitter l'écran annule la requête.
- **Réseau** : `expo-network` ; hors ligne seulement si `type === NONE` (sur le Web, un appareil
  connecté renvoie `UNKNOWN`). Actions IA désactivées avec explication, édition manuelle possible.

## Domaine (`domain/storyEdits.ts`, pur)

Référence d'un bloc : `{ kind: "title" | "pitch" | "conclusion" } | { kind: "step"; index }`.

- `syncStepsWithRoute(hunt, now)` : étapes dans l'ordre du parcours ; étape d'une cachette retirée
  supprimée ; étape déplacée → `stale` (`routeChanged`) ; nouvelle cachette → étape `pending` vide.
- `startStory(hunt, generation, now)` : crée le squelette `pending` si l'histoire n'existe pas,
  sinon met à jour `generation` ; les identifiants d'étape sont `step-<spotId>`.
- `applyGenerated(hunt, ref, value, now)` : remplace le texte, ancienne valeur dans
  `previousVersions` (3 au plus), statut `generated`, origine `model`.
  Ne remplace jamais un bloc `edited` ou `validated` lors d'une génération complète (`force: false`).
- `editBlock(hunt, ref, value, now)` : statut `edited`, origine `parent`, version conservée.
- `validateBlock`, `validateAll`, `restorePrevious`, `markFailed`.
- `heroToken.retokenizeHero(text, firstName)` : prénom (mot entier, casse et accents tolérés) → `[[HERO]]`.

## Store

Commandes `startStory`, `applyGenerated`, `editBlock`, `validateBlock`, `validateAll`,
`restorePrevious`, `markFailed`. Les modifications du parcours appellent `syncStepsWithRoute`
(fin du `TODO` du sprint 2). `editBlock` applique `retokenizeHero` avec le prénom de la chasse.

## Écran (`features/story/`)

- En-tête : absence de clé (lien vers les réglages), bandeau hors ligne, contexte incomplet
  (`buildStoryContext` en échec → lien vers l'univers ou la maison).
- « Écrire l'histoire » (ou « Écrire les textes manquants ») avec progression.
- Une carte par bloc : statut, texte avec le prénom, étape avec pièce, cachette, indices et réponse
  parent ; actions Valider, Modifier, Régénérer, Reformuler (consigne et texte envoyés passés par
  `privacyLint`), Version précédente, Monter/Descendre pour les étapes (hors trésor).
- « Tout valider » en bas ; message « Prête à jouer » quand la chasse passe à `ready`.

## Tests

- Unitaires : `storyEdits`, `retokenizeHero`, resynchronisation dans le store.
- Chrome (dev, faux serveur Ollama) : générer, modifier avec le prénom, tout valider → `ready`,
  recharger ; coupure en plein flux sans perte des lignes reçues.

## Hors périmètre

Choix du modèle, historique au-delà de 3 versions, édition riche, mode jeu (sprint 5).
