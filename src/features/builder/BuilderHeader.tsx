import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BUILDER_STEPS } from "@/domain/builderSteps";
import type { Hunt } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { universeShortName } from "@/i18n/universes";
import { IconButton } from "@/ui/IconButton";
import { PageTitle } from "@/ui/PageTitle";
import { Pictogram } from "@/ui/Pictogram";
import { Stepper } from "@/ui/Stepper";
import { usePalette } from "@/ui/theme";
import { useBuilderSteps } from "./BuilderSteps";

type Props = {
  hunt: Hunt;
  /** Index in `BUILDER_STEPS`. */
  step: number;
  /** Universe-colored from step 2 on; step 1 keeps the neutral bar. */
  themed: boolean;
};

/** "Étape n sur 5 · Univers" header with the five-step progress bar; finished steps lead back to their screen. The bar gives way to `BuilderSteps` from `lg:`. */
export function BuilderHeader({ hunt, step, themed }: Props) {
  const router = useRouter();
  const palette = usePalette();
  const { go, names, total, items } = useBuilderSteps(hunt, step);
  const universe = themed ? universeShortName(hunt.setup.theme) : undefined;
  const subtle = themed ? "text-on-header" : "text-on-surface-variant";

  return (
    <SafeAreaView
      role="banner"
      edges={["top", "left", "right"]}
      className={`border-outline border-b-2 ${themed ? "bg-header-bg" : "bg-surface-container"}`}
    >
      <PageTitle title={names[step] ?? fr.app.name} />
      <View className="px-6 pt-4 lg:pb-4">
        <View className="mx-auto w-full max-w-3xl gap-1 lg:max-w-none">
          <View className="flex-row items-center justify-between gap-2">
            {/* Desktop: 256 px step column + the 48 px slot on the right, so the title centers over the content. */}
            <View className="lg:w-[304px]">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  step > 0 ? fr.builder.backTo(names[step - 1] ?? "") : fr.builder.backHome
                }
                onPress={() => (step > 0 ? go(step - 1) : router.navigate("/"))}
                className={`h-12 w-12 items-center justify-center rounded-full border-2 active:opacity-80 ${themed ? "border-on-header/60" : "border-outline"}`}
              >
                <Pictogram
                  name="arrow-left"
                  size={24}
                  color={themed ? palette.onHeader : palette.onSurface}
                />
              </Pressable>
            </View>
            <View className="min-w-0 flex-1 items-center">
              <View className="max-w-full flex-row justify-center">
                <Text className={`font-label text-label-md shrink-0 ${subtle}`}>
                  {fr.builder.stepOf(step + 1, total)}
                  {universe ? " · " : ""}
                </Text>
                {universe ? (
                  <Text numberOfLines={1} className={`font-label text-label-md shrink ${subtle}`}>
                    {universe}
                  </Text>
                ) : null}
              </View>
              <Text
                accessibilityRole="header"
                className={`font-display text-headline-md ${themed ? "text-on-header" : "text-on-surface"}`}
              >
                {names[step]}
              </Text>
            </View>
            {BUILDER_STEPS[step] === "story" ? (
              <IconButton
                icon="key-outline"
                label={fr.builder.configureKey}
                onPress={() =>
                  router.navigate({
                    pathname: "/settings/ai-provider",
                    params: { huntId: hunt.id },
                  })
                }
              />
            ) : (
              <View className="w-12" />
            )}
          </View>
          <View className="lg:hidden">
            <Stepper label={fr.builder.progress} onHeader={themed} items={items} />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
