export interface StreamRequestInit {
  method: "GET" | "POST";
  headers: Record<string, string>;
  body?: string;
  signal?: AbortSignal;
}

/** Subset of the Fetch Response shared by browser fetch and expo/fetch. */
export interface StreamResponse {
  ok: boolean;
  status: number;
  headers: { get(name: string): string | null };
  body: ReadableStream<Uint8Array> | null;
  text(): Promise<string>;
}

export type StreamFetch = (url: string, init: StreamRequestInit) => Promise<StreamResponse>;
