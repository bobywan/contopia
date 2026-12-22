import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  forgetCredential,
  loadActiveProvider,
  verifyAndSaveCredential,
} from "@/services/ai/credentials";
import { LlmError, type LlmErrorCode, type ProviderId } from "@/services/ai/types";

export type AiProviderStatus =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "saved" }
  | { kind: "forgotten" }
  | { kind: "error"; code: LlmErrorCode };

export interface SaveRequest {
  providerId: ProviderId;
  apiKey: string | null;
  baseUrl: string | null;
  remember: boolean;
}

/** `active` is undefined while loading; the key itself never reaches React state. */
export function useAiProvider() {
  const [active, setActive] = useState<ProviderId | null | undefined>(undefined);
  const [status, setStatus] = useState<AiProviderStatus>({ kind: "idle" });
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  // Read again on focus: the settings page stays mounted while the key changes above it.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      loadActiveProvider()
        .then((provider) => !cancelled && setActive(provider?.providerId ?? null))
        .catch(() => !cancelled && setActive(null));
      return () => {
        cancelled = true;
      };
    }, []),
  );

  const save = useCallback(async ({ providerId, apiKey, baseUrl, remember }: SaveRequest) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setStatus({ kind: "checking" });
    try {
      await verifyAndSaveCredential(
        { providerId, apiKey, ...(baseUrl ? { baseUrl } : {}) },
        { remember },
        controller.signal,
      );
      setActive(providerId);
      setStatus({ kind: "saved" });
      return true;
    } catch (error) {
      if (!controller.signal.aborted) {
        setStatus({
          kind: "error",
          code: error instanceof LlmError ? error.detail.code : "unknown",
        });
      }
      return false;
    }
  }, []);

  const forget = useCallback(async () => {
    controllerRef.current?.abort();
    await forgetCredential();
    setActive(null);
    setStatus({ kind: "forgotten" });
  }, []);

  return { active, status, save, forget };
}
