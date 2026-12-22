import { LATER, NOW } from "@/test/factories";
import { finishSession, goToStep, isResumable, revealNextHint, startSession } from "./playRules";

describe("play rules", () => {
  it("starts on the first step with no hint", () => {
    expect(startSession("h1", NOW)).toEqual({
      huntId: "h1",
      startedAt: NOW,
      finishedAt: null,
      currentStepIndex: 0,
      revealedHintLevels: {},
      lastHintRevealedAt: null,
    });
  });

  it("reveals hints one level at a time, three at most", () => {
    let session = startSession("h1", NOW);
    session = revealNextHint(session, "step-a", LATER);
    expect(session.revealedHintLevels["step-a"]).toBe(1);
    expect(session.lastHintRevealedAt).toBe(LATER);
    session = revealNextHint(revealNextHint(session, "step-a", LATER), "step-a", LATER);
    expect(session.revealedHintLevels["step-a"]).toBe(3);
    expect(revealNextHint(session, "step-a", LATER)).toBe(session);
  });

  it("keeps the step index within the route", () => {
    const session = startSession("h1", NOW);
    expect(goToStep(session, 2, 3).currentStepIndex).toBe(2);
    expect(goToStep(session, 3, 3)).toBe(session);
    expect(goToStep(session, -1, 3)).toBe(session);
  });

  it("finishes once", () => {
    const finished = finishSession(startSession("h1", NOW), LATER);
    expect(finished.finishedAt).toBe(LATER);
    expect(finishSession(finished, "2026-10-18T12:00:00.000Z")).toBe(finished);
  });

  it("cannot resume a finished game or a step removed from the route", () => {
    const session = goToStep(startSession("h1", NOW), 4, 5);
    expect(isResumable(session, 5)).toBe(true);
    expect(isResumable(session, 4)).toBe(false);
    expect(isResumable(finishSession(session, LATER), 5)).toBe(false);
  });
});
