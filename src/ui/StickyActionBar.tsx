import type { PropsWithChildren } from "react";
import { View } from "react-native";

/** Bottom bar below the scroll area (not over it): the last content is never hidden and the action stays in view. */
export function StickyActionBar({ children }: PropsWithChildren) {
  return (
    <View className="border-outline bg-surface-container border-t-2 px-6 py-4">
      <View className="mx-auto w-full max-w-3xl gap-2">{children}</View>
    </View>
  );
}
