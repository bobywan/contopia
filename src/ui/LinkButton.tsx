import { type Href, Link } from "expo-router";
import { Pressable } from "react-native";
import {
  ButtonContent,
  type ButtonIcon,
  type ButtonVariant,
  buttonBase,
  buttonStyles,
} from "./Button";

type LinkButtonProps = ButtonIcon & {
  href: Href;
  label: string;
  variant?: ButtonVariant;
  /** Spoken label when the visible one repeats on the page. */
  a11yLabel?: string;
};

export function LinkButton({
  href,
  label,
  variant = "primary",
  a11yLabel,
  icon,
  iconAfter,
}: LinkButtonProps) {
  const style = buttonStyles[variant];
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={a11yLabel ?? label}
        className={`${buttonBase} ${style.box}`}
      >
        <ButtonContent label={label} variant={variant} icon={icon} iconAfter={iconAfter} />
      </Pressable>
    </Link>
  );
}
