import { streamFetch } from "../transport/streamFetch";
import type { StreamRequestInit, StreamResponse } from "../transport/types";
import type { ProviderId } from "../types";
import { errorFromFailure, errorFromResponse } from "./errors";

/** Throws an LlmError for network failures and non-2xx answers. */
export async function fetchOk(
  providerId: ProviderId,
  url: string,
  init: StreamRequestInit,
): Promise<StreamResponse> {
  let response: StreamResponse;
  try {
    response = await streamFetch(url, init);
  } catch (error) {
    throw errorFromFailure(providerId, error, init.signal);
  }
  if (!response.ok) throw await errorFromResponse(providerId, response);
  return response;
}

export function signalInit(signal: AbortSignal | undefined): { signal?: AbortSignal } {
  return signal ? { signal } : {};
}
