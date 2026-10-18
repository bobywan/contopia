import type { z } from "zod";
import type { StoryContext } from "@/domain/types";
import { loadCredentials } from "./credentials";
import { createJsonLinesParser, type JsonLinesItem, parseJsonLines } from "./parsing/jsonLines";
import {
  checkModelLine,
  conclusionLineSchema,
  parseModelLine,
  pitchLineSchema,
  stepLineSchema,
  titleLineSchema,
  toJsonSchema,
} from "./parsing/modelLines";
import { buildGenerateStoryMessages } from "./prompts/generateStory";
import { buildRefineStepMessages } from "./prompts/refineStep";
import { buildRegenerateBlockMessages } from "./prompts/regenerateBlock";
import { buildRegenerateStepMessages } from "./prompts/regenerateStep";
import { defaultSleep, errorFromFailure, retryDelayMs, withRetry } from "./providers/errors";
import { signalInit } from "./providers/http";
import { getProvider } from "./providers/registry";
import {
  type ActiveProvider,
  type ChatMessage,
  type CompletionRequest,
  type ConclusionLine,
  type FinishReason,
  LlmError,
  type LlmErrorCode,
  type LlmProvider,
  type ModelLine,
  type PitchLine,
  PROMPT_VERSION,
  type ProviderCredentials,
  type ProviderId,
  type StepLine,
  type StoryGenerationEvent,
  type StoryService,
  type TitleLine,
  type TokenUsage,
} from "./types";

export interface StoryServiceDeps {
  getProvider(providerId: ProviderId): LlmProvider;
  loadCredentials(providerId: ProviderId): Promise<ProviderCredentials>;
  sleep?: (ms: number) => Promise<void>;
}

const TEMPERATURE = 1;
// Gemini counts thinking tokens in this budget.
const STORY_MAX_OUTPUT_TOKENS = 8192;
const LINE_MAX_OUTPUT_TOKENS = 2048;
/** Failures where the non-streaming endpoint may still work. */
const FALLBACK_CODES = new Set<LlmErrorCode>(["providerUnavailable", "timeout", "unknown"]);

function emptyOutputError(providerId: ProviderId, finish: FinishReason): LlmError {
  const code: LlmErrorCode =
    finish === "safety"
      ? "contentBlocked"
      : finish === "length"
        ? "outputTruncated"
        : "invalidOutput";
  return new LlmError({ code, providerId });
}

function positionOf(value: unknown): number | null {
  const position = (value as { position?: unknown } | null)?.position;
  return typeof position === "number" ? position : null;
}

export function createStoryService(deps: StoryServiceDeps): StoryService {
  const sleep = deps.sleep ?? defaultSleep;

  async function prepare(active: ActiveProvider, messages: ChatMessage[], signal?: AbortSignal) {
    const provider = deps.getProvider(active.providerId);
    const credentials = await deps.loadCredentials(active.providerId);
    const request: Omit<CompletionRequest, "maxOutputTokens" | "responseFormat"> = {
      modelId: active.modelId,
      messages,
      temperature: TEMPERATURE,
      ...signalInit(signal),
    };
    return { provider, credentials, request };
  }

  /** One-line tasks: JSON Schema output when supported, retried on invalid output. */
  async function completeLine<T extends ModelLine>(
    active: ActiveProvider,
    context: StoryContext,
    messages: ChatMessage[],
    schema: z.ZodType,
    isWanted: (line: ModelLine) => line is T,
    signal?: AbortSignal,
  ): Promise<T> {
    const { provider, credentials, request } = await prepare(active, messages, signal);
    const fullRequest: CompletionRequest = {
      ...request,
      maxOutputTokens: LINE_MAX_OUTPUT_TOKENS,
      responseFormat: provider.descriptor.capabilities.jsonSchemaOutput
        ? { kind: "jsonSchema", name: "story_line", schema: toJsonSchema(schema) }
        : { kind: "text" },
    };
    return withRetry(
      async () => {
        const result = await provider.completeText(fullRequest, credentials);
        for (const item of parseJsonLines(result.text)) {
          const line = item.ok ? parseModelLine(item.value) : null;
          if (line && isWanted(line) && checkModelLine(line, context).length === 0) return line;
        }
        throw emptyOutputError(active.providerId, result.finishReason);
      },
      { signal, sleep },
    );
  }

  return {
    async *generateStory({ context, provider: active, signal }) {
      const { provider, credentials, request } = await prepare(
        active,
        buildGenerateStoryMessages(context),
        signal,
      );
      const fullRequest: CompletionRequest = {
        ...request,
        maxOutputTokens: STORY_MAX_OUTPUT_TOKENS,
        responseFormat: { kind: "text" },
      };
      yield { type: "started", promptVersion: PROMPT_VERSION };

      const accepted = new Set<string>();
      let emitted = 0;
      let finish: FinishReason = "other";
      let usage: TokenUsage | null = null;

      const review = (item: JsonLinesItem): StoryGenerationEvent => {
        emitted += 1;
        if (!item.ok) return { type: "lineRejected", position: null, issues: ["invalidJson"] };
        const line = parseModelLine(item.value);
        const position = positionOf(item.value);
        if (!line) return { type: "lineRejected", position, issues: ["invalidLine"] };
        const key = line.type === "step" ? `step:${line.position}` : line.type;
        const issues = accepted.has(key) ? ["duplicate"] : checkModelLine(line, context);
        if (issues.length > 0) return { type: "lineRejected", position, issues };
        accepted.add(key);
        return { type: "line", line };
      };

      for (let attempt = 0, fallback = false; ; attempt += 1) {
        try {
          if (fallback) {
            const result = await provider.completeText(fullRequest, credentials);
            ({ finishReason: finish, usage } = result);
            for (const item of parseJsonLines(result.text)) yield review(item);
          } else {
            const parser = createJsonLinesParser();
            for await (const chunk of provider.streamText(fullRequest, credentials)) {
              if (chunk.kind === "delta") {
                for (const item of parser.push(chunk.text)) yield review(item);
              } else {
                ({ finishReason: finish, usage } = chunk);
              }
            }
            for (const item of parser.flush()) yield review(item);
          }
          break;
        } catch (error) {
          const failure = errorFromFailure(active.providerId, error, signal);
          // Once a line is out, restarting would duplicate it: the caller regenerates the rest.
          if (emitted > 0) throw failure;
          if (!fallback && FALLBACK_CODES.has(failure.detail.code) && !signal?.aborted) {
            fallback = true;
            continue;
          }
          const wait = retryDelayMs(failure, attempt, signal);
          if (wait === null) throw failure;
          await sleep(wait);
        }
      }

      if (accepted.size === 0) throw emptyOutputError(active.providerId, finish);
      const missingPositions = context.route
        .map((spot) => spot.position)
        .filter((position) => !accepted.has(`step:${position}`));
      yield { type: "completed", usage, missingPositions };
    },

    regenerateStep(input) {
      return completeLine(
        input.provider,
        input.context,
        buildRegenerateStepMessages(input),
        stepLineSchema,
        (line): line is StepLine => line.type === "step" && line.position === input.position,
        input.signal,
      );
    },

    refineStep(input) {
      return completeLine(
        input.provider,
        input.context,
        buildRefineStepMessages(input),
        stepLineSchema,
        (line): line is StepLine =>
          line.type === "step" && line.position === input.current.position,
        input.signal,
      );
    },

    regenerateBlock(input) {
      const schema = {
        title: titleLineSchema,
        pitch: pitchLineSchema,
        conclusion: conclusionLineSchema,
      };
      return completeLine(
        input.provider,
        input.context,
        buildRegenerateBlockMessages(input),
        schema[input.block],
        (line): line is TitleLine | PitchLine | ConclusionLine => line.type === input.block,
        input.signal,
      );
    },
  };
}

export const storyService = createStoryService({ getProvider, loadCredentials });
