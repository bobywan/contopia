import type { PropsWithChildren } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ScreenProps = {
  title: string;
};

/** Neutral top bar (never universe-themed) above a centered, scrollable content column. */
export function Screen({ title, children }: PropsWithChildren<ScreenProps>) {
  return (
    <SafeAreaView className="bg-surface flex-1">
      <View className="border-outline bg-surface-container border-b-2 px-6 py-4">
        <Text
          accessibilityRole="header"
          className="font-display text-display-lg-mobile md:text-display-lg text-on-surface mx-auto w-full max-w-3xl"
        >
          {title}
        </Text>
      </View>
      <ScrollView contentContainerClassName="gap-4 p-6">
        <View className="mx-auto w-full max-w-3xl gap-4">{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}
