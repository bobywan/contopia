import type { SetupChoice } from "@/domain/types";
import { fr } from "./fr";

const short: Record<string, string> = fr.universeShort;

/** Name of the universe for the narrow headers; a custom one keeps the parent's words. */
export function universeShortName(theme: SetupChoice | null): string | undefined {
  if (!theme) return undefined;
  return theme.kind === "custom" ? theme.label : short[theme.optionId];
}
