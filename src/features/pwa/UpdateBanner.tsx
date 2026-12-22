import { usePathname } from "expo-router";
import { useSyncExternalStore } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fr } from "@/i18n/fr";
import { applyUpdate, getPwaState, subscribePwa } from "@/services/pwa/pwa";

/** Never reloads on its own, and waits for the end of a game: the child may hold the phone then. */
export function UpdateBanner() {
  const { updateReady } = useSyncExternalStore(subscribePwa, getPwaState);
  const pathname = usePathname();
  if (!updateReady || pathname.endsWith("/play")) return null;
  return (
    <SafeAreaView edges={["top"]} className="bg-primary">
      <View accessibilityLiveRegion="polite" className="flex-row items-center gap-3 px-4 py-2">
        <Text className="font-body text-body-md text-surface flex-1">{fr.pwa.updateReady}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={applyUpdate}
          className="rounded-card bg-surface min-h-12 justify-center px-4 active:opacity-80"
        >
          <Text className="font-label text-label-lg text-primary">{fr.pwa.update}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
