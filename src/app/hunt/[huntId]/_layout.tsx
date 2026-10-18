import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Text } from "react-native";
import { fr } from "@/i18n/fr";
import { useHuntDraft } from "@/state/huntDraftStore";
import { LinkButton } from "@/ui/LinkButton";
import { Screen } from "@/ui/Screen";

export default function HuntLayout() {
  const { huntId } = useLocalSearchParams<{ huntId: string }>();
  const openHunt = useHuntDraft((s) => s.openHunt);
  const loadState = useHuntDraft((s) => s.loadState);
  const loadError = useHuntDraft((s) => s.loadError);
  const openId = useHuntDraft((s) => s.hunt?.id);

  useEffect(() => {
    void openHunt(huntId);
  }, [huntId, openHunt]);

  if (loadState === "ready" && openId === huntId) {
    return <Stack screenOptions={{ headerShown: false }} />;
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
      <Text accessibilityLiveRegion="polite" className="text-base text-ink">
        {message}
      </Text>
      {loadState === "notFound" || loadState === "error" ? (
        <LinkButton href="/" label={fr.notFound.backHome} />
      ) : null}
    </Screen>
  );
}
