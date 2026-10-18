import type { Tone } from "@/domain/types";

const TONE: Record<Tone, string> = {
  adventure:
    "Ton aventure : élan, courage, découverte. Verbes d'action, rythme enlevé, le compagnon pousse à avancer.",
  humor:
    "Ton humour : situations absurdes et tendres, jeux de sons, compagnon gaffeur. L'humour ne se moque jamais de l'enfant.",
  mystery: "Ton mystère : chuchotements, secrets, indices à recouper. On intrigue sans effrayer.",
};

export function buildToneGuidelines(tone: Tone): string {
  return TONE[tone];
}
