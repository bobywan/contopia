import { validateRoute } from "./routeRules";
import { isSetupComplete } from "./setupRules";
import type { Hunt } from "./types";

/** The five steps of the hunt builder, in order; each is a route segment under `hunt/[huntId]`. */
export const BUILDER_STEPS = ["setup", "map", "story", "print", "play"] as const;
export type BuilderStep = (typeof BUILDER_STEPS)[number];
export type StepState = "done" | "current" | "todo";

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

/** Steps before the current one count as done even when the data is not complete. */
export function stepStates(current: number, completed: number): StepState[] {
  return BUILDER_STEPS.map((_, i) =>
    i === current ? "current" : i < Math.max(completed, current) ? "done" : "todo",
  );
}
