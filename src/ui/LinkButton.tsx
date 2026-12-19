import { type Href, Link } from "expo-router";
import { Pressable, Text } from "react-native";

type LinkButtonProps = {
  href: Href;
  label: string;
};

export function LinkButton({ href, label }: LinkButtonProps) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        className="rounded-card bg-night min-h-11 items-center justify-center px-5 py-3 active:opacity-80"
      >
        <Text className="text-parchment text-base font-semibold">{label}</Text>
      </Pressable>
    </Link>
  );
}
