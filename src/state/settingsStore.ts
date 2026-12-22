import { create } from "zustand";
import type { Appearance } from "@/domain/appearance";
import { loadAppearance, saveAppearance } from "@/services/appearance/appearanceStorage";

type SettingsState = {
  appearance: Appearance;
  chooseAppearance: (appearance: Appearance) => void;
};

export const useSettings = create<SettingsState>()((set) => ({
  appearance: loadAppearance(),
  chooseAppearance(appearance) {
    set({ appearance });
    saveAppearance(appearance);
  },
}));
