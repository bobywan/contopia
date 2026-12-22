import { vars } from "nativewind";
import { createContext, useContext } from "react";
import { defaultUniverse, universeColors } from "./universeThemes";

/** Light and dark values come from `docs/design/design-system.md`. Tailwind reads them via `tailwind.config.js`. */
/** Tokens a universe overrides are read from `defaultUniverse`, their single owner. */
const base = defaultUniverse.light;
export const light = {
  primary: base.primary,
  "on-primary": base["on-primary"],
  "primary-container": "#C2EFF5",
  "on-primary-container": "#003640",
  accent: base.accent,
  "on-accent": base["on-accent"],
  surface: "#F0FAFB",
  "on-surface": base["on-surface"],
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
  "surface-tint": base["surface-tint"],
  "header-bg": base["header-bg"],
  "on-header": base["on-header"],
};

const baseDark = defaultUniverse.dark;
export const dark: typeof light = {
  primary: baseDark.primary,
  "on-primary": baseDark["on-primary"],
  "primary-container": "#004E5C",
  "on-primary-container": "#C2EFF5",
  accent: baseDark.accent,
  "on-accent": baseDark["on-accent"],
  surface: "#0B1F29",
  "on-surface": baseDark["on-surface"],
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
  "surface-tint": baseDark["surface-tint"],
  "header-bg": baseDark["header-bg"],
  "on-header": baseDark["on-header"],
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

/** Mode resolved by the root layout from the parent's choice and the device setting. */
export const ModeContext = createContext<"light" | "dark">("light");

/** Universe and mode of the nearest `UniverseTheme`, so `usePalette()` follows the sub-tree theme. */
export const UniverseContext = createContext<{
  id: string | undefined;
  mode: "light" | "dark";
} | null>(null);

/** Raw colors for props that cannot take a className (icons, animated styles). Legacy names stay until the screens migrate (PR 6 to 12). */
export function usePalette() {
  const appMode = useContext(ModeContext);
  const universe = useContext(UniverseContext);
  const mode = universe?.mode ?? appMode;
  const t = {
    ...(mode === "dark" ? dark : light),
    ...(universe ? universeColors(universe.id, mode) : {}),
  };
  return {
    primary: t.primary,
    onPrimary: t["on-primary"],
    onAccent: t["on-accent"],
    accent: t.accent,
    onWarningContainer: t["on-warning-container"],
    success: t.success,
    warning: t.warning,
    onSuccess: t["on-success"],
    onWarning: t["on-warning"],
    onPrimaryContainer: t["on-primary-container"],
    primaryContainer: t["primary-container"],
    onSurface: t["on-surface"],
    onSurfaceVariant: t["on-surface-variant"],
    error: t.error,
    ink: t["on-surface"],
    parchment: t.surface,
    night: t.primary,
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
