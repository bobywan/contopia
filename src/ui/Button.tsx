import { Pressable, Text } from "react-native";
import { Pictogram } from "./Pictogram";
import { usePalette } from "./theme";

export type ButtonVariant = "primary" | "accent" | "secondary" | "destructive";

type ButtonStyle = { box: string; text: string; ink: keyof ReturnType<typeof usePalette> };

/** Pill look shared by Button and LinkButton: container classes, label classes, icon color. */
export const buttonStyles: Record<ButtonVariant, ButtonStyle> = {
  primary: {
    box: "bg-primary border-b-4 border-black/20",
    text: "text-on-primary",
    ink: "onPrimary",
  },
  accent: { box: "bg-accent border-b-4 border-black/20", text: "text-on-accent", ink: "onAccent" },
  secondary: {
    box: "border-outline bg-surface-container border-2",
    text: "text-on-surface",
    ink: "onSurface",
  },
  destructive: {
    box: "bg-error border-b-4 border-black/20",
    text: "text-on-error",
    ink: "onError",
  },
};

export const buttonBase =
  "min-h-12 flex-row gap-2 items-center justify-center rounded-full px-6 py-2 active:opacity-80 disabled:opacity-40";
const buttonLabel = "font-label text-label-lg text-center shrink";

export type ButtonIcon = {
  /** Decorative glyph beside the label; the accessible name stays the label. */
  icon?: string | undefined;
  /** Draws the glyph after the label ("next" arrows). */
  iconAfter?: boolean | undefined;
};

export function ButtonContent({
  label,
  variant,
  icon,
  iconAfter = false,
}: ButtonIcon & { label: string; variant: ButtonVariant }) {
  const palette = usePalette();
  const style = buttonStyles[variant];
  const glyph = icon ? <Pictogram name={icon} size={20} color={palette[style.ink]} /> : null;
  return (
    <>
      {iconAfter ? null : glyph}
      <Text className={`${buttonLabel} ${style.text}`}>{label}</Text>
      {iconAfter ? glyph : null}
    </>
  );
}

type ButtonProps = ButtonIcon & {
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
  icon,
  iconAfter,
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
      <ButtonContent label={label} variant={variant} icon={icon} iconAfter={iconAfter} />
    </Pressable>
  );
}
