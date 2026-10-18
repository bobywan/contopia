import type { RiddleKind, StoryContext } from "@/domain/types";

// ---------- Provider layer (transport-level, story-agnostic) ----------

export type ProviderId = "gemini" | "groq" | "openrouter" | "ollama";

export interface ProviderDescriptor {
  id: ProviderId;
  displayName: string;
  requiresApiKey: boolean;
  /** Dev-only providers are filtered out of the registry when !__DEV__. */
  devOnly: boolean;
  defaultModelId: string;
  capabilities: {
    streaming: boolean;
    jsonSchemaOutput: boolean;
  };
  /** i18n key of the data-usage notice shown before the parent saves a key. */
  dataUsageNoticeKey: string;
}

/** Passed per call and never retained by a provider instance. */
export interface ProviderCredentials {
  apiKey: string | null;
  /** Only for ollama (LAN address of the dev machine). */
  baseUrl?: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export type JsonSchema = Readonly<Record<string, unknown>>;

export type ResponseFormat =
  | { kind: "text" }
  | { kind: "jsonSchema"; name: string; schema: JsonSchema };

export interface CompletionRequest {
  modelId: string;
  messages: readonly ChatMessage[];
  temperature: number;
  maxOutputTokens: number;
  responseFormat: ResponseFormat;
  signal?: AbortSignal;
}

export type FinishReason = "stop" | "length" | "safety" | "other";

export interface TokenUsage {
  inputTokens: number | null;
  outputTokens: number | null;
}

export type StreamChunk =
  | { kind: "delta"; text: string }
  | { kind: "done"; finishReason: FinishReason; usage: TokenUsage | null };

export interface CompletionResult {
  text: string;
  finishReason: FinishReason;
  usage: TokenUsage | null;
}

export interface LlmProvider {
  readonly descriptor: ProviderDescriptor;
  /** Yields deltas then exactly one `done`. Throws LlmError. */
  streamText(
    request: CompletionRequest,
    credentials: ProviderCredentials,
  ): AsyncIterable<StreamChunk>;
  /** Non-streaming fallback; honours responseFormat jsonSchema when supported. Throws LlmError. */
  completeText(
    request: CompletionRequest,
    credentials: ProviderCredentials,
  ): Promise<CompletionResult>;
  /** Minimal call to validate a key from the settings screen. Throws LlmError. */
  checkCredentials(credentials: ProviderCredentials, signal?: AbortSignal): Promise<void>;
}

export type LlmErrorCode =
  | "offline"
  | "missingApiKey"
  | "invalidApiKey"
  | "rateLimited"
  | "quotaExhausted"
  | "contentBlocked"
  | "outputTruncated"
  | "invalidOutput"
  | "timeout"
  | "aborted"
  | "providerUnavailable"
  | "unknown";

export interface LlmErrorDetail {
  code: LlmErrorCode;
  providerId: ProviderId;
  /** Present for rateLimited when the provider tells us when to retry. */
  retryAfterMs?: number;
  httpStatus?: number;
}

/** Message must never contain the API key, request headers or the raw prompt. */
export class LlmError extends Error {
  readonly detail: LlmErrorDetail;

  constructor(detail: LlmErrorDetail, options?: { cause?: unknown }) {
    super(`LLM ${detail.providerId}: ${detail.code}`, options);
    this.name = "LlmError";
    this.detail = detail;
  }

  get isRetryable(): boolean {
    return ["rateLimited", "timeout", "providerUnavailable", "invalidOutput"].includes(
      this.detail.code,
    );
  }
}

// ---------- Wire format produced by the model (JSON Lines) ----------

export const PROMPT_VERSION = "story-v1";

export interface TitleLine {
  type: "title";
  text: string;
}

export interface PitchLine {
  type: "pitch";
  text: string;
}

export interface StepLine {
  type: "step";
  /** 1-based, matches StoryContextSpot.position. */
  position: number;
  kind: RiddleKind;
  riddle: string;
  hints: [string, string, string];
  answer: string;
}

export interface ConclusionLine {
  type: "conclusion";
  text: string;
}

export type ModelLine = TitleLine | PitchLine | StepLine | ConclusionLine;

// ---------- Story service (domain-facing) ----------

export interface ActiveProvider {
  providerId: ProviderId;
  modelId: string;
}

export interface GenerateStoryInput {
  context: StoryContext;
  provider: ActiveProvider;
  signal?: AbortSignal;
}

export interface NeighbourSummary {
  position: number;
  riddle: string;
}

export interface RegenerateStepInput {
  context: StoryContext;
  provider: ActiveProvider;
  position: number;
  /** Short context so the new riddle stays coherent with the story arc. */
  pitch: string;
  previous: NeighbourSummary | null;
  next: NeighbourSummary | null;
  /** Current riddle, sent so the model produces something different. */
  rejectedRiddle: string | null;
  signal?: AbortSignal;
}

export interface RefineStepInput {
  context: StoryContext;
  provider: ActiveProvider;
  current: StepLine;
  /** Parent instruction, already passed through domain/privacyLint. */
  instruction: string;
  signal?: AbortSignal;
}

export type RegenerableBlock = "title" | "pitch" | "conclusion";

export interface RegenerateBlockInput {
  context: StoryContext;
  provider: ActiveProvider;
  block: RegenerableBlock;
  pitch: string | null;
  instruction: string | null;
  signal?: AbortSignal;
}

export type StoryGenerationEvent =
  | { type: "started"; promptVersion: string }
  | { type: "line"; line: ModelLine }
  | { type: "lineRejected"; position: number | null; issues: string[] }
  | { type: "completed"; usage: TokenUsage | null; missingPositions: number[] };

export interface StoryService {
  /** Streams validated lines as soon as each is complete; falls back to non-streaming on transport failure. */
  generateStory(input: GenerateStoryInput): AsyncIterable<StoryGenerationEvent>;
  regenerateStep(input: RegenerateStepInput): Promise<StepLine>;
  refineStep(input: RefineStepInput): Promise<StepLine>;
  regenerateBlock(input: RegenerateBlockInput): Promise<TitleLine | PitchLine | ConclusionLine>;
}
