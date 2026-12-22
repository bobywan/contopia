import Storage from "expo-sqlite/kv-store";
import { type Appearance, appearanceSchema } from "@/domain/appearance";

const KEY = "contopia.appearance";

/** Synchronous, so the first render already has the right mode. */
export function loadAppearance(): Appearance {
  try {
    return appearanceSchema.parse(Storage.getItemSync(KEY));
  } catch {
    return "system";
  }
}

export function saveAppearance(appearance: Appearance): void {
  try {
    Storage.setItemSync(KEY, appearance);
  } catch (error) {
    // The choice still applies until the app is closed.
    console.warn("appearance not saved", error);
  }
}
