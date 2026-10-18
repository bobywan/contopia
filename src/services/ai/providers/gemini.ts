import { readSseData } from "../transport/sse";
import {
  type CompletionRequest,
  type FinishReason,
  LlmError,
  type LlmProvider,
  type ProviderCredentials,
  type StreamChunk,
  type TokenUsage,
} from "../types";
import { PROVIDER_CONFIG } from "./config";
import { errorFromFailure, errorFromStreamPayload } from "./errors";
import { fetchOk, signalInit } from "./http";

const config = PROVIDER_CONFIG.gemini;

interface GeminiResponse {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
    finishReason?: string;
  }[];
  promptFeedback?: { blockReason?: string };
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
  error?: unknown;
}

const SAFETY_REASONS = new Set([
  "SAFETY",
  "PROHIBITED_CONTENT",
  "BLOCKLIST",
  "SPII",
  "RECITATION",
  "IMAGE_SAFETY",
]);

function finishReason(reason: string | undefined): FinishReason | null {
  if (!reason) return null;
  if (reason === "STOP") return "stop";
  if (reason === "MAX_TOKENS") return "length";
  return SAFETY_REASONS.has(reason) ? "safety" : "other";
}

function headers(credentials: ProviderCredentials): Record<string, string> {
  if (!credentials.apiKey) throw new LlmError({ code: "missingApiKey", providerId: "gemini" });
  return { "Content-Type": "application/json", "x-goog-api-key": credentials.apiKey };
}

function requestBody(request: CompletionRequest): string {
  const system = request.messages
    .filter((message) => message.role === "system")
    .map((message) => message.content)
    .join("\n\n");
  const contents = request.messages
    .filter((message) => message.role !== "system")
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));
  const format = request.responseFormat;
  return JSON.stringify({
    ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
    contents,
    generationConfig: {
      temperature: request.temperature,
      maxOutputTokens: request.maxOutputTokens,
      ...config.extraBody,
      ...(format.kind === "jsonSchema"
        ? { responseMimeType: "application/json", responseJsonSchema: format.schema }
        : {}),
    },
  });
}

/** Text of a response chunk, minus thought parts; throws on blocked prompts and in-stream errors. */
function readChunk(chunk: GeminiResponse): {
  text: string;
  finish: FinishReason | null;
  usage: TokenUsage | null;
} {
  if (chunk.error) throw errorFromStreamPayload("gemini", chunk.error);
  if (chunk.promptFeedback?.blockReason) {
    throw new LlmError({ code: "contentBlocked", providerId: "gemini" });
  }
  const candidate = chunk.candidates?.[0];
  const text =
    candidate?.content?.parts
      ?.filter((part) => !part.thought)
      .map((part) => part.text ?? "")
      .join("") ?? "";
  const usage = chunk.usageMetadata
    ? {
        inputTokens: chunk.usageMetadata.promptTokenCount ?? null,
        outputTokens: chunk.usageMetadata.candidatesTokenCount ?? null,
      }
    : null;
  return { text, finish: finishReason(candidate?.finishReason), usage };
}

function modelUrl(modelId: string, method: string): string {
  return `${config.baseUrl}/models/${encodeURIComponent(modelId)}:${method}`;
}

export const geminiProvider: LlmProvider = {
  descriptor: config,

  async *streamText(request, credentials) {
    const response = await fetchOk(
      "gemini",
      modelUrl(request.modelId, "streamGenerateContent?alt=sse"),
      {
        method: "POST",
        headers: headers(credentials),
        body: requestBody(request),
        ...signalInit(request.signal),
      },
    );
    if (!response.body) throw new LlmError({ code: "providerUnavailable", providerId: "gemini" });
    let finish: FinishReason = "other";
    let usage: TokenUsage | null = null;
    try {
      for await (const data of readSseData(response.body)) {
        const chunk = readChunk(JSON.parse(data) as GeminiResponse);
        if (chunk.text) yield { kind: "delta", text: chunk.text } satisfies StreamChunk;
        finish = chunk.finish ?? finish;
        usage = chunk.usage ?? usage;
      }
    } catch (error) {
      throw errorFromFailure("gemini", error, request.signal);
    }
    yield { kind: "done", finishReason: finish, usage };
  },

  async completeText(request, credentials) {
    const response = await fetchOk("gemini", modelUrl(request.modelId, "generateContent"), {
      method: "POST",
      headers: headers(credentials),
      body: requestBody(request),
      ...signalInit(request.signal),
    });
    let chunk: ReturnType<typeof readChunk>;
    try {
      chunk = readChunk(JSON.parse(await response.text()) as GeminiResponse);
    } catch (error) {
      throw errorFromFailure("gemini", error, request.signal);
    }
    return { text: chunk.text, finishReason: chunk.finish ?? "other", usage: chunk.usage };
  },

  async checkCredentials(credentials, signal) {
    await fetchOk("gemini", `${config.baseUrl}${config.credentialsCheckPath}`, {
      method: "GET",
      headers: headers(credentials),
      ...signalInit(signal),
    });
  },
};
