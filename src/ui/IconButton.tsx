import { Pressable } from "react-native";
import { Pictogram } from "./Pictogram";
import { usePalette } from "./theme";

type IconButtonProps = {
  icon: string;
  label: string;
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
  activeColor?: string;
};

export function IconButton({
  icon,
  label,
  onPress,
  active = false,
  disabled = false,
  activeColor,
}: IconButtonProps) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled}
      aria-selected={active}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      className="active:bg-mist h-11 w-11 items-center justify-center rounded-full disabled:opacity-30"
    >
      <Pictogram
        name={icon}
        size={24}
        color={active ? (activeColor ?? palette.treasure) : palette.night}
      />
    </Pressable>
  );
}
