import type { StreamRequestInit, StreamResponse } from "../transport/types";
import type { CompletionRequest, LlmProvider, StreamChunk } from "../types";
import { geminiProvider } from "./gemini";
import { getProvider } from "./registry";

const mockFetch = jest.fn<Promise<StreamResponse>, [string, StreamRequestInit]>();
jest.mock("../transport/streamFetch", () => ({
  streamFetch: (url: string, init: StreamRequestInit) => mockFetch(url, init),
}));

function respond(status: number, body: string, headers: Record<string, string> = {}) {
  const bytes = new TextEncoder().encode(body);
  mockFetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => headers[name.toLowerCase()] ?? null },
    body: new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes);
        controller.close();
      },
    }),
    text: async () => body,
  });
}

const sse = (payloads: unknown[]) =>
  payloads
    .map(
      (payload) => `data: ${typeof payload === "string" ? payload : JSON.stringify(payload)}\n\n`,
    )
    .join("");

const REQUEST: CompletionRequest = {
  modelId: "test-model",
  messages: [
    { role: "system", content: "règles" },
    { role: "user", content: "contexte" },
  ],
  temperature: 1,
  maxOutputTokens: 100,
  responseFormat: { kind: "text" },
};
const CREDENTIALS = { apiKey: "test-key" };

async function collect(provider: LlmProvider) {
  const chunks: StreamChunk[] = [];
  for await (const chunk of provider.streamText(REQUEST, CREDENTIALS)) chunks.push(chunk);
  return chunks;
}

const bodyOf = (call = 0) => JSON.parse(mockFetch.mock.calls[call]?.[1].body ?? "{}");

beforeEach(() => mockFetch.mockReset());

describe("gemini", () => {
  it("sends the system prompt apart, minimal thinking, and skips thought parts", async () => {
    respond(
      200,
      sse([
        {
          candidates: [
            { content: { parts: [{ text: "pensée", thought: true }, { text: "Bon" }] } },
          ],
        },
        {
          candidates: [{ content: { parts: [{ text: "jour" }] }, finishReason: "MAX_TOKENS" }],
          usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 2 },
        },
      ]),
    );
    expect(await collect(geminiProvider)).toEqual([
      { kind: "delta", text: "Bon" },
      { kind: "delta", text: "jour" },
      { kind: "done", finishReason: "length", usage: { inputTokens: 5, outputTokens: 2 } },
    ]);
    const [url, init] = mockFetch.mock.calls[0] ?? [];
    expect(url).toContain("/models/test-model:streamGenerateContent?alt=sse");
    expect(init?.headers["x-goog-api-key"]).toBe("test-key");
    expect(bodyOf()).toMatchObject({
      systemInstruction: { parts: [{ text: "règles" }] },
      contents: [{ role: "user", parts: [{ text: "contexte" }] }],
      generationConfig: { thinkingConfig: { thinkingLevel: "LOW" }, maxOutputTokens: 100 },
    });
  });

  it("maps a bad key and a rate limit without leaking the body", async () => {
    respond(
      400,
      '{"error":{"status":"INVALID_ARGUMENT","details":[{"reason":"API_KEY_INVALID"}]}}',
    );
    const invalid = collect(geminiProvider);
    await expect(invalid).rejects.toMatchObject({ detail: { code: "invalidApiKey" } });
    await expect(invalid).rejects.toThrow("LLM gemini: invalidApiKey");

    respond(429, '{"error":{"details":[{"retryDelay":"12s"}]}}');
    await expect(collect(geminiProvider)).rejects.toMatchObject({
      detail: { code: "rateLimited", retryAfterMs: 12_000 },
    });

    respond(
      429,
      '{"error":{"message":"Quota exceeded: GenerateRequestsPerDayPerProjectPerModel"}}',
    );
    await expect(collect(geminiProvider)).rejects.toMatchObject({
      detail: { code: "quotaExhausted" },
    });
  });

  it("reports offline when fetch itself fails", async () => {
    mockFetch.mockRejectedValueOnce(new TypeError("Network request failed"));
    await expect(collect(geminiProvider)).rejects.toMatchObject({ detail: { code: "offline" } });
  });
});

describe("openai-compatible (groq)", () => {
  const groq = getProvider("groq");

  it("streams deltas until [DONE] with the minimal reasoning effort", async () => {
    respond(
      200,
      sse([
        { choices: [{ delta: { content: "Bon" } }] },
        { choices: [{ delta: { content: "jour" }, finish_reason: "stop" }] },
        "[DONE]",
      ]),
    );
    expect(await collect(groq)).toEqual([
      { kind: "delta", text: "Bon" },
      { kind: "delta", text: "jour" },
      { kind: "done", finishReason: "stop", usage: null },
    ]);
    const [url, init] = mockFetch.mock.calls[0] ?? [];
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(init?.headers.Authorization).toBe("Bearer test-key");
    expect(bodyOf()).toMatchObject({ stream: true, reasoning_effort: "low", max_tokens: 100 });
  });

  it("surfaces an error sent inside an open stream", async () => {
    respond(200, sse([{ error: { code: 429, message: "Rate limit exceeded" } }]));
    await expect(collect(groq)).rejects.toMatchObject({ detail: { code: "rateLimited" } });
  });

  it("uses retry-after seconds and asks for JSON Schema output when supported", async () => {
    respond(429, "{}", { "retry-after": "3" });
    await expect(
      groq.completeText(
        { ...REQUEST, responseFormat: { kind: "jsonSchema", name: "line", schema: {} } },
        CREDENTIALS,
      ),
    ).rejects.toMatchObject({ detail: { code: "rateLimited", retryAfterMs: 3000 } });
    expect(bodyOf().response_format).toEqual({
      type: "json_schema",
      json_schema: { name: "line", schema: {} },
    });
  });

  it("refuses to call without a key", async () => {
    await expect(groq.checkCredentials({ apiKey: null })).rejects.toMatchObject({
      detail: { code: "missingApiKey" },
    });
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
