import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { HuntSummary } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { Button } from "@/ui/Button";
import { LinkButton } from "@/ui/LinkButton";
import { Screen } from "@/ui/Screen";
import { useHuntLibrary } from "./useHuntLibrary";

function huntMeta(hunt: HuntSummary): string {
  return [
    hunt.ageBand ? fr.ageBand[hunt.ageBand] : null,
    fr.home.stepCount(hunt.stepCount),
    fr.home.status[hunt.status],
    fr.home.updatedOn(new Date(hunt.updatedAt).toLocaleDateString("fr-FR")),
  ]
    .filter(Boolean)
    .join(" · ");
}

/** `banner` lets the route mount another feature's card (install help) without a cross-feature import. */
export function HomeScreen({ banner }: { banner?: ReactNode }) {
  const { hunts, notice, createHunt, importHunt, exportHunt } = useHuntLibrary();

  return (
    <Screen title={fr.home.title}>
      {banner}
      <Button label={fr.home.newHunt} onPress={() => void createHunt()} />
      <Button label={fr.home.importHunt} variant="secondary" onPress={() => void importHunt()} />

      {notice ? (
        <Text
          accessibilityLiveRegion="polite"
          className={`text-base ${notice.kind === "error" ? "text-coral" : "text-leaf"}`}
        >
          {notice.message}
        </Text>
      ) : null}

      {hunts?.length === 0 ? <Text className="text-base text-ink">{fr.home.empty}</Text> : null}

      {hunts?.map((hunt) => (
        <View key={hunt.id} className="gap-3 rounded-card bg-white p-4">
          <Text className="font-semibold text-lg text-night">{hunt.title || fr.home.untitled}</Text>
          <Text className="text-ink text-sm">{huntMeta(hunt)}</Text>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <LinkButton
                href={{ pathname: "/hunt/[huntId]/setup", params: { huntId: hunt.id } }}
                label={fr.home.open}
              />
            </View>
            <View className="flex-1">
              <Button
                label={fr.home.export}
                variant="secondary"
                onPress={() => void exportHunt(hunt.id)}
              />
            </View>
          </View>
        </View>
      ))}

      <LinkButton href="/settings" label={fr.home.settings} />
      {__DEV__ ? <LinkButton href="/dev/streaming" label={fr.dev.streamingTitle} /> : null}
    </Screen>
  );
}
