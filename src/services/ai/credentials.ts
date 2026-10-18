import { secretStore } from "@/services/secrets/secretStore";
import type { SaveOptions, StoredCredential } from "@/services/secrets/types";
import { PROVIDER_CONFIG } from "./providers/config";
import { availableProviders, getProvider } from "./providers/registry";
import { type ActiveProvider, LlmError, type ProviderCredentials, type ProviderId } from "./types";

/** Read at call time and handed to one request; never kept in a store. */
export async function loadCredentials(providerId: ProviderId): Promise<ProviderCredentials> {
  const stored = await secretStore.load();
  if (stored?.providerId !== providerId) {
    if (PROVIDER_CONFIG[providerId].requiresApiKey) {
      throw new LlmError({ code: "missingApiKey", providerId });
    }
    return { apiKey: null };
  }
  return stored.baseUrl
    ? { apiKey: stored.apiKey, baseUrl: stored.baseUrl }
    : { apiKey: stored.apiKey };
}

/** Provider the parent configured, if it is still available in this build. */
export async function loadActiveProvider(): Promise<ActiveProvider | null> {
  const stored = await secretStore.load();
  if (!stored || !availableProviders().some((config) => config.id === stored.providerId)) {
    return null;
  }
  return {
    providerId: stored.providerId,
    modelId: PROVIDER_CONFIG[stored.providerId].defaultModelId,
  };
}

/** Saves the credential only once the provider accepted it. Throws LlmError. */
export async function verifyAndSaveCredential(
  credential: StoredCredential,
  options: SaveOptions,
  signal?: AbortSignal,
): Promise<void> {
  const { baseUrl, apiKey } = credential;
  await getProvider(credential.providerId).checkCredentials(
    baseUrl ? { apiKey, baseUrl } : { apiKey },
    signal,
  );
  await secretStore.save(credential, options);
}

export function forgetCredential(): Promise<void> {
  return secretStore.clear();
}
