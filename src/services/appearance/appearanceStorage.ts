import { type Appearance, appearanceSchema } from "@/domain/appearance";

const KEY = "contopia.appearance";

/** Synchronous, so the first render already has the right mode. */
export function loadAppearance(): Appearance {
  try {
    return appearanceSchema.parse(localStorage.getItem(KEY));
  } catch {
    return "system";
  }
}

export function saveAppearance(appearance: Appearance): void {
  try {
    localStorage.setItem(KEY, appearance);
  } catch (error) {
    // The choice still applies until the app is closed.
    console.warn("appearance not saved", error);
  }
}
