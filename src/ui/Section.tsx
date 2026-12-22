import type { PropsWithChildren, Ref } from "react";
import { Text, View } from "react-native";

type SectionProps = {
  title: string;
  /** Focus target when a control of the section removes itself. */
  titleRef?: Ref<Text>;
};

export function Section({ title, titleRef, children }: PropsWithChildren<SectionProps>) {
  return (
    <View className="rounded-card border-outline bg-surface-container gap-3 border-2 border-b-4 p-6">
      <Text
        ref={titleRef}
        tabIndex={-1}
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
