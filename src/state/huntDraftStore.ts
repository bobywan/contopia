import { randomUUID } from "expo-crypto";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { createHunt } from "@/domain/hunt";
import { selectSetupOption as applySetupOption } from "@/domain/setupRules";
import { moveStep as applyMoveStep, markStoryStale, refreshHuntStatus } from "@/domain/storyRules";
import type {
  AgeBand,
  CatalogCategory,
  CatalogOption,
  Hunt,
  Id,
  SetupChoice,
  Tone,
} from "@/domain/types";
import { huntRepository } from "@/services/persistence/huntRepository";
import { HuntDocumentError, type HuntDocumentErrorCode } from "@/services/persistence/types";

export type SaveState = "saved" | "pending" | "error";

type HuntDraftState = {
  hunt: Hunt | null;
  loadState: "idle" | "loading" | "ready" | "notFound" | "error";
  loadError: HuntDocumentErrorCode | null;
  /** Bumped by every edit command; autosave persists on change. */
  revision: number;
  saveState: SaveState;
};

type HuntDraftCommands = {
  createDraft: () => Promise<Id>;
  openHunt: (id: Id) => Promise<void>;
  closeHunt: () => void;
  selectSetupOption: (
    category: CatalogCategory,
    choice: SetupChoice,
    catalog: readonly CatalogOption[],
  ) => void;
  setTone: (tone: Tone) => void;
  setAgeBand: (ageBand: AgeBand) => void;
  moveStep: (from: number, to: number) => void;
  setSaveState: (saveState: SaveState) => void;
};

const now = () => new Date().toISOString();

export const useHuntDraft = create<HuntDraftState & HuntDraftCommands>()(
  immer((set, get) => {
    /** Applies a domain command to the open hunt; setup edits make existing story text stale. */
    const edit = (update: (hunt: Hunt, at: string) => Hunt, setupChanged = false) => {
      const current = get().hunt;
      if (!current) return;
      const at = now();
      let next = update(current, at);
      if (next === current) return;
      if (setupChanged && next.story) {
        next = { ...next, story: markStoryStale(next.story, "setupChanged", at) };
      }
      next = refreshHuntStatus({ ...next, updatedAt: at });
      set((state) => {
        state.hunt = next;
        state.revision += 1;
        state.saveState = "pending";
      });
    };

    return {
      hunt: null,
      loadState: "idle",
      loadError: null,
      revision: 0,
      saveState: "saved",

      async createDraft() {
        const hunt = createHunt(randomUUID(), now());
        await huntRepository.save(hunt);
        set((state) => {
          state.hunt = hunt;
          state.loadState = "ready";
          state.loadError = null;
          state.saveState = "saved";
        });
        return hunt.id;
      },

      async openHunt(id) {
        if (get().hunt?.id === id) return;
        set((state) => {
          state.hunt = null;
          state.loadState = "loading";
          state.loadError = null;
        });
        try {
          const hunt = await huntRepository.get(id);
          set((state) => {
            state.hunt = hunt;
            state.loadState = hunt ? "ready" : "notFound";
            state.saveState = "saved";
          });
        } catch (error) {
          console.error("openHunt failed", error);
          set((state) => {
            state.loadState = "error";
            state.loadError = error instanceof HuntDocumentError ? error.code : "unreadable";
          });
        }
      },

      /** Pending edits are flushed by autosave when the open hunt changes. */
      closeHunt() {
        set((state) => {
          state.hunt = null;
          state.loadState = "idle";
        });
      },

      selectSetupOption(category, choice, catalog) {
        edit(
          (hunt) => ({ ...hunt, setup: applySetupOption(hunt.setup, category, choice, catalog) }),
          true,
        );
      },

      setTone(tone) {
        edit(
          (hunt) => (hunt.setup.tone === tone ? hunt : { ...hunt, setup: { ...hunt.setup, tone } }),
          true,
        );
      },

      setAgeBand(ageBand) {
        edit(
          (hunt) =>
            hunt.setup.ageBand === ageBand ? hunt : { ...hunt, setup: { ...hunt.setup, ageBand } },
          true,
        );
      },

      moveStep(from, to) {
        edit((hunt, at) => applyMoveStep(hunt, from, to, at));
      },

      setSaveState(saveState) {
        set((state) => {
          state.saveState = saveState;
        });
      },
    };
  }),
);
