# Sprint 6a – Kit imprimable (design)

Validé avec l'utilisateur le 18/10/2026. La finition et la bêta font l'objet d'une seconde PR (6b).

## Décisions

- Cartes A6 (105 × 148 mm), 4 par page A4, recto seul, traits de coupe en pointillés.
- Numéro d'étape discret dans un coin de chaque carte ; jamais de réponse ni d'indice sur une carte.
- Polices système (comme l'application) : pas d'intégration de police.
- Kit réservé à une chasse `ready`.

## Rendu (`services/print/renderPrintKit.ts`, pur)

`renderPrintKit(hunt, catalog, parts): string` renvoie un document HTML complet :
CSS en ligne, SVG en ligne, `@page { size: A4; margin: 0 }`, unités mm, `break-inside: avoid`,
aucune URL externe. `[[HERO]]` est remplacé avant le rendu ; tout texte est échappé.

Parties (cochées par le parent) :

- `cards` : une carte par étape (bandeau titre, énigme, numéro).
- `roadmap` : introduction, puis pour chaque carte où la poser (carte 1 remise à l'enfant,
  carte i cachée à `route[i-1]`), vers quoi elle mène (réponse), ses 3 indices ; conclusion.
- `diploma` : « Bravo [prénom ou rôle] ! », quête, ligne de date.
- `alignment` : carré de 100 mm et règle (décochée par défaut).

## Impression

- Web (`printer.ts`) : iframe cachée (`srcdoc`) puis `print()` ; consignes : échelle 100 %, sans en-têtes ni pieds de page.
- Mobile (`printer.native.ts`) : `expo-print` (`printAsync`) et « Partager le PDF » (`printToFileAsync` + `expo-sharing`).

## Écran (`features/print/PrintScreen`)

Chasse non prête → lien vers l'histoire. Cases à cocher des 4 parties, résumé
(« 3 cartes sur 1 page »), « Imprimer », « Partager le PDF » (mobile), consignes d'impression.

## Tests

- Unitaires : instantané du rendu, aucune réponse ni indice dans les cartes, placement des cartes,
  prénom substitué, texte échappé, nombre de pages de cartes.
- Chrome (build de production) : PDF du kit généré par le navigateur, CSP respectée, aucun appel réseau.
- À faire par l'utilisateur : rendu iOS/Android et impression réelle.

## Hors périmètre

Recto-verso, illustrations par thème, choix du format de carte.
