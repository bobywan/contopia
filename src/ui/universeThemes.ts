/** Per-universe overrides, values from the "Universe themes" table of `docs/design/design-system.md`. */
export type UniverseColors = {
  primary: string;
  "on-primary": string;
  accent: string;
  "on-accent": string;
  "surface-tint": string;
  "on-surface": string;
  "header-bg": string;
  "on-header": string;
};

type Row = [string, string, string, string, string, string, string, string];

const row = (r: Row): UniverseColors => ({
  primary: r[0],
  "on-primary": r[1],
  accent: r[2],
  "on-accent": r[3],
  "surface-tint": r[4],
  "on-surface": r[5],
  "header-bg": r[6],
  "on-header": r[7],
});

/** The base Contopia theme: also used for "Autre…" and any unknown id. */
export const defaultUniverse = {
  light: row([
    "#006E7F",
    "#FFFFFF",
    "#FFB800",
    "#0E2A38",
    "#FFF6E3",
    "#0E2A38",
    "#005866",
    "#FFFFFF",
  ]),
  dark: row([
    "#4DD0E1",
    "#04262E",
    "#FFD54F",
    "#0E2A38",
    "#12262E",
    "#ECFAFC",
    "#0B3842",
    "#ECFAFC",
  ]),
};

// Order: primary, on-primary, accent, on-accent, surface-tint, on-surface, header-bg, on-header.
export const universeThemes: Record<string, { light: UniverseColors; dark: UniverseColors }> = {
  pirates: defaultUniverse,
  magic: {
    light: row([
      "#4E2A84",
      "#FFFFFF",
      "#F2B705",
      "#1F1235",
      "#F5F0FF",
      "#1F1235",
      "#3B1E66",
      "#FFFFFF",
    ]),
    dark: row([
      "#C8B6FF",
      "#1F1235",
      "#FFD54F",
      "#1F1235",
      "#1B152B",
      "#F4F0FF",
      "#2B1E47",
      "#F4F0FF",
    ]),
  },
  space: {
    light: row([
      "#1B366B",
      "#FFFFFF",
      "#FF7A2F",
      "#141824",
      "#EFF4FF",
      "#101B33",
      "#13264D",
      "#FFFFFF",
    ]),
    dark: row([
      "#93C5FD",
      "#0B1730",
      "#FF9F5A",
      "#1A0D00",
      "#0D1529",
      "#F0F5FF",
      "#162342",
      "#F0F5FF",
    ]),
  },
  dinosaurs: {
    light: row([
      "#2F6B3F",
      "#FFFFFF",
      "#FF6B35",
      "#1C1410",
      "#F5F3F0",
      "#1F2326",
      "#363B3F",
      "#FFFFFF",
    ]),
    dark: row([
      "#74D68E",
      "#0B2412",
      "#FF8F66",
      "#240B02",
      "#1C1E21",
      "#F2F4F5",
      "#282C30",
      "#F2F4F5",
    ]),
  },
  detective: {
    light: row([
      "#5C4028",
      "#FFFFFF",
      "#E0A526",
      "#24180E",
      "#FAF3E6",
      "#24180E",
      "#452E1B",
      "#FFFFFF",
    ]),
    dark: row([
      "#E2BA8F",
      "#24180E",
      "#F2C14E",
      "#24180E",
      "#1F1914",
      "#FAF3E6",
      "#2E241C",
      "#FAF3E6",
    ]),
  },
  fairy: {
    light: row([
      "#26633B",
      "#FFFFFF",
      "#F5C428",
      "#18291E",
      "#EFF9F1",
      "#14261B",
      "#1B4A2B",
      "#FFFFFF",
    ]),
    dark: row([
      "#7CE09B",
      "#0A2413",
      "#FFE066",
      "#14261B",
      "#102116",
      "#ECF9F0",
      "#173321",
      "#ECF9F0",
    ]),
  },
  knights: {
    light: row([
      "#1D468A",
      "#FFFFFF",
      "#C42B2B",
      "#FFFFFF",
      "#F1F4FA",
      "#151D2E",
      "#153469",
      "#FFFFFF",
    ]),
    dark: row([
      "#8EB8FF",
      "#0B1B38",
      "#FF8585",
      "#380808",
      "#121826",
      "#EFF3FA",
      "#1C2740",
      "#EFF3FA",
    ]),
  },
  jungle: {
    light: row([
      "#146B5C",
      "#FFFFFF",
      "#FFCA1A",
      "#0F2924",
      "#ECF9F5",
      "#0F2924",
      "#0E4F44",
      "#FFFFFF",
    ]),
    dark: row([
      "#62E0C8",
      "#062620",
      "#FFD84D",
      "#0F2924",
      "#0D211D",
      "#EBF9F6",
      "#13332D",
      "#EBF9F6",
    ]),
  },
};

export function universeColors(id: string | undefined, mode: "light" | "dark"): UniverseColors {
  // hasOwn: an id like "constructor" must not hit Object.prototype.
  const theme =
    id !== undefined && Object.hasOwn(universeThemes, id) ? universeThemes[id] : undefined;
  return (theme ?? defaultUniverse)[mode];
}
