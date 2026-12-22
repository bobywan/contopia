import type { PropsWithChildren, ReactNode, Ref } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import type { Hunt } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { universeShortName } from "@/i18n/universes";
import { PageTitle } from "@/ui/PageTitle";
import { Pictogram } from "@/ui/Pictogram";
import { StickyActionBar } from "@/ui/StickyActionBar";
import { usePalette } from "@/ui/theme";
import { UniverseMotifFiller } from "@/ui/UniverseMotif";

type Props = {
  hunt: Hunt;
  title: string;
  /** Focus target when the pressed control leaves the screen. */
  titleRef?: Ref<Text>;
  /** Drawn in the header, under the title. */
  progress?: ReactNode;
  /** Pinned under the scroll area. */
  action?: ReactNode;
  /** A new value remounts the scroll area, so it starts again from the top. */
  scrollKey?: string;
};

/** Play mode chrome: it replaces the builder header, so it owns the top safe area and offers no back arrow. */
export function PlayFrame({
  hunt,
  title,
  titleRef,
  progress,
  action,
  scrollKey,
  children,
}: PropsWithChildren<Props>) {
  const palette = usePalette();
  const theme = hunt.setup.theme;
  const name = universeShortName(theme);
  const universe =
    theme?.kind === "catalog" ? SETUP_CATALOG.find((o) => o.id === theme.optionId) : undefined;
  return (
    <SafeAreaView
      role="main"
      edges={["left", "right", "bottom"]}
      className="bg-surface-tint flex-1"
    >
      <PageTitle title={fr.hunt.play} />
      <SafeAreaView edges={["top"]} className="border-outline bg-header-bg border-b-2">
        <View className="mx-auto w-full max-w-3xl gap-3 p-4">
          <View className="flex-row items-center justify-between gap-3">
            <View className="min-w-0 flex-1">
              <View className="flex-row">
                {name ? (
                  <Text
                    numberOfLines={1}
                    className="font-label text-label-md text-on-header shrink"
                  >
                    {name}
                  </Text>
                ) : null}
                <Text className="font-label text-label-md text-on-header shrink-0">
                  {name ? " · " : ""}
                  {fr.play.master}
                </Text>
              </View>
              <Text
                ref={titleRef}
                tabIndex={-1}
                accessibilityRole="header"
                className="font-display text-headline-md text-on-header"
              >
                {title}
              </Text>
            </View>
            {universe ? (
              <View className="bg-accent h-12 w-12 items-center justify-center rounded-full">
                <Pictogram name={universe.illustrationId} size={24} color={palette.onAccent} />
              </View>
            ) : null}
          </View>
          {progress}
        </View>
      </SafeAreaView>
      <ScrollView key={scrollKey} className="flex-1" contentContainerClassName="grow p-4">
        <View className="mx-auto w-full max-w-3xl grow">
          <View className="gap-6">{children}</View>
          <UniverseMotifFiller />
        </View>
      </ScrollView>
      {action ? <StickyActionBar>{action}</StickyActionBar> : null}
    </SafeAreaView>
  );
}
