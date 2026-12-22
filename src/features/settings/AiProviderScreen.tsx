import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, Text, TextInput, View } from "react-native";
import { fr } from "@/i18n/fr";
import { PROVIDER_CONFIG } from "@/services/ai/providers/config";
import { availableProviders } from "@/services/ai/providers/registry";
import type { ProviderId } from "@/services/ai/types";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { Pictogram } from "@/ui/Pictogram";
import { Screen } from "@/ui/Screen";
import { Section } from "@/ui/Section";
import { usePalette } from "@/ui/theme";
import { type AiProviderStatus, useAiProvider } from "./useAiProvider";

const inputClass =
  "min-h-12 rounded-field border-2 border-outline bg-surface px-4 py-2 font-body text-body-md text-on-surface";

function statusMessage(status: AiProviderStatus): string | null {
  if (status.kind === "checking") return fr.ai.checking;
  if (status.kind === "saved") return fr.ai.saved;
  if (status.kind === "forgotten") return fr.ai.forgotten;
  if (status.kind === "error") return fr.ai.errors[status.code];
  return null;
}

export function AiProviderScreen() {
  const { active, status, save, forget } = useAiProvider();
  const router = useRouter();
  const palette = usePalette();
  // Set when the parent came from the story step: saving or going back leads there.
  // A repeated query parameter arrives as an array: ignore it rather than build "a,b".
  const param = useLocalSearchParams<{ huntId?: string | string[] }>().huntId;
  const huntId = typeof param === "string" ? param : undefined;
  // Pop back to the story screen below (it reloads the key on focus); navigate only on a deep link.
  const backToStory = () => {
    if (!huntId) return;
    if (router.canGoBack()) router.back();
    else router.navigate({ pathname: "/hunt/[huntId]/story", params: { huntId } });
  };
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
    if (!saved) return;
    setApiKey("");
    backToStory();
  };

  return (
    <Screen
      title={fr.settings.aiProvider}
      // From the story step, the only way back is the story.
      back={huntId ? undefined : { href: "/settings", label: fr.settings.backSettings }}
      headerAction={
        huntId ? (
          <Button label={fr.ai.backToStory} variant="secondary" onPress={backToStory} />
        ) : undefined
      }
    >
      <Text className="font-body text-body-md text-on-surface">{fr.ai.intro}</Text>
      <Text accessibilityLiveRegion="polite" className="font-title text-title-md text-on-surface">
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
        <Text className="font-body text-label-md text-on-surface-variant">
          {fr.ai.notices[providerId]}
        </Text>
      </Section>

      <Section title={fr.ai.getKey}>
        {fr.ai.keySteps[providerId].map((step, index) => (
          <View key={step} className="flex-row items-center gap-3">
            <View className="bg-accent h-7 w-7 items-center justify-center rounded-full">
              <Text className="font-label text-label-md text-on-accent">{index + 1}</Text>
            </View>
            <Text className="font-body text-body-md text-on-surface flex-1">{step}</Text>
          </View>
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
        {/* One control for the whole row; a toggle button, so that Space works on the web. */}
        <Pressable
          accessibilityRole="button"
          aria-pressed={remember}
          // React Native has no aria-pressed: this is what VoiceOver and TalkBack read.
          accessibilityState={{ selected: remember }}
          accessibilityLabel={fr.ai.remember}
          onPress={() => setRemember(!remember)}
          className="min-h-12 flex-row items-center gap-3 active:opacity-80"
        >
          <Pictogram
            name={remember ? "toggle-switch" : "toggle-switch-off-outline"}
            size={48}
            color={remember ? palette.primary : palette.onSurfaceVariant}
          />
          <Text className="font-body text-body-md text-on-surface flex-1">{fr.ai.remember}</Text>
        </Pressable>
        <Text className="font-body text-label-md text-on-surface-variant">
          {fr.ai.rememberHelp}
        </Text>
      </Section>

      <Section title={fr.ai.dataTitle}>
        <Text className="font-body text-body-md text-on-surface">{fr.ai.dataSent}</Text>
      </Section>

      <Button
        label={fr.ai.save}
        disabled={status.kind === "checking" || (config.requiresApiKey && apiKey.trim() === "")}
        onPress={() => void onSave()}
      />
      {message ? (
        <View accessibilityLiveRegion="polite" className="flex-row items-start gap-2">
          <Pictogram
            name={status.kind === "error" ? "alert-circle-outline" : "check-circle"}
            size={20}
            color={status.kind === "error" ? palette.error : palette.success}
          />
          <Text
            className={`font-body text-body-md flex-1 ${status.kind === "error" ? "text-error" : "text-success"}`}
          >
            {message}
          </Text>
        </View>
      ) : null}
    </Screen>
  );
}
