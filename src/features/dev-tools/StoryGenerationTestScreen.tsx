import { useState } from "react";
import { Text, View } from "react-native";
import type { AgeBand } from "@/domain/types";
import { fr } from "@/i18n/fr";
import type { ModelLine } from "@/services/ai/types";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { Screen } from "@/ui/Screen";
import { useStoryGenerationTest } from "./useStoryGenerationTest";

const AGE_BANDS: readonly AgeBand[] = ["age4to6", "age7to9", "age10plus"];

function lineText(line: ModelLine): string {
  if (line.type !== "step") return `[${line.type}] ${line.text}`;
  return `[${line.position} · ${line.kind}] ${line.riddle}\n→ ${line.hints.join(" / ")}\n✓ ${line.answer}`;
}

export function StoryGenerationTestScreen() {
  const [ageBand, setAgeBand] = useState<AgeBand>("age4to6");
  const { state, start, stop } = useStoryGenerationTest();

  return (
    <Screen title={fr.dev.streamingTitle}>
      <Text className="font-body text-body-md text-on-surface">{fr.dev.help}</Text>
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2">
        {AGE_BANDS.map((band) => (
          <Chip
            key={band}
            label={fr.ageBand[band]}
            selected={band === ageBand}
            onPress={() => setAgeBand(band)}
          />
        ))}
      </View>
      <Button
        label={state.running ? fr.dev.stop : fr.dev.start}
        onPress={() => (state.running ? stop() : void start(ageBand))}
      />
      <View accessibilityLiveRegion="polite" className="gap-1">
        <Text className="font-body text-body-md text-on-surface">
          {fr.dev.lines(state.lines.length)}
        </Text>
        <Text className="font-body text-body-md text-on-surface">
          {fr.dev.timing(state.firstLineMs, state.totalMs)}
        </Text>
        {state.missing.length > 0 ? (
          <Text className="font-body text-body-md text-error">
            {fr.dev.missing(state.missing.join(", "))}
          </Text>
        ) : null}
        {state.rejected.map((issues, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: append-only list
          <Text key={index} className="font-body text-body-md text-error">
            {fr.dev.rejected(issues)}
          </Text>
        ))}
        {state.error ? (
          <Text className="font-body text-body-md text-error">{fr.ai.errors[state.error]}</Text>
        ) : null}
      </View>
      {state.lines.map((line) => (
        <Text
          key={line.type === "step" ? `step-${line.position}` : line.type}
          selectable
          className="rounded-card bg-surface-container font-body text-body-md text-on-surface p-3"
        >
          {lineText(line)}
        </Text>
      ))}
    </Screen>
  );
}
