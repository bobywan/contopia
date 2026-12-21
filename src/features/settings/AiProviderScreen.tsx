import { useState } from "react";
import { Linking, Switch, Text, TextInput, View } from "react-native";
import { fr } from "@/i18n/fr";
import { PROVIDER_CONFIG } from "@/services/ai/providers/config";
import { availableProviders } from "@/services/ai/providers/registry";
import type { ProviderId } from "@/services/ai/types";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { Screen } from "@/ui/Screen";
import { Section } from "@/ui/Section";
import { type AiProviderStatus, useAiProvider } from "./useAiProvider";

const inputClass =
  "min-h-12 rounded-card border-2 border-outline bg-white px-4 py-2 text-base text-ink";

function statusMessage(status: AiProviderStatus): string | null {
  if (status.kind === "checking") return fr.ai.checking;
  if (status.kind === "saved") return fr.ai.saved;
  if (status.kind === "forgotten") return fr.ai.forgotten;
  if (status.kind === "error") return fr.ai.errors[status.code];
  return null;
}

export function AiProviderScreen() {
  const { active, status, save, forget } = useAiProvider();
  const [providerId, setProviderId] = useState<ProviderId>("gemini");
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState(PROVIDER_CONFIG.ollama.baseUrl);
  const [remember, setRemember] = useState(true);
  const config = PROVIDER_CONFIG[providerId];
  const message = statusMessage(status);

  const onSave = async () => {
    const saved = await save({
      providerId,
      apiKey: config.requiresApiKey ? apiKey.trim() : null,
      baseUrl: config.devOnly ? baseUrl.trim() : null,
      remember,
    });
    if (saved) setApiKey("");
  };

  return (
    <Screen title={fr.settings.aiProvider}>
      <Text className="text-ink text-base">{fr.ai.intro}</Text>
      <Text accessibilityLiveRegion="polite" className="text-night text-base font-semibold">
        {active === undefined
          ? fr.ai.loading
          : active
            ? fr.ai.current(PROVIDER_CONFIG[active].displayName)
            : fr.ai.none}
      </Text>
      {active ? (
        <Button label={fr.ai.forget} variant="secondary" onPress={() => void forget()} />
      ) : null}

      <Section title={fr.ai.provider}>
        <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2">
          {availableProviders().map((candidate) => (
            <Chip
              key={candidate.id}
              label={candidate.displayName}
              selected={candidate.id === providerId}
              onPress={() => setProviderId(candidate.id)}
            />
          ))}
        </View>
        <Text className="text-ink text-sm">{fr.ai.notices[providerId]}</Text>
      </Section>

      <Section title={fr.ai.getKey}>
        {fr.ai.keySteps[providerId].map((step, index) => (
          <Text key={step} className="text-ink text-base">
            {`${index + 1}. ${step}`}
          </Text>
        ))}
        {config.keyUrl ? (
          <Button
            label={fr.ai.openKeyPage(config.displayName)}
            variant="secondary"
            onPress={() => void Linking.openURL(config.keyUrl ?? "")}
          />
        ) : null}
      </Section>

      <Section title={config.requiresApiKey ? fr.ai.keyLabel : fr.ai.baseUrlLabel}>
        {config.requiresApiKey ? (
          <TextInput
            accessibilityLabel={fr.ai.keyLabel}
            placeholder={fr.ai.keyPlaceholder}
            value={apiKey}
            onChangeText={setApiKey}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect={false}
            className={inputClass}
          />
        ) : (
          <TextInput
            accessibilityLabel={fr.ai.baseUrlLabel}
            value={baseUrl}
            onChangeText={setBaseUrl}
            autoCapitalize="none"
            autoCorrect={false}
            inputMode="url"
            className={inputClass}
          />
        )}
        <View className="flex-row items-center gap-3">
          <Switch
            accessibilityLabel={fr.ai.remember}
            value={remember}
            onValueChange={setRemember}
          />
          <Text className="text-ink flex-1 text-base">{fr.ai.remember}</Text>
        </View>
        <Text className="text-ink text-sm">{fr.ai.rememberHelp}</Text>
      </Section>

      <Section title={fr.ai.dataTitle}>
        <Text className="text-ink text-base">{fr.ai.dataSent}</Text>
      </Section>

      <Button
        label={fr.ai.save}
        disabled={status.kind === "checking" || (config.requiresApiKey && apiKey.trim() === "")}
        onPress={() => void onSave()}
      />
      {message ? (
        <Text
          accessibilityLiveRegion="polite"
          className={`text-base ${status.kind === "error" ? "text-coral" : "text-leaf"}`}
        >
          {message}
        </Text>
      ) : null}
    </Screen>
  );
}
