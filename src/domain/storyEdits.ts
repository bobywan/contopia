import { AGE_PROFILES } from "./ageProfiles";
import { retokenizeHero } from "./heroToken";
import { markStale } from "./storyRules";
import {
  type ContentMeta,
  type ContentOrigin,
  type GenerationMeta,
  type Hunt,
  type Id,
  type IsoDateTime,
  MAX_CONTENT_VERSIONS,
  type Step,
  type StepContent,
  type Story,
  type TextBlock,
} from "./types";

export type TextBlockKey = "title" | "pitch" | "conclusion";
export type BlockRef = { kind: TextBlockKey } | { kind: "step"; index: number };
export type BlockUpdate =
  { kind: TextBlockKey; text: string } | { kind: "step"; index: number; content: StepContent };

const PROTECTED = new Set(["edited", "validated"]);

function meta(status: ContentMeta<unknown>["status"], now: IsoDateTime) {
  return {
    status,
    origin: "model" as ContentOrigin,
    staleReason: null,
    failureReason: null,
    previousVersions: [],
    updatedAt: now,
  };
}

const emptyText = (now: IsoDateTime): TextBlock => ({ ...meta("pending", now), text: "" });

function emptyStep(hunt: Hunt, spotId: Id, now: IsoDateTime): Step {
  return {
    ...meta("pending", now),
    kind:
      (hunt.setup.ageBand && AGE_PROFILES[hunt.setup.ageBand].allowedRiddleKinds[0]) ||
      "description",
    riddle: "",
    hints: [
      { level: 1, text: "" },
      { level: 2, text: "" },
      { level: 3, text: "" },
    ],
    answer: "",
    id: `step-${spotId}`,
    targetSpotId: spotId,
  };
}

export function stepContent(step: Step): StepContent {
  return { kind: step.kind, riddle: step.riddle, hints: step.hints, answer: step.answer };
}

/** Hints a parent left empty are skipped in play and on the roadmap. */
export const writtenHints = (step: Step): string[] =>
  step.hints.map((hint) => hint.text).filter((text) => text.trim() !== "");

/** Steps follow the route: removed stops lose their step, moved ones become stale, new ones are pending. */
export function syncStepsWithRoute(hunt: Hunt, now: IsoDateTime): Hunt {
  const story = hunt.story;
  if (!story) return hunt;
  const bySpot = new Map(story.steps.map((step, index) => [step.targetSpotId, { step, index }]));
  const steps = hunt.route.map((spotId, index) => {
    const existing = bySpot.get(spotId);
    if (!existing) return emptyStep(hunt, spotId, now);
    return existing.index === index ? existing.step : markStale(existing.step, "routeChanged", now);
  });
  const unchanged =
    steps.length === story.steps.length && steps.every((step, i) => step === story.steps[i]);
  return unchanged ? hunt : { ...hunt, story: { ...story, steps }, updatedAt: now };
}

/** Steps holding text that going from `before` to `after` would delete (see `syncStepsWithRoute`). */
export function writtenStepsLost(before: Hunt, after: Hunt): Step[] {
  const kept = new Set(after.route);
  return (before.story?.steps ?? []).filter(
    (step) =>
      !kept.has(step.targetSpotId) &&
      (!isBlockEmpty(step) || writtenHints(step).length > 0 || step.answer.trim() !== ""),
  );
}

/** `generation` is null when the parent writes by hand. */
export function startStory(hunt: Hunt, generation: GenerationMeta | null, now: IsoDateTime): Hunt {
  if (hunt.story) return { ...hunt, story: { ...hunt.story, generation }, updatedAt: now };
  const story: Story = {
    title: emptyText(now),
    pitch: emptyText(now),
    steps: hunt.route.map((spotId) => emptyStep(hunt, spotId, now)),
    conclusion: emptyText(now),
    generation,
  };
  return { ...hunt, story, updatedAt: now };
}

function withVersion<T, B extends ContentMeta<T>>(block: B, current: T, now: IsoDateTime) {
  const previousVersions =
    block.status === "pending" || block.status === "failed"
      ? block.previousVersions
      : [
          { value: current, origin: block.origin, createdAt: block.updatedAt },
          ...block.previousVersions,
        ].slice(0, MAX_CONTENT_VERSIONS);
  return { ...block, previousVersions, staleReason: null, failureReason: null, updatedAt: now };
}

/** Applies `change` to one block; returns the same hunt when the block is missing or unchanged. */
function updateBlock(
  hunt: Hunt,
  ref: BlockRef,
  now: IsoDateTime,
  change: { text: (block: TextBlock) => TextBlock; step: (step: Step) => Step },
): Hunt {
  const story = hunt.story;
  if (!story) return hunt;
  if (ref.kind === "step") {
    const step = story.steps[ref.index];
    if (!step) return hunt;
    const next = change.step(step);
    if (next === step) return hunt;
    const steps = story.steps.map((s, i) => (i === ref.index ? next : s));
    return { ...hunt, story: { ...story, steps }, updatedAt: now };
  }
  const block = story[ref.kind];
  const next = change.text(block);
  return next === block ? hunt : { ...hunt, story: { ...story, [ref.kind]: next }, updatedAt: now };
}

function replaceContent(
  hunt: Hunt,
  update: BlockUpdate,
  status: "generated" | "edited",
  origin: ContentOrigin,
  now: IsoDateTime,
  canReplace: (block: ContentMeta<unknown>) => boolean,
): Hunt {
  return updateBlock(hunt, update, now, {
    text: (block) =>
      update.kind === "step" || !canReplace(block)
        ? block
        : { ...withVersion(block, block.text, now), text: update.text, status, origin },
    step: (step) =>
      update.kind !== "step" || !canReplace(step)
        ? step
        : { ...withVersion(step, stepContent(step), now), ...update.content, status, origin },
  });
}

/** Model output never silently replaces a parent or validated text; `force` is an explicit regenerate. */
export function applyGenerated(
  hunt: Hunt,
  update: BlockUpdate,
  now: IsoDateTime,
  { force = false }: { force?: boolean } = {},
): Hunt {
  return replaceContent(hunt, update, "generated", "model", now, (block) =>
    force ? true : !PROTECTED.has(block.status),
  );
}

/** Parent edit; the child's first name is turned back into the hero token. */
export function editBlock(
  hunt: Hunt,
  update: BlockUpdate,
  firstName: string | null,
  now: IsoDateTime,
): Hunt {
  const hero = (text: string) => retokenizeHero(text, firstName);
  const clean: BlockUpdate =
    update.kind === "step"
      ? {
          ...update,
          content: {
            ...update.content,
            riddle: hero(update.content.riddle),
            hints: [
              { level: 1, text: hero(update.content.hints[0].text) },
              { level: 2, text: hero(update.content.hints[1].text) },
              { level: 3, text: hero(update.content.hints[2].text) },
            ],
            answer: hero(update.content.answer),
          },
        }
      : { ...update, text: hero(update.text) };
  return replaceContent(hunt, clean, "edited", "parent", now, () => true);
}

const VALIDATABLE = new Set(["generated", "edited", "stale"]);
export const isBlockEmpty = (block: TextBlock | Step) =>
  ("text" in block ? block.text : block.riddle).trim() === "";

function validate<B extends TextBlock | Step>(block: B, allowed: Set<string>, now: IsoDateTime): B {
  if (!allowed.has(block.status) || isBlockEmpty(block)) return block;
  return { ...block, status: "validated", staleReason: null, updatedAt: now };
}

export function validateBlock(hunt: Hunt, ref: BlockRef, now: IsoDateTime): Hunt {
  return updateBlock(hunt, ref, now, {
    text: (block) => validate(block, VALIDATABLE, now),
    step: (step) => validate(step, VALIDATABLE, now),
  });
}

/** Stale blocks are left out: the parent decides on each one. */
export function validateAll(hunt: Hunt, now: IsoDateTime): Hunt {
  const story = hunt.story;
  if (!story) return hunt;
  const allowed = new Set(["generated", "edited"]);
  const next: Story = {
    ...story,
    title: validate(story.title, allowed, now),
    pitch: validate(story.pitch, allowed, now),
    steps: story.steps.map((step) => validate(step, allowed, now)),
    conclusion: validate(story.conclusion, allowed, now),
  };
  return { ...hunt, story: next, updatedAt: now };
}

/** The replaced text goes last, so repeated calls go through every version instead of swapping two. */
export function restorePrevious(hunt: Hunt, ref: BlockRef, now: IsoDateTime): Hunt {
  const restored = <T, B extends ContentMeta<T>>(block: B, current: T, texts: string[]) => {
    const [previous, ...rest] = block.previousVersions;
    if (!previous) return null;
    const replaced = { value: current, origin: block.origin, createdAt: block.updatedAt };
    const written = texts.some((text) => text.trim() !== "");
    return {
      value: previous.value,
      block: {
        ...block,
        previousVersions: written ? [...rest, replaced] : rest,
        origin: previous.origin,
        status: previous.origin === "parent" ? ("edited" as const) : ("generated" as const),
        staleReason: null,
        failureReason: null,
        updatedAt: now,
      },
    };
  };
  return updateBlock(hunt, ref, now, {
    text: (block) => {
      const r = restored<string, TextBlock>(block, block.text, [block.text]);
      return r ? { ...r.block, text: r.value } : block;
    },
    step: (step) => {
      const texts = [step.riddle, step.answer, ...writtenHints(step)];
      const r = restored<StepContent, Step>(step, stepContent(step), texts);
      return r ? { ...r.block, ...r.value } : step;
    },
  });
}

/** Only empty blocks can fail: a failed regeneration keeps the text the parent already has. */
export function markFailed(hunt: Hunt, ref: BlockRef, reason: string, now: IsoDateTime): Hunt {
  const fail = <B extends TextBlock | Step>(block: B): B =>
    isBlockEmpty(block)
      ? { ...block, status: "failed", failureReason: reason, updatedAt: now }
      : block;
  return updateBlock(hunt, ref, now, { text: fail, step: fail });
}
