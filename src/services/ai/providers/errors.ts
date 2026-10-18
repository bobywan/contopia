import type { StreamResponse } from "../transport/types";
import { LlmError, type LlmErrorCode, type ProviderId } from "../types";

const DAILY_QUOTA = /per ?day|perday|\bRPD\b|\bTPD\b|daily/i;

/** Parses `Retry-After` seconds or Gemini's `"retryDelay": "30s"`. */
function retryAfterMs(response: StreamResponse, body: string): number | undefined {
  const header = Number(response.headers.get("retry-after"));
  if (Number.isFinite(header) && header > 0) return header * 1000;
  const delay = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(body)?.[1];
  return delay ? Number(delay) * 1000 : undefined;
}

function codeForStatus(status: number, body: string): LlmErrorCode {
  if (status === 401 || status === 403) return "invalidApiKey";
  // Gemini answers a bad key with 400 API_KEY_INVALID.
  if (status === 400 && /API_KEY_INVALID|API key not valid/i.test(body)) return "invalidApiKey";
  if (status === 402) return "quotaExhausted";
  if (status === 429) return DAILY_QUOTA.test(body) ? "quotaExhausted" : "rateLimited";
  if (status === 408 || status === 504) return "timeout";
  if (status === 404 || status >= 500) return "providerUnavailable";
  return "unknown";
}

/** The body is read only to classify the error; it never reaches the message. */
export async function errorFromResponse(
  providerId: ProviderId,
  response: StreamResponse,
): Promise<LlmError> {
  const body = await response.text().catch(() => "");
  const code = codeForStatus(response.status, body);
  const retryAfter = code === "rateLimited" ? retryAfterMs(response, body) : undefined;
  return new LlmError({
    code,
    providerId,
    httpStatus: response.status,
    ...(retryAfter === undefined ? {} : { retryAfterMs: retryAfter }),
  });
}

/** Error object sent inside an already-open stream (`{"error":{"code":429,...}}`). */
export function errorFromStreamPayload(providerId: ProviderId, error: unknown): LlmError {
  const status = typeof error === "object" && error && "code" in error ? Number(error.code) : 0;
  return new LlmError({ code: codeForStatus(status, JSON.stringify(error)), providerId });
}

export function errorFromFailure(
  providerId: ProviderId,
  error: unknown,
  signal: AbortSignal | undefined,
): LlmError {
  if (error instanceof LlmError) return error;
  if (signal?.aborted) return new LlmError({ code: "aborted", providerId }, { cause: error });
  // fetch rejects with a TypeError when the network (or CORS) fails.
  const code: LlmErrorCode = error instanceof TypeError ? "offline" : "unknown";
  return new LlmError({ code, providerId }, { cause: error });
}

const MAX_RETRIES = 2;
const MAX_WAIT_MS = 60_000;

export interface RetryOptions {
  signal?: AbortSignal | undefined;
  sleep?: (ms: number) => Promise<void>;
}

export const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Delay before retry number `attempt + 1`, or null when the error must surface now. */
export function retryDelayMs(
  error: unknown,
  attempt: number,
  signal: AbortSignal | undefined,
): number | null {
  if (!(error instanceof LlmError) || !error.isRetryable) return null;
  if (attempt >= MAX_RETRIES || signal?.aborted) return null;
  const wait = error.detail.retryAfterMs ?? 1000 * 2 ** attempt;
  return wait > MAX_WAIT_MS ? null : wait;
}

/** Retries retryable LlmErrors at most twice, honouring `retryAfterMs`, with exponential backoff. */
export async function withRetry<T>(
  run: () => Promise<T>,
  { signal, sleep = defaultSleep }: RetryOptions = {},
): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      const wait = retryDelayMs(error, attempt, signal);
      if (wait === null) throw error;
      await sleep(wait);
    }
  }
}
