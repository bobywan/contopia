import { buildHunt } from "@/test/factories";
import { huntSchema } from "./schemas";

describe("huntSchema", () => {
  it("accepts a hunt and round-trips it through JSON unchanged", () => {
    const hunt = buildHunt(4, true);
    expect(huntSchema.parse(JSON.parse(JSON.stringify(hunt)))).toEqual(hunt);
  });

  it("rejects a document from another schema version", () => {
    expect(huntSchema.safeParse({ ...buildHunt(), schemaVersion: 2 }).success).toBe(false);
  });

  it("rejects a step with two hints", () => {
    const hunt = buildHunt(3, true);
    const step = hunt.story?.steps[0];
    if (!step) throw new Error("factory");
    const broken = {
      ...hunt,
      story: { ...hunt.story, steps: [{ ...step, hints: step.hints.slice(0, 2) }] },
    };
    expect(huntSchema.safeParse(broken).success).toBe(false);
  });
});
