import { Stack, useLocalSearchParams, useSegments } from "expo-router";
import { useEffect } from "react";
import { Text, View } from "react-native";
import { stepIndexOf } from "@/domain/builderSteps";
import { BuilderHeader } from "@/features/builder/BuilderHeader";
import { BuilderSteps } from "@/features/builder/BuilderSteps";
import { fr } from "@/i18n/fr";
import { useHuntDraft } from "@/state/huntDraftStore";
import { LinkButton } from "@/ui/LinkButton";
import { BuilderChromeContext, Screen } from "@/ui/Screen";
import { UniverseTheme } from "@/ui/UniverseTheme";

export default function HuntLayout() {
  const { huntId } = useLocalSearchParams<{ huntId: string }>();
  const openHunt = useHuntDraft((s) => s.openHunt);
  const loadState = useHuntDraft((s) => s.loadState);
  const loadError = useHuntDraft((s) => s.loadError);
  const hunt = useHuntDraft((s) => s.hunt);
  const openId = hunt?.id;
  const segment = useSegments().at(-1);
  const step = stepIndexOf(segment);

  useEffect(() => {
    void openHunt(huntId);
  }, [huntId, openHunt]);

  if (loadState === "ready" && openId === huntId) {
    // The universe theme starts at step 2; step 1 keeps the default theme.
    const themed = step >= 1;
    const theme = hunt?.setup.theme;
    return (
      <BuilderChromeContext.Provider value>
        <UniverseTheme
          className="flex-1"
          universe={themed && theme?.kind === "catalog" ? theme.optionId : undefined}
        >
          {/* Play mode has its own header: a back arrow here would skip the hold-to-quit gate. */}
          {hunt && segment !== "play" ? (
            <BuilderHeader hunt={hunt} step={Math.max(step, 0)} themed={themed} />
          ) : null}
          {/* Same tree at every width and on "play": moving the Stack would remount the screen and lose typed text. */}
          <View className="lg:bg-surface flex-1 lg:flex-row">
            {hunt && segment !== "play" ? (
              <BuilderSteps hunt={hunt} step={Math.max(step, 0)} />
            ) : null}
            <View className="flex-1">
              <Stack screenOptions={{ headerShown: false }} />
            </View>
          </View>
        </UniverseTheme>
      </BuilderChromeContext.Provider>
    );
  }
  const message =
    loadState === "notFound"
      ? fr.hunt.notFound
      : loadState === "error"
        ? loadError === "futureVersion"
          ? fr.hunt.futureVersion
          : fr.hunt.unreadable
        : fr.hunt.loading;
  return (
    <Screen title={fr.app.name}>
      <Text accessibilityLiveRegion="polite" className="font-body text-body-md text-on-surface">
        {message}
      </Text>
      {loadState === "notFound" || loadState === "error" ? (
        <LinkButton href="/" label={fr.notFound.backHome} />
      ) : null}
    </Screen>
  );
}
