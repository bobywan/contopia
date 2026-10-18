import type { AgeProfile, EmotionalIntensity, ReadingMode, RiddleKind } from "@/domain/types";

const READING_MODE: Record<ReadingMode, string> = {
  readAloud:
    "L'enfant ne lit pas encore seul : un adulte lit chaque texte à voix haute. Phrases très courtes, mots du quotidien, une seule idée par phrase, sonorités agréables à l'oral.",
  childReads:
    "L'enfant lit seul. Phrases simples et claires, vocabulaire courant, quelques mots d'aventure expliqués par le contexte.",
};

const INTENSITY: Record<EmotionalIntensity, string> = {
  gentle:
    "Aucune peur, aucun méchant inquiétant. Le problème de la quête est doux et se résout dans la joie. Le compagnon rassure et encourage à chaque étape.",
  moderate:
    "Un léger suspense est possible, avec un adversaire maladroit ou comique plutôt que menaçant. Jamais de danger réel ni de menace envers l'enfant.",
  thrilling:
    "Suspense et mystère bienvenus, rebondissements possibles. Pas d'horreur, pas de violence décrite, pas de mort, pas de menace personnelle envers l'enfant.",
};

const RIDDLE_KIND: Record<RiddleKind, string> = {
  description: "description: on décrit l'objet ou le lieu par ses formes, couleurs, usages",
  rhyme: "rhyme: courte comptine rimée qui fait deviner le lieu",
  question: "question: devinette du type « Je suis… qui suis-je ? »",
  charade: "charade: mon premier, mon second, mon tout",
  wordplay: "wordplay: jeu de mots, homophonie, double sens",
  simpleCipher:
    "simpleCipher: message codé simple (ordre inversé, première lettre de chaque mot), décodable sans matériel",
  deduction: "deduction: petite énigme logique à partir de deux ou trois indices",
};

export function buildAgeGuidelines(profile: AgeProfile): string {
  return [
    READING_MODE[profile.readingMode],
    INTENSITY[profile.emotionalIntensity],
    'Types d\'énigmes autorisés (champ "kind") :',
    ...profile.allowedRiddleKinds.map((kind) => `- ${RIDDLE_KIND[kind]}`),
    "Longueurs maximales en mots :",
    `- titre : ${profile.titleMaxWords}`,
    `- pitch : ${profile.pitchMaxWords}`,
    `- énigme : ${profile.riddleMaxWords}`,
    `- chaque indice : ${profile.hintMaxWords}`,
    `- conclusion : ${profile.conclusionMaxWords}`,
  ].join("\n");
}
