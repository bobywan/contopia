import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import {
  BUILDER_STEPS,
  completedStepCount,
  type StepState,
  stepStates,
} from "@/domain/builderSteps";
import type { Hunt } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { Pictogram } from "@/ui/Pictogram";
import { usePalette } from "@/ui/theme";

/** Name, state and link of the five steps, shared by the header bar and the desktop list. */
export function useBuilderSteps(hunt: Hunt, step: number) {
  const router = useRouter();
  const go = (index: number) =>
    router.navigate({
      pathname: `/hunt/[huntId]/${BUILDER_STEPS[index] ?? "setup"}`,
      params: { huntId: hunt.id },
    });
  const names = [fr.hunt.setup, fr.hunt.map, fr.hunt.story, fr.hunt.print, fr.hunt.play];
  const total = BUILDER_STEPS.length;
  const items = stepStates(step, completedStepCount(hunt)).map((state, i) => {
    const name = names[i] ?? "";
    return {
      name,
      label: fr.builder.stepLabel(i + 1, total, name, state),
      state,
      onPress: state === "done" || state === "revisit" ? () => go(i) : undefined,
    };
  });
  return { go, names, total, items };
}

const ICONS: Record<StepState, string> = {
  done: "check-circle",
  current: "arrow-right-circle",
  revisit: "alert-circle-outline",
  todo: "circle-outline",
};

/** Desktop column of the five steps; it replaces the header bar from `lg:` up. */
export function BuilderSteps({ hunt, step }: { hunt: Hunt; step: number }) {
  const palette = usePalette();
  const { items } = useBuilderSteps(hunt, step);
  const iconColors: Record<StepState, string> = {
    done: palette.success,
    current: palette.onAccent,
    revisit: palette.warning,
    todo: palette.onSurfaceVariant,
  };
  return (
    <View className="hidden w-64 lg:flex">
      <ScrollView contentContainerClassName="py-6 pl-6">
        <View
          role="navigation"
          aria-label={fr.builder.progress}
          className="rounded-card border-outline bg-surface-container gap-2 border-2 p-3"
        >
          {items.map((item, i) => {
            const current = item.state === "current";
            const text = current
              ? "text-on-accent"
              : item.state === "todo"
                ? "text-on-surface-variant"
                : "text-on-surface";
            const box = `min-h-12 flex-row items-center gap-3 rounded-field px-3 py-2 ${current ? "bg-accent" : ""}`;
            const content = (
              <>
                <Pictogram name={ICONS[item.state]} size={24} color={iconColors[item.state]} />
                <View className="flex-1">
                  <Text className={`font-label text-label-md ${text}`}>
                    {`${i + 1}. ${item.name}`}
                  </Text>
                  <Text className={`font-body text-label-md ${text}`}>
                    {fr.builder.stepStates[item.state]}
                  </Text>
                </View>
              </>
            );
            return item.onPress ? (
              <Pressable
                key={item.name}
                accessibilityRole="link"
                accessibilityLabel={item.label}
                onPress={item.onPress}
                className={`${box} active:opacity-70`}
              >
                {content}
              </Pressable>
            ) : (
              <View
                key={item.name}
                accessible
                role="group"
                accessibilityLabel={item.label}
                aria-current={current ? "step" : undefined}
                className={box}
              >
                {content}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
