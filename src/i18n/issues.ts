import type { Issue, IssueCode } from "@/domain/types";

type Params = Issue["params"];

const MESSAGES: Record<IssueCode, (p: Params) => string> = {
  "setup.missing": () => "Choix manquant.",
  "setup.unknownOption": () => "Ce choix n’existe plus, choisis-en un autre.",
  "route.empty": () => "Ajoute des cachettes au parcours.",
  "route.tooShort": (p) =>
    `Il faut au moins ${p.min} étapes pour cet âge (actuellement ${p.count}).`,
  "route.tooLong": (p) => `Pas plus de ${p.max} étapes pour cet âge (actuellement ${p.count}).`,
  "route.unknownSpot": () => "Une étape pointe vers une cachette supprimée.",
  "route.duplicateSpot": () => "Une cachette apparaît deux fois dans le parcours.",
  "route.noTreasure": () => "Choisis la cachette du trésor.",
  "route.treasureNotLast": () => "Le trésor doit être la dernière étape.",
  "privacy.email": () => "Ce texte semble contenir une adresse e-mail.",
  "privacy.phone": () => "Ce texte semble contenir un numéro de téléphone.",
  "privacy.postalAddress": () => "Ce texte semble contenir une adresse postale.",
  "privacy.postalCode": () => "Ce texte semble contenir un code postal.",
  "privacy.firstName": () =>
    "Ce texte contient le prénom de l’enfant : il ne doit pas être envoyé à l’IA.",
  "content.empty": () => "Texte vide.",
  "content.tooLong": (p) => `Texte trop long : ${p.count} mots pour ${p.max} maximum.`,
  "content.kindNotAllowed": () => "Ce type d’énigme est trop difficile pour cet âge.",
  "content.hintOrder": () => "Les indices ne sont pas dans l’ordre.",
  "content.answerInRiddle": () => "L’énigme donne directement la cachette.",
  "content.markup": () => "Le texte contient une mise en forme parasite.",
  "content.unknownPlaceholder": () => "Le texte contient un marqueur inconnu.",
};

export function describeIssue(issue: Issue): string {
  return MESSAGES[issue.code](issue.params);
}
