# Sprint 5a – Mode maître du jeu (design)

Validé avec l'utilisateur le 18/10/2026. La PWA hors ligne fait l'objet d'une seconde PR (sprint 5b).

## Objectif

Le parent mène la partie sur son appareil, sans réseau : il lit l'énigme, donne des indices,
vérifie la réponse et passe à l'étape suivante. La partie reprend où elle s'était arrêtée.

## Décisions

- **Indices** : aucun délai, le parent dévoile l'indice suivant quand il veut (3 au plus par étape).
- **Barrière parentale** : « Quitter » demande un appui long de 3 secondes avec une jauge.
- **Affichage** : énigme en grand ; réponse et cachette masquées derrière « Voir la réponse »,
  masquées de nouveau à chaque changement d'étape.
- **Accès** : seulement si la chasse est `ready` ; sinon explication et lien vers l'histoire.

## Domaine (`domain/playRules.ts`, pur)

- `startSession(huntId, now)` : étape 0, aucun indice.
- `revealNextHint(session, stepId, now)` : niveau suivant (3 au plus), `lastHintRevealedAt` mis à jour.
- `goToStep(session, index, stepCount)` : borné à `[0, stepCount - 1]`.
- `finishSession(session, now)`.
- `heroAddress(hunt, catalog)` déplacé dans `domain/heroToken.ts` (partagé par Histoire et Jeu).

Chaque fonction renvoie le même objet si rien ne change.

## Store (`state/playSessionStore.ts`)

`load(huntId)`, `start`, `revealHint(stepId)`, `next`, `previous`, `finish`.
Chaque commande enregistre aussitôt la session (`huntRepository.savePlaySession`) ;
un échec d'enregistrement est affiché, la progression reste en mémoire.

## Écran (`features/play/`)

- Accueil : titre et introduction à lire ; « Commencer », ou « Reprendre à l'étape n » et « Recommencer ».
- Étape : « Étape n / N », énigme, indices dévoilés, « Donner l'indice k », « Voir la réponse »,
  « Trouvé ! Étape suivante », « Étape précédente ». Dernière étape : « Trésor trouvé ! ».
- Fin : conclusion, « Rejouer ».
- Écran maintenu allumé (`expo-keep-awake`, Wake Lock sur le Web).
- `ui/HoldButton` : appui long de 3 s avec jauge, relâcher annule.

## Tests

- Unitaires : `playRules`, store avec dépôt simulé.
- Chrome (dev) : commencer, indice, réponse, étape suivante, rechargement → reprise, fin, quitter par appui long.

## Hors périmètre

Service worker, bannière de mise à jour, aide à l'installation (sprint 5b) ; délai entre indices ;
plusieurs parties simultanées.
