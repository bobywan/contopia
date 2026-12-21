import { Pressable, Text } from "react-native";
import { Pictogram } from "./Pictogram";
import { usePalette } from "./theme";

type ChipProps = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  pictogram?: string;
  accessibilityRole?: "radio" | "checkbox" | "button";
};

export function Chip({
  label,
  onPress,
  selected = false,
  pictogram,
  accessibilityRole = "radio",
}: ChipProps) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityLabel={label}
      aria-checked={accessibilityRole === "button" ? undefined : selected}
      onPress={onPress}
      className={`min-h-11 flex-row items-center gap-2 rounded-full border px-4 py-2 active:opacity-80 ${
        selected ? "border-night bg-night" : "border-night/30 bg-white"
      }`}
    >
      {pictogram ? (
        <Pictogram
          name={pictogram}
          size={18}
          color={selected ? palette.parchment : palette.night}
        />
      ) : null}
      <Text className={`text-sm ${selected ? "text-parchment font-semibold" : "text-night"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
