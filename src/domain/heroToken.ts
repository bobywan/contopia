import { type CatalogOption, HERO_TOKEN, type Hunt } from "./types";

/** How the story addresses the child without a first name: the role they play, if known. */
export function heroAddress(hunt: Hunt, catalog: readonly CatalogOption[]): string | null {
  const character = hunt.setup.character;
  if (!character) return null;
  if (character.kind === "custom") return character.label;
  return catalog.find((o) => o.id === character.optionId)?.defaultAddress ?? null;
}

const HERO_PATTERN = /\[\[\s*hero\s*\]\]/gi;

/** Ignores case, accents, and which apostrophe, hyphen or space is typed ("Anne-Lise", "anne lise"). */
export const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/[\p{Pd}\s]/gu, " ")
    .toLowerCase();
const isLetter = (char: string | undefined) => char !== undefined && /\p{L}/u.test(char);

/**
 * Inverse of substituteHero for parent edits: every whole-word occurrence of the first name
 * (case and accents ignored) becomes the hero token, so the name never reaches the model.
 */
export function retokenizeHero(text: string, firstName: string | null): string {
  const name = [...fold(firstName?.trim().normalize("NFC") ?? "")];
  if (name.length < 2) return text;
  const chars = [...text.normalize("NFC")];
  let out = "";
  for (let i = 0; i < chars.length; i += 1) {
    const candidate = chars.slice(i, i + name.length);
    const matches =
      candidate.length === name.length &&
      candidate.every((char, k) => fold(char) === name[k]) &&
      !isLetter(chars[i - 1]) &&
      !isLetter(chars[i + name.length]);
    if (matches) {
      out += HERO_TOKEN;
      i += name.length - 1;
    } else {
      out += chars[i];
    }
  }
  return out;
}

export function containsHeroToken(text: string): boolean {
  return new RegExp(HERO_PATTERN.source, "i").test(text);
}

/**
 * Replaces the hero token (tolerating case and spacing slips from the model) with the child's
 * first name, or with the character's address when no name is given. Capitalised at sentence start.
 */
export function substituteHero(text: string, firstName: string | null, fallback: string): string {
  const name = firstName?.trim() || fallback;
  return text.replace(HERO_PATTERN, (_match, offset: number) => {
    const before = text.slice(0, offset);
    const startsSentence = /(^|[.!?…]\s+|[«"—]\s*)$/.test(before);
    return startsSentence ? name.charAt(0).toUpperCase() + name.slice(1) : name;
  });
}
