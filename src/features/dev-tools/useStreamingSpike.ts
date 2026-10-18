import { useCallback, useEffect, useRef, useState } from "react";

import { streamGeminiSpike } from "@/services/ai/spike/geminiStreamSpike";

export interface StreamingSpikeState {
  output: string;
  chunkCount: number;
  firstChunkMs: number | null;
  totalMs: number | null;
  running: boolean;
  error: string | null;
}

const INITIAL_STATE: StreamingSpikeState = {
  output: "",
  chunkCount: 0,
  firstChunkMs: null,
  totalMs: null,
  running: false,
  error: null,
};

export function useStreamingSpike() {
  const [state, setState] = useState<StreamingSpikeState>(INITIAL_STATE);
  const controllerRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => controllerRef.current?.abort(), []);

  useEffect(() => stop, [stop]);

  const start = useCallback(async (apiKey: string, modelId: string, prompt: string) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const startedAt = Date.now();
    setState({ ...INITIAL_STATE, running: true });

    try {
      for await (const text of streamGeminiSpike({
        apiKey,
        modelId,
        prompt,
        signal: controller.signal,
      })) {
        setState((s) => ({
          ...s,
          output: s.output + text,
          chunkCount: s.chunkCount + 1,
          firstChunkMs: s.firstChunkMs ?? Date.now() - startedAt,
        }));
      }
      setState((s) => ({ ...s, running: false, totalMs: Date.now() - startedAt }));
    } catch (error) {
      const message = controller.signal.aborted
        ? "aborted"
        : error instanceof Error
          ? error.message
          : "unknown";
      setState((s) => ({ ...s, running: false, error: message }));
    }
  }, []);

  return { state, start, stop };
}
