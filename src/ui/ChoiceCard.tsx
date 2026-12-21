import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { Pictogram } from "./Pictogram";
import { usePalette } from "./theme";

type ChoiceCardProps = {
  label: string;
  pictogram: string | null;
  selected: boolean;
  onPress: () => void;
};

/** Reanimated follows the system "reduce motion" setting by default, so the bounce is skipped there. */
export function ChoiceCard({ label, pictogram, selected, onPress }: ChoiceCardProps) {
  const palette = usePalette();
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = selected ? withSpring(1.04, { damping: 12 }) : withSpring(1);
  }, [selected, scale]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View className="w-[47%]">
      <Animated.View style={animatedStyle}>
        <Pressable
          accessibilityRole="radio"
          aria-checked={selected}
          accessibilityLabel={label}
          onPress={onPress}
          className={`rounded-card min-h-24 items-center justify-center gap-2 border-2 p-3 active:opacity-80 ${
            selected ? "border-treasure bg-white" : "border-transparent bg-white/70"
          }`}
        >
          <Pictogram
            name={pictogram}
            size={34}
            color={selected ? palette.treasure : palette.night}
          />
          <Text className="text-night text-center text-sm font-semibold">{label}</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
