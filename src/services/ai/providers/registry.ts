import { LlmError, type LlmProvider, type ProviderId } from "../types";
import { PROVIDER_CONFIG, type ProviderConfig } from "./config";
import { geminiProvider } from "./gemini";
import { createOpenAiCompatibleProvider } from "./openaiCompatible";

const PROVIDERS: Readonly<Record<ProviderId, LlmProvider>> = {
  gemini: geminiProvider,
  groq: createOpenAiCompatibleProvider(PROVIDER_CONFIG.groq),
  openrouter: createOpenAiCompatibleProvider(PROVIDER_CONFIG.openrouter),
  ollama: createOpenAiCompatibleProvider(PROVIDER_CONFIG.ollama),
};

const isAvailable = (config: ProviderConfig) => __DEV__ || !config.devOnly;

/** Providers the parent may pick; dev-only ones never appear in production builds. */
export function availableProviders(): ProviderConfig[] {
  return Object.values(PROVIDER_CONFIG).filter(isAvailable);
}

export function getProvider(providerId: ProviderId): LlmProvider {
  if (!isAvailable(PROVIDER_CONFIG[providerId])) {
    throw new LlmError({ code: "providerUnavailable", providerId });
  }
  return PROVIDERS[providerId];
}
