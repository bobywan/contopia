import "../../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { UpdateBanner } from "@/features/pwa/UpdateBanner";
import { startPwa } from "@/services/pwa/pwa";
import { startAutosave } from "@/state/autosave";

export default function RootLayout() {
  useEffect(() => startAutosave(), []);
  useEffect(() => startPwa(), []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <UpdateBanner />
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  );
}
