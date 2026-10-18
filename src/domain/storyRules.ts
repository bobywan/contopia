import { validateRoute } from "./routeRules";
import type { ContentMeta, Hunt, IsoDateTime, StaleReason, Story } from "./types";

/** Only content that exists can become stale; pending and failed blocks stay as they are. */
export function markStale<T extends ContentMeta<unknown>>(
  block: T,
  reason: StaleReason,
  now: IsoDateTime,
): T {
  if (block.status === "pending" || block.status === "failed") return block;
  return { ...block, status: "stale", staleReason: reason, updatedAt: now };
}

export function markStoryStale(story: Story, reason: StaleReason, now: IsoDateTime): Story {
  return {
    ...story,
    title: markStale(story.title, reason, now),
    pitch: markStale(story.pitch, reason, now),
    steps: story.steps.map((step) => markStale(step, reason, now)),
    conclusion: markStale(story.conclusion, reason, now),
  };
}

function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}

/**
 * Moves a route stop together with its step. The treasure stays last, so neither the last
 * stop nor the last position can be involved. Every step whose position changed becomes stale.
 */
export function moveStep(hunt: Hunt, from: number, to: number, now: IsoDateTime): Hunt {
  const last = hunt.route.length - 1;
  if (from === to || from < 0 || to < 0 || from >= last || to >= last) return hunt;

  const route = moveItem(hunt.route, from, to);
  if (hunt.story === null) return { ...hunt, route, updatedAt: now };

  const steps = moveItem(hunt.story.steps, from, to).map((step, index) =>
    step.id === hunt.story?.steps[index]?.id ? step : markStale(step, "reordered", now),
  );
  return { ...hunt, route, story: { ...hunt.story, steps }, updatedAt: now };
}

export function isStoryReady(story: Story | null): boolean {
  if (story === null || story.steps.length === 0) return false;
  return [story.title, story.pitch, ...story.steps, story.conclusion].every(
    (block) => block.status === "validated",
  );
}

/** A hunt is ready when every text is validated and the route still matches the steps. */
export function refreshHuntStatus(hunt: Hunt): Hunt {
  const routeMatchesSteps =
    hunt.story !== null &&
    hunt.story.steps.length === hunt.route.length &&
    hunt.story.steps.every((step, i) => step.targetSpotId === hunt.route[i]);
  const ready = isStoryReady(hunt.story) && routeMatchesSteps && validateRoute(hunt).length === 0;
  const status = ready ? "ready" : "draft";
  return status === hunt.status ? hunt : { ...hunt, status };
}
