import { isOptionCompatible } from "../setupRules";
import { ZONE_PRESETS, zonePresetsForTerrain } from "./housePresets";
import { CHARACTERS, COMPANIONS, QUESTS, SETUP_CATALOG, THEMES } from "./setupOptions";

describe("setup catalog", () => {
  it("has unique ids per category and only references existing themes", () => {
    const themeIds = new Set(THEMES.map((t) => t.id));
    for (const list of [THEMES, CHARACTERS, COMPANIONS, QUESTS]) {
      expect(new Set(list.map((o) => o.id)).size).toBe(list.length);
    }
    for (const option of SETUP_CATALOG) {
      for (const themeId of option.compatibleThemeIds) expect(themeIds.has(themeId)).toBe(true);
    }
  });

  it("offers at least one character, companion and quest for every theme", () => {
    for (const theme of THEMES) {
      const choice = { kind: "catalog" as const, optionId: theme.id };
      for (const list of [CHARACTERS, COMPANIONS, QUESTS]) {
        expect(list.some((o) => isOptionCompatible(o, choice))).toBe(true);
      }
    }
  });

  it("gives every character a way to address the child without a first name", () => {
    expect(CHARACTERS.every((c) => (c.defaultAddress ?? "").length > 0)).toBe(true);
  });
});

describe("house presets", () => {
  it("filters zones by terrain", () => {
    expect(zonePresetsForTerrain("indoor").every((z) => z.location === "indoor")).toBe(true);
    expect(zonePresetsForTerrain("garden").every((z) => z.location === "outdoor")).toBe(true);
    expect(zonePresetsForTerrain("mixed")).toHaveLength(ZONE_PRESETS.length);
  });

  it("never suggests appliances, water or heights", () => {
    const unsafe =
      /frigo|réfrigérateur|four|micro-ondes|lave|baignoire|évier|prise|médicament|placard du haut|escabeau|outil/i;
    const labels = ZONE_PRESETS.flatMap((z) => z.spots.map((s) => s.label));
    expect(labels.filter((label) => unsafe.test(label))).toEqual([]);
  });
});
