import { buildHunt, CATALOG } from "@/test/factories";
import { createHunt } from "./hunt";
import { isSetupComplete, selectSetupOption, validateSetup } from "./setupRules";

describe("selectSetupOption", () => {
  const { setup } = buildHunt();

  it("drops downstream catalog choices incompatible with the new theme", () => {
    const next = selectSetupOption(setup, "theme", { kind: "catalog", optionId: "space" }, CATALOG);
    expect(next.theme).toEqual({ kind: "catalog", optionId: "space" });
    expect(next.character).toBeNull();
    expect(next.companion).toBeNull();
    expect(next.quest).toEqual(setup.quest);
  });

  it("keeps universal options and custom choices with a custom theme", () => {
    const withExplorer = {
      ...setup,
      character: { kind: "catalog" as const, optionId: "explorer" },
    };
    const next = selectSetupOption(
      withExplorer,
      "theme",
      { kind: "custom", label: "Dinosaures" },
      CATALOG,
    );
    expect(next.character).toEqual(withExplorer.character);
    expect(next.companion).toBeNull();
    expect(next.quest).toEqual(setup.quest);
  });

  it("does not touch other choices when a non-theme category changes", () => {
    const next = selectSetupOption(setup, "quest", { kind: "catalog", optionId: "chest" }, CATALOG);
    expect(next).toEqual({ ...setup, quest: { kind: "catalog", optionId: "chest" } });
  });

  it("does not mutate its input", () => {
    const before = structuredClone(setup);
    selectSetupOption(setup, "theme", { kind: "catalog", optionId: "space" }, CATALOG);
    expect(setup).toEqual(before);
  });
});

describe("validateSetup", () => {
  it("reports every missing choice", () => {
    const { setup } = createHunt("h", "2026-10-18T10:00:00.000Z");
    expect(validateSetup(setup).map((i) => i.path[1])).toEqual([
      "theme",
      "character",
      "companion",
      "quest",
      "tone",
      "ageBand",
    ]);
    expect(isSetupComplete(setup)).toBe(false);
  });

  it("accepts a complete setup", () => {
    expect(validateSetup(buildHunt().setup)).toEqual([]);
    expect(isSetupComplete(buildHunt().setup)).toBe(true);
  });
});
