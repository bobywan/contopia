import type { ProviderDescriptor, ProviderId } from "../types";

export interface ProviderConfig extends ProviderDescriptor {
  baseUrl: string;
  /** Page where the parent creates a key; null for keyless dev providers. */
  keyUrl: string | null;
  /** GET path that fails with 401/403 on a bad key (a public model list would not). */
  credentialsCheckPath: string;
  /** Minimal reasoning settings, merged into `generationConfig` (Gemini) or the body (OpenAI-compatible). */
  extraBody: Readonly<Record<string, unknown>>;
}

// Plain data (no __DEV__, no imports with side effects): scripts/build-web.mjs reads it to build the CSP.
// Model ids checked against the provider docs on 2026-10-18; re-check before changing them.
export const PROVIDER_CONFIG: Readonly<Record<ProviderId, ProviderConfig>> = {
  gemini: {
    id: "gemini",
    displayName: "Google Gemini",
    requiresApiKey: true,
    devOnly: false,
    defaultModelId: "gemini-3.8-flash",
    capabilities: { streaming: true, jsonSchemaOutput: true },
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    keyUrl: "https://aistudio.google.com/apikey",
    credentialsCheckPath: "/models",
    // gemini-3.8-flash only lists low/medium/high thinking levels.
    extraBody: { thinkingConfig: { thinkingLevel: "LOW" } },
  },
  groq: {
    id: "groq",
    displayName: "Groq",
    requiresApiKey: true,
    devOnly: false,
    defaultModelId: "openai/gpt-oss-120b",
    capabilities: { streaming: true, jsonSchemaOutput: true },
    baseUrl: "https://api.groq.com/openai/v1",
    keyUrl: "https://console.groq.com/keys",
    credentialsCheckPath: "/models",
    extraBody: { reasoning_effort: "low", reasoning_format: "hidden" },
  },
  openrouter: {
    id: "openrouter",
    displayName: "OpenRouter",
    requiresApiKey: true,
    devOnly: false,
    // ponytail: OpenRouter's `:free` catalogue changes often; if this id disappears, pick another `:free` id.
    defaultModelId: "google/gemma-4-31b-it:free",
    capabilities: { streaming: true, jsonSchemaOutput: false },
    baseUrl: "https://openrouter.ai/api/v1",
    keyUrl: "https://openrouter.ai/settings/keys",
    credentialsCheckPath: "/key",
    extraBody: {},
  },
  ollama: {
    id: "ollama",
    displayName: "Ollama (dev)",
    requiresApiKey: false,
    devOnly: true,
    defaultModelId: "gemma4:12b",
    capabilities: { streaming: true, jsonSchemaOutput: false },
    baseUrl: "http://localhost:11434/v1",
    keyUrl: null,
    credentialsCheckPath: "/models",
    extraBody: {},
  },
};

/** Origins the production web build may call (CSP connect-src). */
export function productionOrigins(): string[] {
  return Object.values(PROVIDER_CONFIG)
    .filter((config) => !config.devOnly)
    .map((config) => new URL(config.baseUrl).origin);
}
