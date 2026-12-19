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
        <Text className="text-parchment flex-1 text-sm">{fr.pwa.updateReady}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={applyUpdate}
          className="rounded-card bg-parchment min-h-11 justify-center px-4 active:opacity-80"
        >
          <Text className="text-night font-semibold">{fr.pwa.update}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
