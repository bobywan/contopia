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
  const color = selected ? palette.onPrimary : palette.onSurface;
  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityLabel={label}
      aria-checked={accessibilityRole === "button" ? undefined : selected}
      aria-pressed={accessibilityRole === "button" ? selected : undefined}
      onPress={onPress}
      className={`min-h-12 max-w-full flex-row items-center justify-center gap-2 rounded-full border-2 px-4 py-2 active:opacity-80 ${
        selected ? "border-primary bg-primary" : "border-outline bg-surface-container"
      }`}
    >
      {pictogram ? <Pictogram name={pictogram} size={18} color={color} /> : null}
      <Text
        className={`font-label text-label-lg shrink ${selected ? "text-on-primary" : "text-on-surface"}`}
      >
        {label}
      </Text>
      {selected ? <Pictogram name="check" size={18} color={color} /> : null}
    </Pressable>
  );
}
