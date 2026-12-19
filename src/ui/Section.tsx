import type { PropsWithChildren } from "react";
import { Text, View } from "react-native";

export function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="text-night text-xl font-bold">
        {title}
      </Text>
      {children}
    </View>
  );
}
