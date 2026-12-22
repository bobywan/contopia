import { type GestureResponderEvent, Pressable } from "react-native";
import { Pictogram } from "./Pictogram";
import { usePalette } from "./theme";

type IconButtonProps = {
  icon: string;
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  /** Passed by toggle buttons only: it is announced as their pressed state. */
  active?: boolean;
  disabled?: boolean;
  activeColor?: string;
};

export function IconButton({
  icon,
  label,
  onPress,
  active,
  disabled = false,
  activeColor,
}: IconButtonProps) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled}
      aria-pressed={active}
      disabled={disabled}
      onPress={onPress}
      className={`border-outline h-12 w-12 items-center justify-center rounded-full border-2 active:opacity-80 disabled:opacity-30 ${
        active ? "bg-primary-container" : "bg-surface-container"
      }`}
    >
      <Pictogram
        name={icon}
        size={24}
        color={active ? (activeColor ?? palette.primary) : palette.onSurface}
      />
    </Pressable>
  );
}
