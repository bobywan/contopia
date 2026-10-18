import { AppState } from "react-native";
import type { Hunt } from "@/domain/types";
import { huntRepository } from "@/services/persistence/huntRepository";
import { useHuntDraft } from "./huntDraftStore";

/**
 * Persists the open hunt after each edit (debounced), and immediately when the app goes to the
 * background or another hunt replaces it. Returns a stop function that flushes first.
 */
export function startAutosave(delayMs = 500): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: Hunt | null = null;

  const save = async (hunt: Hunt) => {
    const isCurrent = () => useHuntDraft.getState().hunt === hunt;
    try {
      await huntRepository.save(hunt);
      if (isCurrent()) useHuntDraft.getState().setSaveState("saved");
    } catch (error) {
      console.error("autosave failed", error);
      if (isCurrent()) useHuntDraft.getState().setSaveState("error");
    }
  };

  const flush = async () => {
    clearTimeout(timer);
    timer = undefined;
    const hunt = pending;
    pending = null;
    if (hunt) await save(hunt);
  };

  const unsubscribe = useHuntDraft.subscribe((state, prev) => {
    if (state.revision !== prev.revision && state.hunt) {
      pending = state.hunt;
      clearTimeout(timer);
      timer = setTimeout(() => void flush(), delayMs);
    }
    if (prev.hunt && state.hunt?.id !== prev.hunt.id) void flush();
  });

  const appState = AppState.addEventListener("change", (next) => {
    if (next !== "active") void flush();
  });

  return () => {
    unsubscribe();
    appState.remove();
    void flush();
  };
}
