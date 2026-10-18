import { useCallback, useEffect, useRef, useState } from "react";
import { AGE_PROFILES } from "@/domain/ageProfiles";
import type { AgeBand, StoryContext, StoryContextSpot } from "@/domain/types";
import { loadActiveProvider } from "@/services/ai/credentials";
import { storyService } from "@/services/ai/storyService";
import { LlmError, type LlmErrorCode, type ModelLine } from "@/services/ai/types";

const SAMPLE_SPOTS: readonly [string, string][] = [
  ["Salon", "Sous un coussin du canapé"],
  ["Cuisine", "Derrière la corbeille à fruits"],
  ["Chambre", "Sous l’oreiller"],
  ["Salle de bain", "Dans le panier à linge"],
  ["Entrée", "Dans une botte"],
  ["Bureau", "Entre deux livres"],
  ["Salle à manger", "Sous la nappe"],
  ["Salon", "Derrière le rideau"],
];

/** Fixed dev sample: no hunt data involved. */
function sampleContext(ageBand: AgeBand): StoryContext {
  const count = AGE_PROFILES[ageBand].minSteps;
  const route = SAMPLE_SPOTS.slice(0, count).map(
    ([zoneLabel, hidingSpotLabel], index): StoryContextSpot => ({
      position: index + 1,
      zoneLabel,
      hidingSpotLabel,
      location: "indoor",
      isTreasure: index === count - 1,
    }),
  );
  return {
    theme: "Pirates",
    character: "Moussaillon",
    companion: "Perroquet bavard",
    quest: "Retrouver le coffre du capitaine",
    tone: "adventure",
    ageBand,
    terrain: "indoor",
    route,
  };
}

export interface GenerationTestState {
  lines: ModelLine[];
  rejected: string[];
  missing: number[];
  firstLineMs: number | null;
  totalMs: number | null;
  running: boolean;
  error: LlmErrorCode | null;
}

const INITIAL: GenerationTestState = {
  lines: [],
  rejected: [],
  missing: [],
  firstLineMs: null,
  totalMs: null,
  running: false,
  error: null,
};

export function useStoryGenerationTest() {
  const [state, setState] = useState<GenerationTestState>(INITIAL);
  const controllerRef = useRef<AbortController | null>(null);
  const stop = useCallback(() => controllerRef.current?.abort(), []);
  useEffect(() => stop, [stop]);

  const start = useCallback(async (ageBand: AgeBand) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const startedAt = Date.now();
    setState({ ...INITIAL, running: true });
    try {
      const provider = await loadActiveProvider();
      if (!provider) throw new LlmError({ code: "missingApiKey", providerId: "gemini" });
      const events = storyService.generateStory({
        context: sampleContext(ageBand),
        provider,
        signal: controller.signal,
      });
      for await (const event of events) {
        setState((s) => {
          if (event.type === "line") {
            return {
              ...s,
              lines: [...s.lines, event.line],
              firstLineMs: s.firstLineMs ?? Date.now() - startedAt,
            };
          }
          if (event.type === "lineRejected") {
            return { ...s, rejected: [...s.rejected, event.issues.join(", ")] };
          }
          if (event.type === "completed") return { ...s, missing: event.missingPositions };
          return s;
        });
      }
      setState((s) => ({ ...s, running: false, totalMs: Date.now() - startedAt }));
    } catch (error) {
      const code = error instanceof LlmError ? error.detail.code : "unknown";
      setState((s) => ({ ...s, running: false, error: code }));
    }
  }, []);

  return { state, start, stop };
}
