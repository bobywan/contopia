import { type Href, Link } from "expo-router";
import { Pressable, Text } from "react-native";
import { type ButtonVariant, buttonBase, buttonLabel, buttonStyles } from "./Button";

type LinkButtonProps = {
  href: Href;
  label: string;
  variant?: ButtonVariant;
  /** Spoken label when the visible one repeats on the page. */
  a11yLabel?: string;
};

export function LinkButton({ href, label, variant = "primary", a11yLabel }: LinkButtonProps) {
  const style = buttonStyles[variant];
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={a11yLabel ?? label}
        className={`${buttonBase} ${style.box}`}
      >
        <Text className={`${buttonLabel} ${style.text}`}>{label}</Text>
      </Pressable>
    </Link>
  );
}
