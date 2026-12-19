import { Pressable, Text } from "react-native";

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
};

export function Button({ label, onPress, variant = "primary", disabled = false }: ButtonProps) {
  const primary = variant === "primary";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      className={`rounded-card min-h-11 items-center justify-center px-5 py-3 active:opacity-80 disabled:opacity-40 ${
        primary ? "bg-night" : "border-night border bg-transparent"
      }`}
    >
      <Text className={`text-base font-semibold ${primary ? "text-parchment" : "text-night"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
