import { buildHunt, buildStep, LATER } from "@/test/factories";
import { isStoryReady, markStoryStale, moveStep, refreshHuntStatus } from "./storyRules";
import type { Hunt } from "./types";

function validateAll(hunt: Hunt): Hunt {
  const story = hunt.story;
  if (!story) throw new Error("factory");
  const validated = <T extends { status: string }>(b: T) => ({
    ...b,
    status: "validated" as const,
  });
  return {
    ...hunt,
    story: {
      ...story,
      title: validated(story.title),
      pitch: validated(story.pitch),
      steps: story.steps.map(validated),
      conclusion: validated(story.conclusion),
    },
  };
}

describe("moveStep", () => {
  it("moves the stop with its step and marks only moved steps stale", () => {
    const hunt = buildHunt(4, true);
    const moved = moveStep(hunt, 0, 2, LATER);
    expect(moved.route).toEqual(["spot-2", "spot-3", "spot-1", "spot-4"]);
    expect(moved.story?.steps.map((s) => s.targetSpotId)).toEqual(moved.route);
    expect(moved.story?.steps.map((s) => s.status)).toEqual([
      "stale",
      "stale",
      "stale",
      "generated",
    ]);
    expect(moved.story?.steps[0]?.staleReason).toBe("reordered");
    expect(moved.updatedAt).toBe(LATER);
  });

  it("never moves the treasure nor puts a stop after it", () => {
    const hunt = buildHunt(4, true);
    expect(moveStep(hunt, 3, 0, LATER)).toBe(hunt);
    expect(moveStep(hunt, 0, 3, LATER)).toBe(hunt);
  });

  it("keeps pending steps pending and leaves the input untouched", () => {
    const hunt = buildHunt(3, true);
    const story = hunt.story;
    if (!story) throw new Error("factory");
    const withPending = {
      ...hunt,
      story: {
        ...story,
        steps: [buildStep("spot-1", { status: "pending" }), ...story.steps.slice(1)],
      },
    };
    const before = structuredClone(withPending);
    const moved = moveStep(withPending, 0, 1, LATER);
    expect(moved.story?.steps[1]?.status).toBe("pending");
    expect(withPending).toEqual(before);
  });

  it("reorders the route alone before any story exists", () => {
    expect(moveStep(buildHunt(3), 1, 0, LATER).route).toEqual(["spot-2", "spot-1", "spot-3"]);
  });
});

describe("readiness", () => {
  it("requires every block validated", () => {
    const hunt = buildHunt(3, true);
    expect(isStoryReady(hunt.story)).toBe(false);
    expect(isStoryReady(validateAll(hunt).story)).toBe(true);
    expect(isStoryReady(null)).toBe(false);
  });

  it("sets the hunt ready, then back to draft once the story is stale", () => {
    const ready = refreshHuntStatus(validateAll(buildHunt(3, true)));
    expect(ready.status).toBe("ready");
    const story = ready.story;
    if (!story) throw new Error("factory");
    const stale = { ...ready, story: markStoryStale(story, "setupChanged", LATER) };
    expect(refreshHuntStatus(stale).status).toBe("draft");
  });

  it("stays draft when steps no longer match the route", () => {
    const hunt = validateAll(buildHunt(3, true));
    expect(refreshHuntStatus({ ...hunt, route: ["spot-2", "spot-1", "spot-3"] }).status).toBe(
      "draft",
    );
  });
});
