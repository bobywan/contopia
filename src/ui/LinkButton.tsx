import { type Href, Link } from "expo-router";
import { Pressable, Text } from "react-native";
import { buttonBase, buttonLabel, buttonStyles } from "./Button";

type LinkButtonProps = {
  href: Href;
  label: string;
};

export function LinkButton({ href, label }: LinkButtonProps) {
  const style = buttonStyles.primary;
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        className={`${buttonBase} ${style.box}`}
      >
        <Text className={`${buttonLabel} ${style.text}`}>{label}</Text>
      </Pressable>
    </Link>
  );
}
