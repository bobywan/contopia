import "../../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useColorScheme, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { UpdateBanner } from "@/features/pwa/UpdateBanner";
import { startPwa } from "@/services/pwa/pwa";
import { startAutosave } from "@/state/autosave";
import { themeVars } from "@/ui/theme";

export default function RootLayout() {
  useEffect(() => startAutosave(), []);
  useEffect(() => startPwa(), []);
  const scheme = useColorScheme() === "dark" ? "dark" : "light";

  return (
    <SafeAreaProvider>
      <View style={themeVars[scheme]} className="bg-surface flex-1">
        <StatusBar style={scheme === "dark" ? "light" : "dark"} />
        <UpdateBanner />
        <Stack screenOptions={{ headerShown: false }} />
      </View>
    </SafeAreaProvider>
  );
}
