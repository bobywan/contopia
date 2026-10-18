import { readSseData } from "../transport/sse";
import {
  type CompletionRequest,
  type FinishReason,
  LlmError,
  type LlmProvider,
  type ProviderCredentials,
  type TokenUsage,
} from "../types";
import type { ProviderConfig } from "./config";
import { errorFromFailure, errorFromStreamPayload } from "./errors";
import { fetchOk, signalInit } from "./http";

interface ChatChoice {
  delta?: { content?: string | null };
  message?: { content?: string | null };
  finish_reason?: string | null;
}

interface ChatResponse {
  choices?: ChatChoice[];
  usage?: { prompt_tokens?: number; completion_tokens?: number } | null;
  error?: unknown;
}

function finishReason(reason: string | null | undefined): FinishReason | null {
  if (!reason) return null;
  if (reason === "stop") return "stop";
  if (reason === "length") return "length";
  return reason === "content_filter" ? "safety" : "other";
}

function usageOf(response: ChatResponse): TokenUsage | null {
  return response.usage
    ? {
        inputTokens: response.usage.prompt_tokens ?? null,
        outputTokens: response.usage.completion_tokens ?? null,
      }
    : null;
}

export function createOpenAiCompatibleProvider(config: ProviderConfig): LlmProvider {
  const providerId = config.id;
  // Only dev providers (ollama on the LAN) may point elsewhere; production hosts are fixed by the CSP.
  const baseUrl = (credentials: ProviderCredentials) =>
    (config.devOnly ? credentials.baseUrl : undefined) ?? config.baseUrl;

  const headers = (credentials: ProviderCredentials): Record<string, string> => {
    if (config.requiresApiKey && !credentials.apiKey) {
      throw new LlmError({ code: "missingApiKey", providerId });
    }
    return {
      "Content-Type": "application/json",
      ...(credentials.apiKey ? { Authorization: `Bearer ${credentials.apiKey}` } : {}),
    };
  };

  const body = (request: CompletionRequest, stream: boolean) => {
    const format = request.responseFormat;
    return JSON.stringify({
      model: request.modelId,
      messages: request.messages,
      temperature: request.temperature,
      // Deprecated on Groq in favour of max_completion_tokens but still accepted, and the only
      // name OpenRouter and Ollama share.
      max_tokens: request.maxOutputTokens,
      stream,
      ...config.extraBody,
      ...(format.kind === "jsonSchema" && config.capabilities.jsonSchemaOutput
        ? {
            response_format: {
              type: "json_schema",
              json_schema: { name: format.name, schema: format.schema },
            },
          }
        : {}),
    });
  };

  const post = (request: CompletionRequest, credentials: ProviderCredentials, stream: boolean) =>
    fetchOk(providerId, `${baseUrl(credentials)}/chat/completions`, {
      method: "POST",
      headers: headers(credentials),
      body: body(request, stream),
      ...signalInit(request.signal),
    });

  const readError = (response: ChatResponse) => {
    if (response.error) throw errorFromStreamPayload(providerId, response.error);
  };

  return {
    descriptor: config,

    async *streamText(request, credentials) {
      const response = await post(request, credentials, true);
      if (!response.body) throw new LlmError({ code: "providerUnavailable", providerId });
      let finish: FinishReason = "other";
      let usage: TokenUsage | null = null;
      try {
        for await (const data of readSseData(response.body)) {
          if (data === "[DONE]") break;
          const chunk = JSON.parse(data) as ChatResponse;
          readError(chunk);
          const choice = chunk.choices?.[0];
          const text = choice?.delta?.content ?? "";
          if (text) yield { kind: "delta", text };
          finish = finishReason(choice?.finish_reason) ?? finish;
          usage = usageOf(chunk) ?? usage;
        }
      } catch (error) {
        throw errorFromFailure(providerId, error, request.signal);
      }
      yield { kind: "done", finishReason: finish, usage };
    },

    async completeText(request, credentials) {
      const response = await post(request, credentials, false);
      let parsed: ChatResponse;
      try {
        parsed = JSON.parse(await response.text()) as ChatResponse;
        readError(parsed);
      } catch (error) {
        throw errorFromFailure(providerId, error, request.signal);
      }
      const choice = parsed.choices?.[0];
      return {
        text: choice?.message?.content ?? "",
        finishReason: finishReason(choice?.finish_reason) ?? "other",
        usage: usageOf(parsed),
      };
    },

    async checkCredentials(credentials, signal) {
      await fetchOk(providerId, `${baseUrl(credentials)}${config.credentialsCheckPath}`, {
        method: "GET",
        headers: headers(credentials),
        ...signalInit(signal),
      });
    },
  };
}
