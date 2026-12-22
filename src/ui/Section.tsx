import type { PropsWithChildren } from "react";
import { Text, View } from "react-native";

export function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <View className="rounded-card border-outline bg-surface-container gap-3 border-2 border-b-4 p-6">
      <Text
        accessibilityRole="header"
        aria-level={2}
        className="font-headline text-headline-md text-on-surface"
      >
        {title}
      </Text>
      {children}
    </View>
  );
}
