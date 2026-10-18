import type {
  CatalogCategory,
  CatalogOption,
  CompletedSetupChoices,
  Issue,
  SetupChoice,
  SetupChoices,
} from "./types";

const SETUP_KEYS = ["theme", "character", "companion", "quest", "tone", "ageBand"] as const;
const THEME_DEPENDENT: readonly CatalogCategory[] = ["character", "companion", "quest"];

/** A custom theme only accepts options compatible with every theme. */
export function isOptionCompatible(option: CatalogOption, theme: SetupChoice | null): boolean {
  if (option.compatibleThemeIds.length === 0 || theme === null) return true;
  return theme.kind === "catalog" && option.compatibleThemeIds.includes(theme.optionId);
}

/** Sets a catalog-category choice; changing the theme drops incompatible catalog choices downstream. */
export function selectSetupOption(
  setup: SetupChoices,
  category: CatalogCategory,
  choice: SetupChoice,
  catalog: readonly CatalogOption[],
): SetupChoices {
  const next: SetupChoices = { ...setup, [category]: choice };
  if (category !== "theme") return next;

  for (const dependent of THEME_DEPENDENT) {
    const current = next[dependent];
    if (current?.kind !== "catalog") continue;
    const option = catalog.find((o) => o.id === current.optionId);
    if (!option || !isOptionCompatible(option, choice)) next[dependent] = null;
  }
  return next;
}

export function validateSetup(setup: SetupChoices): Issue[] {
  return SETUP_KEYS.filter((key) => setup[key] === null).map((key) => ({
    code: "setup.missing",
    path: ["setup", key],
    params: {},
  }));
}

export function isSetupComplete(setup: SetupChoices): setup is CompletedSetupChoices {
  return SETUP_KEYS.every((key) => setup[key] !== null);
}
