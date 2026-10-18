import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { fr } from "@/i18n/fr";
import { SPIKE_DEFAULT_MODEL_ID } from "@/services/ai/spike/geminiStreamSpike";
import { Screen } from "@/ui/Screen";
import { useStreamingSpike } from "./useStreamingSpike";

const inputClass = "min-h-11 rounded-card border border-mist bg-white px-4 py-2 text-base text-ink";

export function StreamingSpikeScreen() {
  const [apiKey, setApiKey] = useState("");
  const [modelId, setModelId] = useState(SPIKE_DEFAULT_MODEL_ID);
  const [prompt, setPrompt] = useState<string>(fr.dev.defaultPrompt);
  const { state, start, stop } = useStreamingSpike();

  return (
    <Screen title={fr.dev.streamingTitle}>
      <Text className="text-ink text-sm">{fr.dev.apiKeyLabel}</Text>
      <TextInput
        accessibilityLabel={fr.dev.apiKeyLabel}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        value={apiKey}
        onChangeText={setApiKey}
        className={inputClass}
      />
      <Text className="text-ink text-sm">{fr.dev.modelLabel}</Text>
      <TextInput
        accessibilityLabel={fr.dev.modelLabel}
        autoCapitalize="none"
        autoCorrect={false}
        value={modelId}
        onChangeText={setModelId}
        className={inputClass}
      />
      <Text className="text-ink text-sm">{fr.dev.promptLabel}</Text>
      <TextInput
        accessibilityLabel={fr.dev.promptLabel}
        multiline
        value={prompt}
        onChangeText={setPrompt}
        className={`${inputClass} min-h-24`}
      />
      <Pressable
        accessibilityRole="button"
        disabled={!state.running && apiKey.trim() === ""}
        onPress={() => (state.running ? stop() : void start(apiKey.trim(), modelId.trim(), prompt))}
        className="min-h-11 items-center justify-center rounded-card bg-night px-5 py-3 active:opacity-80 disabled:opacity-40"
      >
        <Text className="font-semibold text-base text-parchment">
          {state.running ? fr.dev.stop : fr.dev.start}
        </Text>
      </Pressable>
      <View className="gap-1">
        <Text className="text-ink text-sm">{fr.dev.chunks(state.chunkCount)}</Text>
        {state.firstChunkMs !== null ? (
          <Text className="text-ink text-sm">TTFB {state.firstChunkMs} ms</Text>
        ) : null}
        {state.totalMs !== null ? (
          <Text className="text-ink text-sm">Total {state.totalMs} ms</Text>
        ) : null}
        {state.error ? (
          <Text className="text-coral text-sm">{fr.dev.error(state.error)}</Text>
        ) : null}
      </View>
      <Text selectable className="text-base text-ink leading-6">
        {state.output}
      </Text>
    </Screen>
  );
}
