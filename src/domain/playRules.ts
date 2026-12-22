import type { HintLevel, Id, IsoDateTime, PlaySession } from "./types";

export function startSession(huntId: Id, now: IsoDateTime): PlaySession {
  return {
    huntId,
    startedAt: now,
    finishedAt: null,
    currentStepIndex: 0,
    revealedHintLevels: {},
    lastHintRevealedAt: null,
  };
}

export function revealNextHint(session: PlaySession, stepId: Id, now: IsoDateTime): PlaySession {
  const level = session.revealedHintLevels[stepId] ?? 0;
  if (level >= 3) return session;
  return {
    ...session,
    revealedHintLevels: { ...session.revealedHintLevels, [stepId]: (level + 1) as HintLevel },
    lastHintRevealedAt: now,
  };
}

export function goToStep(session: PlaySession, index: number, stepCount: number): PlaySession {
  if (index < 0 || index >= stepCount || index === session.currentStepIndex) return session;
  return { ...session, currentStepIndex: index };
}

export function finishSession(session: PlaySession, now: IsoDateTime): PlaySession {
  return session.finishedAt ? session : { ...session, finishedAt: now };
}

/** False once the game is over, or when the route was shortened below the saved step. */
export function isResumable(session: PlaySession, stepCount: number): boolean {
  return session.finishedAt === null && session.currentStepIndex < stepCount;
}
