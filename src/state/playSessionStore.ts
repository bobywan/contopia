import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { finishSession, goToStep, revealNextHint, startSession } from "@/domain/playRules";
import type { Id, PlaySession } from "@/domain/types";
import { huntRepository } from "@/services/persistence/huntRepository";

type PlaySessionState = {
  session: PlaySession | null;
  /** Hunt whose session has been read; null until `load` resolves. */
  loadedHuntId: Id | null;
  saveFailed: boolean;
};

type PlaySessionCommands = {
  load: (huntId: Id) => Promise<void>;
  start: (huntId: Id) => void;
  revealHint: (stepId: Id) => void;
  next: (stepCount: number) => void;
  previous: (stepCount: number) => void;
  finish: () => void;
};

const now = () => new Date().toISOString();

export const usePlaySession = create<PlaySessionState & PlaySessionCommands>()(
  immer((set, get) => {
    // Saves are chained so an older write never lands after a newer one.
    let saving: Promise<void> = Promise.resolve();
    const persist = (session: PlaySession) => {
      saving = saving
        .then(() => huntRepository.savePlaySession(session))
        .then(
          () => set({ saveFailed: false }),
          (error: unknown) => {
            console.error("savePlaySession failed", error);
            set({ saveFailed: true });
          },
        );
    };
    /** Every game action is saved at once so the game resumes after the app is closed. */
    const commit = (update: (session: PlaySession, at: string) => PlaySession) => {
      const current = get().session;
      if (!current) return;
      const next = update(current, now());
      if (next === current) return;
      set({ session: next });
      persist(next);
    };

    return {
      session: null,
      loadedHuntId: null,
      saveFailed: false,

      async load(huntId) {
        if (get().loadedHuntId === huntId) return;
        set((state) => {
          state.session = null;
          state.loadedHuntId = null;
        });
        let session: PlaySession | null = null;
        try {
          session = await huntRepository.getPlaySession(huntId);
        } catch (error) {
          // ponytail: an unreadable session only loses the game progress; the parent restarts.
          console.error("getPlaySession failed", error);
        }
        set((state) => {
          state.session = session;
          state.loadedHuntId = huntId;
        });
      },

      start(huntId) {
        const session = startSession(huntId, now());
        set((state) => {
          state.session = session;
          state.loadedHuntId = huntId;
        });
        persist(session);
      },

      revealHint(stepId) {
        commit((session, at) => revealNextHint(session, stepId, at));
      },

      next(stepCount) {
        commit((session) => goToStep(session, session.currentStepIndex + 1, stepCount));
      },

      previous(stepCount) {
        commit((session) => goToStep(session, session.currentStepIndex - 1, stepCount));
      },

      finish() {
        commit((session, at) => finishSession(session, at));
      },
    };
  }),
);
