import { randomUUID } from "expo-crypto";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import * as map from "@/domain/houseMapRules";
import { createHunt } from "@/domain/hunt";
import { selectSetupOption as applySetupOption } from "@/domain/setupRules";
import type { BlockRef, BlockUpdate } from "@/domain/storyEdits";
import * as storyEdits from "@/domain/storyEdits";
import { moveStep as applyMoveStep, markStoryStale, refreshHuntStatus } from "@/domain/storyRules";
import type {
  AgeBand,
  CatalogCategory,
  GenerationMeta,
  Hunt,
  Id,
  SetupChoice,
  SpotLocation,
  StaleReason,
  Terrain,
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
  selectSetupOption: (category: CatalogCategory, choice: SetupChoice) => void;
  setTone: (tone: Tone) => void;
  setAgeBand: (ageBand: AgeBand) => void;
  setChildFirstName: (firstName: string) => void;
  setTerrain: (terrain: Terrain) => void;
  addZone: (label: string, location: SpotLocation, presetId: Id | null) => void;
  renameZone: (zoneId: Id, label: string) => void;
  removeZone: (zoneId: Id) => void;
  addHidingSpot: (
    zoneId: Id,
    label: string,
    presetId: Id | null,
    pictogramId: string | null,
  ) => void;
  renameHidingSpot: (spotId: Id, label: string) => void;
  removeHidingSpot: (spotId: Id) => void;
  setTreasure: (spotId: Id) => void;
  addRouteStop: (spotId: Id) => void;
  removeRouteStop: (spotId: Id) => void;
  moveStep: (from: number, to: number) => void;
  startStory: (generation: GenerationMeta | null) => void;
  /** One call per validated model line. `force` is an explicit regenerate of that block. */
  applyGenerated: (update: BlockUpdate, force?: boolean) => void;
  editBlock: (update: BlockUpdate) => void;
  validateBlock: (ref: BlockRef) => void;
  validateAll: () => void;
  restorePrevious: (ref: BlockRef) => void;
  markFailed: (ref: BlockRef, reason: string) => void;
  setSaveState: (saveState: SaveState) => void;
};

const now = () => new Date().toISOString();

export const useHuntDraft = create<HuntDraftState & HuntDraftCommands>()(
  immer((set, get) => {
    /** Applies a domain command to the open hunt; edits that change the model input make story text stale. */
    const edit = (update: (hunt: Hunt, at: string) => Hunt, staleReason: StaleReason | null) => {
      const current = get().hunt;
      if (!current) return;
      const at = now();
      let next = update(current, at);
      if (next === current) return;
      next = storyEdits.syncStepsWithRoute(next, at);
      if (staleReason && next.story) {
        next = { ...next, story: markStoryStale(next.story, staleReason, at) };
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

      selectSetupOption(category, choice) {
        edit(
          (hunt) => ({
            ...hunt,
            setup: applySetupOption(hunt.setup, category, choice, SETUP_CATALOG),
          }),
          "setupChanged",
        );
      },

      setTone(tone) {
        edit(
          (hunt) => (hunt.setup.tone === tone ? hunt : { ...hunt, setup: { ...hunt.setup, tone } }),
          "setupChanged",
        );
      },

      setAgeBand(ageBand) {
        edit(
          (hunt) =>
            hunt.setup.ageBand === ageBand ? hunt : { ...hunt, setup: { ...hunt.setup, ageBand } },
          "setupChanged",
        );
      },

      setChildFirstName(firstName) {
        const value = firstName.trim() || null;
        edit(
          (hunt) =>
            hunt.child.firstName === value ? hunt : { ...hunt, child: { firstName: value } },
          null,
        );
      },

      setTerrain(terrain) {
        edit((hunt) => map.setTerrain(hunt, terrain), "setupChanged");
      },

      addZone(label, location, presetId) {
        edit((hunt) => map.addZone(hunt, { id: randomUUID(), label, location, presetId }), null);
      },

      renameZone(zoneId, label) {
        edit((hunt) => map.renameZone(hunt, zoneId, label), "routeChanged");
      },

      removeZone(zoneId) {
        edit((hunt) => map.removeZone(hunt, zoneId), "routeChanged");
      },

      addHidingSpot(zoneId, label, presetId, pictogramId) {
        edit(
          (hunt) =>
            map.addHidingSpot(hunt, {
              id: randomUUID(),
              zoneId,
              label,
              presetId,
              pictogramId,
              parentNote: null,
            }),
          null,
        );
      },

      renameHidingSpot(spotId, label) {
        edit((hunt) => map.renameHidingSpot(hunt, spotId, label), "routeChanged");
      },

      removeHidingSpot(spotId) {
        edit((hunt) => map.removeHidingSpot(hunt, spotId), "routeChanged");
      },

      setTreasure(spotId) {
        edit((hunt) => map.setTreasure(hunt, spotId), "routeChanged");
      },

      // Route resync marks only the steps whose position changed; other texts stay valid.
      addRouteStop(spotId) {
        edit((hunt) => map.addRouteStop(hunt, spotId), null);
      },

      removeRouteStop(spotId) {
        edit((hunt) => map.removeRouteStop(hunt, spotId), null);
      },

      moveStep(from, to) {
        edit((hunt, at) => applyMoveStep(hunt, from, to, at), null);
      },

      startStory(generation) {
        edit((hunt, at) => storyEdits.startStory(hunt, generation, at), null);
      },

      applyGenerated(update, force = false) {
        edit((hunt, at) => storyEdits.applyGenerated(hunt, update, at, { force }), null);
      },

      editBlock(update) {
        edit((hunt, at) => storyEdits.editBlock(hunt, update, hunt.child.firstName, at), null);
      },

      validateBlock(ref) {
        edit((hunt, at) => storyEdits.validateBlock(hunt, ref, at), null);
      },

      validateAll() {
        edit((hunt, at) => storyEdits.validateAll(hunt, at), null);
      },

      restorePrevious(ref) {
        edit((hunt, at) => storyEdits.restorePrevious(hunt, ref, at), null);
      },

      markFailed(ref, reason) {
        edit((hunt, at) => storyEdits.markFailed(hunt, ref, reason, at), null);
      },

      setSaveState(saveState) {
        set((state) => {
          state.saveState = saveState;
        });
      },
    };
  }),
);
