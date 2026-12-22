import type { Ref } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fr } from "@/i18n/fr";
import { Button } from "@/ui/Button";
import { IssueList } from "@/ui/IssueList";
import { PageTitle } from "@/ui/PageTitle";
import { Pictogram } from "@/ui/Pictogram";
import { usePalette } from "@/ui/theme";
import { UniverseMotifFiller } from "@/ui/UniverseMotif";

type Props = {
  titleRef: Ref<Text>;
  total: number;
  conclusion: string;
  hidingSpot: string;
  saveFailed: boolean;
  onEnd: () => void;
  onReplay: () => void;
};

export function TreasureScreen({
  titleRef,
  total,
  conclusion,
  hidingSpot,
  saveFailed,
  onEnd,
  onReplay,
}: Props) {
  const palette = usePalette();
  return (
    <SafeAreaView role="main" className="bg-accent flex-1">
      <PageTitle title={fr.hunt.play} />
      <ScrollView contentContainerClassName="grow p-6">
        <View className="mx-auto w-full max-w-md grow">
          <View className="border-outline bg-surface-container self-center rounded-full border-2 px-4 py-1">
            <Text className="font-label text-label-md text-on-surface text-center">
              {fr.play.treasureBadge(total)}
            </Text>
          </View>

          {/* The two spacers (at least 32 px) centre the middle block. */}
          <UniverseMotifFiller className="min-h-8" />

          <View className="gap-6">
            <View className="rounded-card border-outline bg-surface-container h-36 w-36 items-center justify-center self-center border-2 border-b-4">
              <Pictogram name="trophy" size={72} color={palette.primary} />
            </View>
            <View className="gap-2">
              <Text
                ref={titleRef}
                tabIndex={-1}
                accessibilityRole="header"
                className="font-display text-display-lg-mobile text-on-accent text-center"
              >
                {fr.play.finished}
              </Text>
              <Text className="font-body text-body-lg text-on-accent text-center">
                {conclusion}
              </Text>
            </View>
            <View className="rounded-card border-outline bg-surface-container gap-1 border-2 p-4">
              <Text className="font-label text-label-md text-on-surface-variant">
                {fr.play.finalSpot}
              </Text>
              <Text className="font-title text-title-lg text-on-surface">{hidingSpot}</Text>
            </View>
          </View>

          <View className="min-h-8 flex-1" />

          <View className="gap-2">
            <View className={saveFailed ? "rounded-card bg-surface-container p-4" : "absolute"}>
              <IssueList messages={saveFailed ? [fr.play.saveFailed] : []} />
            </View>
            <Button label={fr.play.end} icon="home" onPress={onEnd} />
            <Button label={fr.play.replay} variant="secondary" onPress={onReplay} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
