import { buildHunt } from "@/test/factories";
import { BUILDER_STEPS, completedStepCount, stepIndexOf, stepStates } from "./builderSteps";
import { createHunt } from "./hunt";

describe("builder steps", () => {
  it("maps a route segment to its step, or -1", () => {
    expect(BUILDER_STEPS).toHaveLength(5);
    expect(stepIndexOf("setup")).toBe(0);
    expect(stepIndexOf("play")).toBe(4);
    expect(stepIndexOf("nope")).toBe(-1);
    expect(stepIndexOf(undefined)).toBe(-1);
  });

  it("counts the finished steps in order: setup, house, story", () => {
    expect(completedStepCount(createHunt("h", "2026-10-18T10:00:00.000Z"))).toBe(0);
    expect(completedStepCount(buildHunt(3))).toBe(2);
    expect(completedStepCount({ ...buildHunt(3), status: "ready" })).toBe(3);
  });

  it("stops at the first unfinished step", () => {
    const hunt = buildHunt(3);
    const noTone = { ...hunt, setup: { ...hunt.setup, tone: null } };
    expect(completedStepCount({ ...noTone, status: "ready" })).toBe(0);
    expect(completedStepCount({ ...hunt, route: [], status: "ready" })).toBe(1);
  });

  it("marks finished steps done, the open one current, the rest todo", () => {
    expect(stepStates(1, 3)).toEqual(["done", "current", "done", "todo", "todo"]);
    expect(stepStates(0, 0)).toEqual(["current", "todo", "todo", "todo", "todo"]);
  });

  it("keeps an unfinished step before the current one reachable, not done", () => {
    expect(stepStates(2, 0)).toEqual(["revisit", "revisit", "current", "todo", "todo"]);
    expect(stepStates(4, 3)).toEqual(["done", "done", "done", "revisit", "current"]);
  });
});
