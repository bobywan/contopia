import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import { retokenizeHero } from "@/domain/heroToken";
import { lintPrivacy } from "@/domain/privacyLint";
import { buildStoryContext } from "@/domain/storyContext";
import { type BlockRef, type BlockUpdate, isBlockEmpty } from "@/domain/storyEdits";
import type { Hunt, Issue, Step, StoryContext, TextBlock } from "@/domain/types";
import { loadActiveProvider } from "@/services/ai/credentials";
import { toStepContent } from "@/services/ai/parsing/modelLines";
import { storyService } from "@/services/ai/storyService";
import {
  type ActiveProvider,
  LlmError,
  type LlmErrorCode,
  type ModelLine,
  PROMPT_VERSION,
  type StepLine,
} from "@/services/ai/types";
import { useHuntDraft } from "@/state/huntDraftStore";

export type Busy = "story" | BlockRef | null;
export type GenerationError =
  { kind: "llm"; code: LlmErrorCode } | { kind: "issues"; issues: Issue[] };

type Task = (args: {
  hunt: Hunt;
  context: StoryContext;
  provider: ActiveProvider;
  signal: AbortSignal;
}) => Promise<void>;

const TEXT_KEYS = ["title", "pitch", "conclusion"] as const;

export function blockAt(hunt: Hunt, ref: BlockRef): TextBlock | Step | undefined {
  if (!hunt.story) return undefined;
  return ref.kind === "step" ? hunt.story.steps[ref.index] : hunt.story[ref.kind];
}

export function emptyBlocks(hunt: Hunt): BlockRef[] {
  const story = hunt.story;
  if (!story) return [];
  return [
    ...TEXT_KEYS.filter((kind) => isBlockEmpty(story[kind])).map((kind) => ({ kind })),
    ...story.steps.flatMap((step, index) =>
      isBlockEmpty(step) ? [{ kind: "step" as const, index }] : [],
    ),
  ];
}

function toUpdate(line: ModelLine): BlockUpdate {
  return line.type === "step"
    ? { kind: "step", index: line.position - 1, content: toStepContent(line) }
    : { kind: line.type, text: line.text };
}

function toStepLine(step: Step, position: number): StepLine {
  const [h1, h2, h3] = step.hints;
  return {
    type: "step",
    position,
    kind: step.kind,
    riddle: step.riddle,
    hints: [h1.text, h2.text, h3.text],
    answer: step.answer,
  };
}

const currentHunt = () => useHuntDraft.getState().hunt;

/** Model calls of the story screen; every validated line goes to the store as one command. */
export function useStoryGeneration() {
  const [provider, setProvider] = useState<ActiveProvider | null | undefined>(undefined);
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<GenerationError | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  // Reloaded on focus: the parent may come back from the AI key screen with a new key.
  useFocusEffect(
    useCallback(() => {
      loadActiveProvider().then(setProvider, () => setProvider(null));
    }, []),
  );
  useEffect(() => () => controllerRef.current?.abort(), []);

  const stop = useCallback(() => controllerRef.current?.abort(), []);

  const run = useCallback(
    async (target: Busy, task: Task) => {
      const hunt = currentHunt();
      if (!hunt || !provider) return;
      const built = buildStoryContext(hunt, SETUP_CATALOG);
      if (!built.ok) {
        setError({ kind: "issues", issues: built.issues });
        return;
      }
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      setBusy(target);
      setError(null);
      try {
        await task({ hunt, context: built.context, provider, signal: controller.signal });
      } catch (caught) {
        if (!controller.signal.aborted) {
          setError({
            kind: "llm",
            code: caught instanceof LlmError ? caught.detail.code : "unknown",
          });
        }
      } finally {
        if (controllerRef.current === controller) setBusy(null);
      }
    },
    [provider],
  );

  /** Texts typed by the parent can reach the model here: they go through the privacy lint first. */
  const blockedByPrivacy = (hunt: Hunt, texts: readonly (string | null | undefined)[]) => {
    const issues = texts.flatMap((text) => (text ? lintPrivacy(text, hunt.child.firstName) : []));
    if (issues.length > 0) setError({ kind: "issues", issues });
    return issues.length > 0;
  };

  /** Writes the whole story, filling only empty blocks; texts already there stay untouched. */
  const generateStory = () =>
    run("story", async ({ hunt, context, provider: active, signal }) => {
      const store = useHuntDraft.getState();
      store.startStory({
        providerId: active.providerId,
        modelId: active.modelId,
        promptVersion: PROMPT_VERSION,
        generatedAt: new Date().toISOString(),
      });
      const isWanted = (update: BlockUpdate) => {
        const latest = currentHunt();
        const block = latest ? blockAt(latest, update) : undefined;
        return block !== undefined && isBlockEmpty(block);
      };
      try {
        for await (const event of storyService.generateStory({
          context,
          provider: active,
          signal,
        })) {
          if (event.type !== "line") continue;
          const update = toUpdate(event.line);
          if (isWanted(update)) store.applyGenerated(update);
        }
      } finally {
        const latest = currentHunt();
        if (latest?.id === hunt.id) {
          for (const ref of emptyBlocks(latest)) store.markFailed(ref, "notReceived");
        }
      }
    });

  const regenerate = (ref: BlockRef) =>
    run(ref, async ({ hunt, context, provider: active, signal }) => {
      const story = hunt.story;
      if (!story) return;
      const pitch = story.pitch.text;
      const store = useHuntDraft.getState();
      if (ref.kind !== "step") {
        const blockPitch = ref.kind === "pitch" ? null : pitch || null;
        if (blockedByPrivacy(hunt, [blockPitch])) return;
        const line = await storyService.regenerateBlock({
          context,
          provider: active,
          block: ref.kind,
          pitch: blockPitch,
          instruction: null,
          signal,
        });
        store.applyGenerated({ kind: ref.kind, text: line.text }, true);
        return;
      }
      const neighbour = (index: number) => {
        const step = story.steps[index];
        return step && !isBlockEmpty(step) ? { position: index + 1, riddle: step.riddle } : null;
      };
      const current = story.steps[ref.index];
      const previous = neighbour(ref.index - 1);
      const next = neighbour(ref.index + 1);
      const rejectedRiddle = current && !isBlockEmpty(current) ? current.riddle : null;
      if (blockedByPrivacy(hunt, [pitch, previous?.riddle, next?.riddle, rejectedRiddle])) return;
      const line = await storyService.regenerateStep({
        context,
        provider: active,
        position: ref.index + 1,
        pitch,
        previous,
        next,
        rejectedRiddle,
        signal,
      });
      store.applyGenerated({ kind: "step", index: ref.index, content: toStepContent(line) }, true);
    });

  const refine = (ref: BlockRef, rawInstruction: string) =>
    run(ref, async ({ hunt, context, provider: active, signal }) => {
      const story = hunt.story;
      if (!story) return;
      const instruction = retokenizeHero(rawInstruction, hunt.child.firstName);
      const store = useHuntDraft.getState();
      if (ref.kind !== "step") {
        const pitch = ref.kind === "pitch" ? null : story.pitch.text || null;
        if (blockedByPrivacy(hunt, [instruction, pitch])) return;
        const line = await storyService.regenerateBlock({
          context,
          provider: active,
          block: ref.kind,
          pitch,
          instruction,
          signal,
        });
        store.applyGenerated({ kind: ref.kind, text: line.text }, true);
        return;
      }
      const step = story.steps[ref.index];
      if (!step) return;
      const current = toStepLine(step, ref.index + 1);
      if (blockedByPrivacy(hunt, [instruction, current.riddle, ...current.hints, current.answer])) {
        return;
      }
      const line = await storyService.refineStep({
        context,
        provider: active,
        current,
        instruction,
        signal,
      });
      store.applyGenerated({ kind: "step", index: ref.index, content: toStepContent(line) }, true);
    });

  return { provider, busy, error, generateStory, regenerate, refine, stop };
}
