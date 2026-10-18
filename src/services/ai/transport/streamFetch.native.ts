import { fetch } from "expo/fetch";

import type { StreamFetch } from "./types";

// React Native's built-in fetch does not expose a readable response body; expo/fetch does.
export const streamFetch: StreamFetch = (url, init) => fetch(url, init);
