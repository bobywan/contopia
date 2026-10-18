// Sprint 0 spike: proves token streaming on web, iOS and Android. Replaced by providers/gemini.ts in sprint 3.
import { readSseData } from "../transport/sse";
import { streamFetch } from "../transport/streamFetch";

export const SPIKE_DEFAULT_MODEL_ID = "gemini-3.8-flash";

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

export interface GeminiSpikeRequest {
  apiKey: string;
  modelId: string;
  prompt: string;
  signal: AbortSignal;
}

interface GeminiChunk {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}

export class SpikeHttpError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
    this.name = "SpikeHttpError";
  }
}

export async function* streamGeminiSpike({
  apiKey,
  modelId,
  prompt,
  signal,
}: GeminiSpikeRequest): AsyncGenerator<string> {
  const url = `${GEMINI_BASE_URL}/models/${encodeURIComponent(modelId)}:streamGenerateContent?alt=sse`;
  const response = await streamFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }] }),
    signal,
  });
  if (!response.ok || !response.body) throw new SpikeHttpError(response.status);

  for await (const data of readSseData(response.body)) {
    const chunk = JSON.parse(data) as GeminiChunk;
    const text =
      chunk.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    if (text) yield text;
  }
}
