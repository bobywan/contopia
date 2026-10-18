import type { StreamFetch } from "./types";

export const streamFetch: StreamFetch = (url, init) => globalThis.fetch(url, init);
