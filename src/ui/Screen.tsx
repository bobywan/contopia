import type { PropsWithChildren } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ScreenProps = {
  title: string;
};

export function Screen({ title, children }: PropsWithChildren<ScreenProps>) {
  return (
    <SafeAreaView className="bg-parchment flex-1">
      <ScrollView contentContainerClassName="gap-4 p-6">
        <Text accessibilityRole="header" className="font-display text-night text-3xl">
          {title}
        </Text>
        <View className="gap-4">{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}
