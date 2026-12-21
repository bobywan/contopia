import { vars } from "nativewind";
import { createContext, useContext } from "react";
import { useColorScheme } from "react-native";
import { defaultUniverse, universeColors } from "./universeThemes";

/** Light and dark values come from `docs/design/design-system.md`. Tailwind reads them via `tailwind.config.js`. */
const light = {
  primary: "#006E7F",
  "on-primary": "#FFFFFF",
  "primary-container": "#C2EFF5",
  "on-primary-container": "#003640",
  accent: "#FFB800",
  "on-accent": "#0E2A38",
  surface: "#F0FAFB",
  "on-surface": "#0E2A38",
  "surface-container": "#FFFFFF",
  "surface-container-low": "#DCF3F5",
  "on-surface-variant": "#365563",
  outline: "#668A96",
  success: "#1B7A4A",
  "on-success": "#FFFFFF",
  error: "#C4312B",
  "on-error": "#FFFFFF",
  warning: "#995700",
  "on-warning": "#FFFFFF",
  "warning-container": "#FFF0C2",
  "on-warning-container": "#472900",
  // Universe tokens: the default universe is the base theme.
  "surface-tint": defaultUniverse.light["surface-tint"],
  "header-bg": defaultUniverse.light["header-bg"],
  "on-header": defaultUniverse.light["on-header"],
};

const dark: typeof light = {
  primary: "#4DD0E1",
  "on-primary": "#04262E",
  "primary-container": "#004E5C",
  "on-primary-container": "#C2EFF5",
  accent: "#FFD54F",
  "on-accent": "#0E2A38",
  surface: "#0B1F29",
  "on-surface": "#ECFAFC",
  "surface-container": "#132E3B",
  "surface-container-low": "#1B3D4D",
  "on-surface-variant": "#B4D4DE",
  outline: "#6E95A3",
  success: "#5CD695",
  "on-success": "#062916",
  error: "#FF8A80",
  "on-error": "#3D0A08",
  warning: "#FFD54F",
  "on-warning": "#332000",
  "warning-container": "#472900",
  "on-warning-container": "#FFF0C2",
  "surface-tint": defaultUniverse.dark["surface-tint"],
  "header-bg": defaultUniverse.dark["header-bg"],
  "on-header": defaultUniverse.dark["on-header"],
};

export const colorTokens = Object.keys(light) as (keyof typeof light)[];

/** "#0B1F29" -> "11 31 41", the channel form Tailwind needs for opacity modifiers. */
function toChannels(hex: string): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

function toVars(mode: Partial<typeof light>) {
  return Object.fromEntries(
    Object.entries(mode).map(([t, hex]) => [`--color-${t}`, toChannels(hex)]),
  );
}

export const lightTheme = toVars(light);
export const darkTheme = toVars(dark);

/** Universe and mode of the nearest `UniverseTheme`, so `usePalette()` follows the sub-tree theme. */
export const UniverseContext = createContext<{
  id: string | undefined;
  mode: "light" | "dark";
} | null>(null);

/** Raw colors for props that cannot take a className (icons, animated styles). Legacy names kept until PR 4. */
export function usePalette() {
  const system = useColorScheme() === "dark" ? "dark" : "light";
  const universe = useContext(UniverseContext);
  const mode = universe?.mode ?? system;
  const t = {
    ...(mode === "dark" ? dark : light),
    ...(universe ? universeColors(universe.id, mode) : {}),
  };
  return {
    ink: t["on-surface"],
    parchment: t.surface,
    night: t.primary,
    treasure: t.accent,
    leaf: t.success,
    coral: t.error,
    mist: t["surface-container-low"],
    onHeader: t["on-header"],
  };
}

export const themeVars = { light: vars(lightTheme), dark: vars(darkTheme) };

/** Base theme of `mode` with the universe tokens overridden. */
export function universeVars(id: string | undefined, mode: "light" | "dark") {
  return vars({
    ...(mode === "dark" ? darkTheme : lightTheme),
    ...toVars(universeColors(id, mode)),
  });
}
