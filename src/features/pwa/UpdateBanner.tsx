import { useSyncExternalStore } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fr } from "@/i18n/fr";
import { applyUpdate, getPwaState, subscribePwa } from "@/services/pwa/pwa";

/** Never reloads on its own: the parent picks the moment, so a running game is not cut. */
export function UpdateBanner() {
  const { updateReady } = useSyncExternalStore(subscribePwa, getPwaState);
  if (!updateReady) return null;
  return (
    <SafeAreaView edges={["top"]} className="bg-night">
      <View accessibilityLiveRegion="polite" className="flex-row items-center gap-3 px-4 py-2">
        <Text className="flex-1 text-parchment text-sm">{fr.pwa.updateReady}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={applyUpdate}
          className="min-h-11 justify-center rounded-card bg-parchment px-4 active:opacity-80"
        >
          <Text className="font-semibold text-night">{fr.pwa.update}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
