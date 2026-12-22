import { THEMES } from "../domain/catalog/setupOptions";
import { darkTheme, lightTheme } from "./theme";
import { defaultUniverse, universeColors, universeThemes } from "./universeThemes";

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const pairs = [
  ["on-primary", "primary"],
  ["on-accent", "accent"],
  ["on-surface", "surface-tint"],
  ["primary", "surface-tint"],
  ["on-header", "header-bg"],
] as const;

describe("universeThemes", () => {
  it("has both modes for every catalog theme", () => {
    for (const { id } of THEMES) {
      expect(Object.keys(universeThemes[id] ?? {}).sort()).toEqual(["dark", "light"]);
    }
  });

  it.each(
    Object.keys(universeThemes).flatMap((id) => [[id, "light"] as const, [id, "dark"] as const]),
  )("keeps text readable (4.5:1) in %s, %s", (id, mode) => {
    const colors = universeColors(id, mode);
    for (const [text, bg] of pairs) {
      expect(`${text}/${bg}:${contrast(colors[text], colors[bg]) >= 4.5}`).toBe(
        `${text}/${bg}:true`,
      );
    }
  });

  it.each(
    Object.keys(universeThemes).flatMap((id) => [[id, "light"] as const, [id, "dark"] as const]),
  )("keeps the progress segments visible (3:1) on the header in %s, %s", (id, mode) => {
    const colors = universeColors(id, mode);
    const header = colors["header-bg"];
    // Every segment is outlined with on-header, so that is the pair to check.
    expect(contrast(colors["on-header"], header)).toBeGreaterThanOrEqual(3);
  });

  it.each(
    Object.keys(universeThemes).flatMap((id) => [[id, "light"] as const, [id, "dark"] as const]),
  )("keeps the desktop step list readable (4.5:1) in %s, %s", (id, mode) => {
    // The card and the muted text come from the base theme, which universes do not override.
    const base = mode === "dark" ? darkTheme : lightTheme;
    const hex = (token: string) =>
      `#${String(base[`--color-${token}`])
        .split(" ")
        .map((c) => Number(c).toString(16).padStart(2, "0"))
        .join("")}`;
    const card = hex("surface-container");
    expect(contrast(universeColors(id, mode)["on-surface"], card)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(hex("on-surface-variant"), card)).toBeGreaterThanOrEqual(4.5);
  });

  it("falls back to the default universe for an unknown id", () => {
    expect(universeColors("custom", "light")).toBe(defaultUniverse.light);
    expect(universeColors(undefined, "dark")).toBe(defaultUniverse.dark);
  });
});
