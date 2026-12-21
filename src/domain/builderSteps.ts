import { validateRoute } from "./routeRules";
import { isSetupComplete } from "./setupRules";
import type { Hunt } from "./types";

/** The five steps of the hunt builder, in order; each is a route segment under `hunt/[huntId]`. */
export const BUILDER_STEPS = ["setup", "map", "story", "print", "play"] as const;
/** `revisit`: before the current step but not finished; reachable, never shown as done. */
export type StepState = "done" | "current" | "revisit" | "todo";

export function stepIndexOf(segment: string | undefined): number {
  return BUILDER_STEPS.findIndex((step) => step === segment);
}

/** How many of the first three steps are finished (setup, house map, story), counted in order. */
export function completedStepCount(hunt: Hunt): number {
  const done = [
    isSetupComplete(hunt.setup),
    validateRoute(hunt).length === 0,
    hunt.status === "ready",
  ];
  const firstOpen = done.indexOf(false);
  return firstOpen === -1 ? done.length : firstOpen;
}

/** Done only when the data says so; unfinished steps before the current one stay reachable. */
export function stepStates(current: number, completed: number): StepState[] {
  return BUILDER_STEPS.map((_, i) =>
    i === current ? "current" : i < completed ? "done" : i < current ? "revisit" : "todo",
  );
}
