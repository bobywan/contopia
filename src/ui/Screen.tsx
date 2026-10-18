import type { PropsWithChildren } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ScreenProps = {
  title: string;
};

export function Screen({ title, children }: PropsWithChildren<ScreenProps>) {
  return (
    <SafeAreaView className="flex-1 bg-parchment">
      <ScrollView contentContainerClassName="gap-4 p-6">
        <Text accessibilityRole="header" className="font-bold text-3xl text-night">
          {title}
        </Text>
        <View className="gap-4">{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}
