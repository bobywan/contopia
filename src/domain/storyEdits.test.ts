import { buildHunt, buildStepContent, LATER, NOW } from "@/test/factories";
import { removeHidingSpot, removeRouteStop, removeZone, setTreasure } from "./houseMapRules";
import {
  applyGenerated,
  editBlock,
  markFailed,
  restorePrevious,
  startStory,
  syncStepsWithRoute,
  validateAll,
  validateBlock,
  writtenHints,
  writtenStepsLost,
} from "./storyEdits";
import { type Hunt, MAX_CONTENT_VERSIONS, type StepContent, type Story } from "./types";

const GENERATION = {
  providerId: "gemini",
  modelId: "m",
  promptVersion: "story-v1",
  generatedAt: NOW,
};

const story = (hunt: Hunt): Story => {
  if (!hunt.story) throw new Error("story expected");
  return hunt.story;
};

describe("startStory", () => {
  it("creates pending blocks matching the route", () => {
    const started = startStory(buildHunt(3), GENERATION, NOW);
    expect(story(started).title.status).toBe("pending");
    expect(story(started).steps.map((s) => [s.targetSpotId, s.status, s.kind])).toEqual([
      ["spot-1", "pending", "description"],
      ["spot-2", "pending", "description"],
      ["spot-3", "pending", "description"],
    ]);
    expect(story(started).generation).toEqual(GENERATION);
  });

  it("keeps an existing story and only updates the generation", () => {
    const hunt = buildHunt(3, true);
    const started = startStory(hunt, GENERATION, LATER);
    expect(story(started).title).toBe(story(hunt).title);
    expect(story(started).generation).toEqual(GENERATION);
  });
});

describe("story written by hand", () => {
  it("starts without a generation and keeps parent texts when the model fills the rest", () => {
    let hunt = startStory(buildHunt(3), null, NOW);
    expect(story(hunt).generation).toBeNull();
    hunt = editBlock(hunt, { kind: "title", text: "Mon titre" }, null, NOW);
    hunt = startStory(hunt, GENERATION, LATER);
    hunt = applyGenerated(hunt, { kind: "title", text: "Titre IA" }, LATER);
    hunt = applyGenerated(hunt, { kind: "pitch", text: "Texte IA" }, LATER);
    expect(story(hunt).title.text).toBe("Mon titre");
    expect(story(hunt).pitch.text).toBe("Texte IA");
    expect(story(validateAll(hunt, LATER)).title.status).toBe("validated");
  });
});

describe("writtenHints", () => {
  it("skips the hints left empty", () => {
    const [step] = story(startStory(buildHunt(3), null, NOW)).steps;
    if (!step) throw new Error("step expected");
    expect(writtenHints(step)).toEqual([]);
    const [first, second, third] = step.hints;
    const hints: typeof step.hints = [
      first,
      { ...second, text: "Sous le lit" },
      { ...third, text: " " },
    ];
    expect(writtenHints({ ...step, hints })).toEqual(["Sous le lit"]);
  });
});

describe("applyGenerated", () => {
  it("fills a pending block without keeping an empty version", () => {
    const hunt = startStory(buildHunt(3), GENERATION, NOW);
    const next = applyGenerated(hunt, { kind: "title", text: "Le coffre" }, LATER);
    expect(story(next).title).toMatchObject({
      text: "Le coffre",
      status: "generated",
      origin: "model",
      previousVersions: [],
    });
  });

  it("keeps the replaced text as a version, at most three", () => {
    let hunt = buildHunt(3, true);
    for (const text of ["A", "B", "C", "D"]) {
      hunt = applyGenerated(hunt, { kind: "pitch", text }, LATER, { force: true });
    }
    expect(story(hunt).pitch.text).toBe("D");
    expect(story(hunt).pitch.previousVersions.map((v) => v.value)).toEqual(["C", "B", "A"]);
  });

  it("never overwrites a parent or validated text unless forced", () => {
    const hunt = editBlock(buildHunt(3, true), { kind: "title", text: "Mon titre" }, null, NOW);
    expect(applyGenerated(hunt, { kind: "title", text: "IA" }, LATER)).toBe(hunt);
    const forced = applyGenerated(hunt, { kind: "title", text: "IA" }, LATER, { force: true });
    expect(story(forced).title.text).toBe("IA");
  });

  it("writes a step by index", () => {
    const content = buildStepContent({ riddle: "Nouvelle énigme" });
    const next = applyGenerated(
      startStory(buildHunt(3), GENERATION, NOW),
      { kind: "step", index: 1, content },
      LATER,
    );
    expect(story(next).steps[1]).toMatchObject({ riddle: "Nouvelle énigme", status: "generated" });
  });
});

describe("editBlock", () => {
  it("turns the first name back into the hero token", () => {
    const hunt = buildHunt(3, true);
    const next = editBlock(
      hunt,
      { kind: "conclusion", text: "Bravo Léa, tu as gagné !" },
      "Léa",
      LATER,
    );
    expect(story(next).conclusion).toMatchObject({
      text: "Bravo [[HERO]], tu as gagné !",
      status: "edited",
      origin: "parent",
    });
    expect(story(next).conclusion.previousVersions[0]?.value).toBe("Bravo [[HERO]] !");
  });

  it("retokenizes every field of a step", () => {
    const content = buildStepContent({ riddle: "Léa, regarde ici." });
    const next = editBlock(buildHunt(3, true), { kind: "step", index: 0, content }, "Léa", LATER);
    expect(story(next).steps[0]?.riddle).toBe("[[HERO]], regarde ici.");
  });
});

describe("validation", () => {
  it("validates one block, then everything generated or edited but not stale ones", () => {
    const hunt = buildHunt(3, true);
    const staleHunt: Hunt = {
      ...hunt,
      story: {
        ...story(hunt),
        pitch: { ...story(hunt).pitch, status: "stale", staleReason: "setupChanged" },
      },
    };
    const one = validateBlock(staleHunt, { kind: "pitch" }, LATER);
    expect(story(one).pitch).toMatchObject({ status: "validated", staleReason: null });

    const all = validateAll(staleHunt, LATER);
    expect(story(all).pitch.status).toBe("stale");
    expect(
      [story(all).title, story(all).conclusion, ...story(all).steps].every(
        (b) => b.status === "validated",
      ),
    ).toBe(true);
  });

  it("refuses to validate an empty block", () => {
    const hunt = startStory(buildHunt(3), GENERATION, NOW);
    expect(validateBlock(hunt, { kind: "title" }, LATER)).toBe(hunt);
  });
});

describe("restorePrevious and markFailed", () => {
  it("brings back the last version with its origin and keeps the replaced text", () => {
    const edited = editBlock(buildHunt(3, true), { kind: "title", text: "Mien" }, null, NOW);
    const restored = restorePrevious(edited, { kind: "title" }, LATER);
    expect(story(restored).title).toMatchObject({
      text: "Le trésor du salon",
      status: "generated",
      origin: "model",
      previousVersions: [{ value: "Mien", origin: "parent", createdAt: NOW }],
    });
  });

  it("goes through every kept version before coming back to the replaced text", () => {
    let hunt = buildHunt(3, true);
    for (const text of ["A", "B", "C", "D"]) {
      hunt = editBlock(hunt, { kind: "pitch", text }, null, NOW);
    }
    const seen = ["C", "B", "A", "D"].map(() => {
      hunt = restorePrevious(hunt, { kind: "pitch" }, LATER);
      expect(story(hunt).pitch.previousVersions).toHaveLength(MAX_CONTENT_VERSIONS);
      return story(hunt).pitch.text;
    });
    expect(seen).toEqual(["C", "B", "A", "D"]);
  });

  it("keeps the whole replaced step, even when only a hint is written", () => {
    const ref = { kind: "step", index: 0 } as const;
    const base = buildStepContent();
    const [first, second, third] = base.hints;
    const content: StepContent = {
      ...base,
      riddle: "",
      answer: "",
      hints: [
        { ...first, text: "Sous le lit" },
        { ...second, text: "" },
        { ...third, text: "" },
      ],
    };
    const edited = editBlock(buildHunt(3, true), { ...ref, content }, null, NOW);
    const failed = markFailed(edited, ref, "offline", NOW);
    const restored = restorePrevious(failed, ref, LATER);
    expect(story(restored).steps[0]?.previousVersions).toEqual([
      { value: content, origin: "parent", createdAt: NOW },
    ]);
  });

  it("does not keep an empty text", () => {
    const edited = editBlock(buildHunt(3, true), { kind: "title", text: " " }, null, NOW);
    const restored = restorePrevious(edited, { kind: "title" }, LATER);
    expect(story(restored).title.previousVersions).toEqual([]);
  });

  it("records a failure on an empty block only", () => {
    const pending = startStory(buildHunt(3), GENERATION, NOW);
    const failed = markFailed(pending, { kind: "step", index: 2 }, "offline", LATER);
    expect(story(failed).steps[2]).toMatchObject({ status: "failed", failureReason: "offline" });
    const written = buildHunt(3, true);
    expect(markFailed(written, { kind: "step", index: 2 }, "offline", LATER)).toBe(written);
  });
});

describe("syncStepsWithRoute", () => {
  it("drops removed stops, adds pending steps and marks moved steps stale", () => {
    const hunt = buildHunt(4, true);
    const next = syncStepsWithRoute(
      { ...hunt, route: ["spot-1", "spot-new", "spot-3", "spot-4"] },
      LATER,
    );
    expect(story(next).steps.map((s) => [s.targetSpotId, s.status])).toEqual([
      ["spot-1", "generated"],
      ["spot-new", "pending"],
      ["spot-3", "generated"],
      ["spot-4", "generated"],
    ]);
    const shifted = syncStepsWithRoute({ ...hunt, route: ["spot-2", "spot-3", "spot-4"] }, LATER);
    expect(story(shifted).steps.map((s) => s.staleReason)).toEqual([
      "routeChanged",
      "routeChanged",
      "routeChanged",
    ]);
  });

  it("returns the same hunt when steps already match", () => {
    const hunt = buildHunt(3, true);
    expect(syncStepsWithRoute(hunt, LATER)).toBe(hunt);
  });
});

describe("writtenStepsLost", () => {
  const lostSpots = (before: Hunt, after: Hunt) =>
    writtenStepsLost(before, after).map((step) => step.targetSpotId);

  it("lists the written steps whose spot leaves the route", () => {
    const hunt = buildHunt(4, true);
    expect(lostSpots(hunt, removeRouteStop(hunt, "spot-2"))).toEqual(["spot-2"]);
    expect(lostSpots(hunt, removeHidingSpot(hunt, "spot-4"))).toEqual(["spot-4"]);
    expect(lostSpots(hunt, removeZone(hunt, "living"))).toEqual(hunt.route);
  });

  it("is empty without a story or when the removed step has no text", () => {
    const bare = buildHunt(3);
    expect(lostSpots(bare, removeRouteStop(bare, "spot-1"))).toEqual([]);
    const pending = startStory(bare, null, NOW);
    expect(lostSpots(pending, removeRouteStop(pending, "spot-1"))).toEqual([]);
  });

  it.each(["riddle", "hint", "answer"])("counts a step where only the %s is written", (field) => {
    const pending = startStory(buildHunt(3), null, NOW);
    const [step] = story(pending).steps;
    if (!step) throw new Error("step expected");
    const [first, second, third] = step.hints;
    const content = {
      kind: step.kind,
      riddle: field === "riddle" ? "Texte" : " ",
      hints: [
        first,
        second,
        { ...third, text: field === "hint" ? "Texte" : "" },
      ] as typeof step.hints,
      answer: field === "answer" ? "Texte" : "",
    };
    const hunt = editBlock(pending, { kind: "step", index: 0, content }, null, NOW);
    expect(lostSpots(hunt, removeRouteStop(hunt, "spot-1"))).toEqual(["spot-1"]);
  });

  it("loses nothing when the treasure moves to another spot", () => {
    const hunt = buildHunt(4, true);
    const moved = setTreasure(hunt, "spot-2");
    expect(lostSpots(hunt, moved)).toEqual([]);
    const riddles = (h: Hunt) => new Map(story(h).steps.map((s) => [s.targetSpotId, s.riddle]));
    expect(riddles(syncStepsWithRoute(moved, LATER))).toEqual(riddles(hunt));
  });
});
