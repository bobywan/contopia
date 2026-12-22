import type { PropsWithChildren } from "react";
import { View } from "react-native";

/** Bottom bar below the scroll area (not over it): the last content is never hidden and the action stays in view. */
export function StickyActionBar({
  children,
  inBuilder,
}: PropsWithChildren<{ inBuilder?: boolean }>) {
  // On desktop builder steps the buttons sit at their own width, right of the 720 px column.
  const desktop = inBuilder ? "lg:max-w-[720px] lg:flex-row lg:flex-wrap lg:justify-end" : "";
  return (
    <View className="border-outline bg-surface-container border-t-2 px-6 py-4">
      <View className={`mx-auto w-full max-w-3xl gap-2 ${desktop}`}>{children}</View>
    </View>
  );
}
