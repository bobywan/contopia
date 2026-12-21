import { Pressable, Text } from "react-native";

export type ButtonVariant = "primary" | "accent" | "secondary" | "destructive";

/** Pill look shared by Button and LinkButton: container classes, then label classes. */
export const buttonStyles: Record<ButtonVariant, { box: string; text: string }> = {
  primary: { box: "bg-primary border-b-4 border-black/20", text: "text-on-primary" },
  accent: { box: "bg-accent border-b-4 border-black/20", text: "text-on-accent" },
  secondary: { box: "border-outline bg-surface-container border-2", text: "text-on-surface" },
  destructive: { box: "bg-error border-b-4 border-black/20", text: "text-on-error" },
};

export const buttonBase =
  "min-h-12 items-center justify-center rounded-full px-6 py-2 active:opacity-80 disabled:opacity-40";
export const buttonLabel = "font-label text-label-lg text-center";

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  /** Spoken label when the visible one repeats on the page (e.g. "Exporter La Forêt"). */
  a11yLabel?: string;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  a11yLabel,
}: ButtonProps) {
  const style = buttonStyles[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel ?? label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      className={`${buttonBase} ${style.box}`}
    >
      <Text className={`${buttonLabel} ${style.text}`}>{label}</Text>
    </Pressable>
  );
}
