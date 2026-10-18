import { z } from "zod";
import type { ProviderId } from "@/services/ai/types";

/** The single AI credential of this device: choosing another provider replaces it. */
export interface StoredCredential {
  providerId: ProviderId;
  apiKey: string | null;
  /** Dev-only (ollama on the LAN). */
  baseUrl?: string;
}

export interface SaveOptions {
  /** false keeps the key in memory only, until the app is closed. */
  remember: boolean;
}

export interface SecretStore {
  load(): Promise<StoredCredential | null>;
  save(credential: StoredCredential, options: SaveOptions): Promise<void>;
  clear(): Promise<void>;
}

const credentialSchema = z.object({
  providerId: z.enum(["gemini", "groq", "openrouter", "ollama"]),
  apiKey: z.string().min(1).nullable(),
  baseUrl: z.url().optional(),
});

/** Stored bytes are untrusted: anything unreadable counts as "no key". */
export function parseCredential(json: string | null): StoredCredential | null {
  if (!json) return null;
  try {
    const result = credentialSchema.safeParse(JSON.parse(json));
    if (!result.success) return null;
    const { baseUrl, ...rest } = result.data;
    return baseUrl ? { ...rest, baseUrl } : rest;
  } catch {
    return null;
  }
}
