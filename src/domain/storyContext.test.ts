import { buildHunt, CATALOG } from "@/test/factories";
import { buildStoryContext } from "./storyContext";

describe("buildStoryContext", () => {
  it("projects only whitelisted labels, in route order", () => {
    const hunt = { ...buildHunt(3), child: { firstName: "Léa" } };
    const result = buildStoryContext(hunt, CATALOG);
    expect(result).toEqual({
      ok: true,
      context: {
        theme: "Pirates",
        character: "Mousse",
        companion: "Perroquet",
        quest: "Retrouver la carte",
        tone: "adventure",
        ageBand: "age4to6",
        terrain: "indoor",
        route: [1, 2, 3].map((position) => ({
          position,
          zoneLabel: "Salon",
          hidingSpotLabel: `Cachette ${position}`,
          location: "indoor",
          isTreasure: position === 3,
        })),
      },
    });
    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain("Léa");
    expect(serialized).not.toContain("coussin rouge");
  });

  it("refuses an incomplete setup or an invalid route", () => {
    const hunt = buildHunt(3);
    const result = buildStoryContext(
      { ...hunt, setup: { ...hunt.setup, tone: null }, route: [] },
      CATALOG,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues.map((i) => i.code)).toEqual(["setup.missing", "route.empty"]);
    }
  });

  it("refuses labels that contain the child's name or contact data", () => {
    const hunt = buildHunt(3);
    const hidingSpots = hunt.houseMap.hidingSpots.map((s, i) =>
      i === 0 ? { ...s, label: "Le lit de Léa" } : s,
    );
    const result = buildStoryContext(
      {
        ...hunt,
        child: { firstName: "Lea" },
        setup: { ...hunt.setup, quest: { kind: "custom", label: "Écrire à mamie@ex.fr" } },
        houseMap: { ...hunt.houseMap, hidingSpots },
      },
      CATALOG,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues).toEqual([
        { code: "privacy.email", path: ["setup", "quest"], params: {} },
        { code: "privacy.firstName", path: ["route", 0, "spot"], params: {} },
      ]);
    }
  });

  it("refuses a catalog id that does not exist in its category", () => {
    const hunt = buildHunt(3);
    const result = buildStoryContext(
      { ...hunt, setup: { ...hunt.setup, companion: { kind: "catalog", optionId: "pirates" } } },
      CATALOG,
    );
    expect(result.ok).toBe(false);
  });
});
