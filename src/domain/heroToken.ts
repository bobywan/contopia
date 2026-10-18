const HERO_PATTERN = /\[\[\s*hero\s*\]\]/gi;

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
