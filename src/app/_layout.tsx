import "../../global.css";

import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform, useColorScheme, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { UpdateBanner } from "@/features/pwa/UpdateBanner";
import { startPwa } from "@/services/pwa/pwa";
import { startAutosave } from "@/state/autosave";
import { fonts } from "@/ui/fonts";
import { darkTheme, lightTheme, themeVars } from "@/ui/theme";

export default function RootLayout() {
  useEffect(() => startAutosave(), []);
  useEffect(() => startPwa(), []);
  const [fontsLoaded, fontsError] = useFonts(fonts);
  const scheme = useColorScheme() === "dark" ? "dark" : "light";

  // Web only: the page behind the app (overscroll bounce) takes the surface color too.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const channels = (scheme === "dark" ? darkTheme : lightTheme)["--color-surface"];
    document.documentElement.style.backgroundColor = `rgb(${channels})`;
  }, [scheme]);

  // Hold the first render until the fonts are ready; on error, fall back to the system font.
  if (!fontsLoaded && !fontsError) return null;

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
