import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BUILDER_STEPS, completedStepCount, stepStates } from "@/domain/builderSteps";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import type { Hunt } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { IconButton } from "@/ui/IconButton";
import { Pictogram } from "@/ui/Pictogram";
import { Stepper } from "@/ui/Stepper";
import { usePalette } from "@/ui/theme";

type Props = {
  hunt: Hunt;
  /** Index in `BUILDER_STEPS`. */
  step: number;
  /** Universe-colored from step 2 on; step 1 keeps the neutral bar. */
  themed: boolean;
};

/** "Étape n sur 5 · Univers" header with the five-step progress bar; finished steps lead back to their screen. */
export function BuilderHeader({ hunt, step, themed }: Props) {
  const router = useRouter();
  const palette = usePalette();
  const go = (index: number) =>
    router.navigate({
      pathname: `/hunt/[huntId]/${BUILDER_STEPS[index] ?? "setup"}`,
      params: { huntId: hunt.id },
    });
  const names = [fr.hunt.setup, fr.hunt.map, fr.hunt.story, fr.hunt.print, fr.hunt.play];
  const total = BUILDER_STEPS.length;
  const states = stepStates(step, completedStepCount(hunt));
  const theme = hunt.setup.theme;
  const universe =
    themed && theme?.kind === "catalog"
      ? SETUP_CATALOG.find((o) => o.id === theme.optionId)?.label
      : undefined;
  const subtle = themed ? "text-on-header" : "text-on-surface-variant";

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className={`border-outline border-b-2 ${themed ? "bg-header-bg" : "bg-surface-container"}`}
    >
      <View className="px-6 pt-4">
        <View className="mx-auto w-full max-w-3xl gap-1">
          <View className="flex-row items-center justify-between gap-2">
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
            <View className="flex-1 items-center">
              <Text className={`font-label text-label-md text-center ${subtle}`}>
                {[fr.builder.stepOf(step + 1, total), universe].filter(Boolean).join(" · ")}
              </Text>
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
          <Stepper
            label={fr.builder.progress}
            onHeader={themed}
            items={states.map((state, i) => ({
              label: fr.builder.stepLabel(i + 1, total, names[i] ?? "", state),
              state,
              onPress: state === "done" || state === "revisit" ? () => go(i) : undefined,
            }))}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
