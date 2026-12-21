import type { PropsWithChildren } from "react";
import { Text, View } from "react-native";

export function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="font-display text-night text-xl">
        {title}
      </Text>
      {children}
    </View>
  );
}
