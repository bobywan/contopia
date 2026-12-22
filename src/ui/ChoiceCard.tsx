import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Pictogram } from "./Pictogram";
import { usePalette } from "./theme";
import { UniverseTheme } from "./UniverseTheme";

type ChoiceCardProps = {
  label: string;
  pictogram: string | null;
  selected: boolean;
  onPress: () => void;
  /** Catalog theme id: the tile shows that universe's color. Omitted, it stays neutral. */
  universe?: string;
};

/** A toggle button (not a radio): react-native-web only lets Space press buttons. The selection growth is skipped when the system asks for reduced motion (the selected look stays). */
export function ChoiceCard({ universe, ...props }: ChoiceCardProps) {
  return (
    <View className="w-[47%]">
      <UniverseTheme universe={universe}>
        <Tile {...props} />
      </UniverseTheme>
    </View>
  );
}

function Tile({ label, pictogram, selected, onPress }: Omit<ChoiceCardProps, "universe">) {
  const palette = usePalette();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = reduceMotion
      ? 1
      : withTiming(selected ? 1.04 : 1, { duration: 150, easing: Easing.out(Easing.quad) });
  }, [selected, reduceMotion, scale]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        aria-pressed={selected}
        accessibilityLabel={label}
        onPress={onPress}
        className={`rounded-card min-h-24 items-center justify-center gap-2 border-2 border-b-4 p-3 active:opacity-80 ${
          selected ? "border-primary bg-primary-container" : "border-outline bg-surface-container"
        }`}
      >
        {selected ? (
          <View className="absolute top-2 right-2">
            <Pictogram name="check-circle" size={20} color={palette.primary} />
          </View>
        ) : null}
        <Pictogram
          name={pictogram}
          size={34}
          color={selected ? palette.primary : palette.onSurface}
        />
        <Text
          className={`font-title text-title-md text-center ${
            selected ? "text-on-primary-container" : "text-on-surface"
          }`}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
