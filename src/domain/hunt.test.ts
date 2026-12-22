import { buildHunt } from "@/test/factories";
import { createHunt, summarizeHunt } from "./hunt";
import { huntSummarySchema } from "./schemas";

describe("summarizeHunt", () => {
  it("keeps the catalog theme id so the home card can tint itself", () => {
    expect(summarizeHunt(buildHunt()).themeId).toBe("pirates");
  });

  it("shows the child's name in the title, not the hero token", () => {
    const hunt = buildHunt(3, true);
    if (!hunt.story) throw new Error("story expected");
    hunt.story.title.text = "La carte de [[HERO]]";
    hunt.child.firstName = "Zoé";
    expect(summarizeHunt(hunt).title).toBe("La carte de Zoé");
  });

  it("has no theme id for a custom or missing theme", () => {
    expect(summarizeHunt(createHunt("h", "2026-10-18T10:00:00.000Z")).themeId).toBeNull();
    const custom = buildHunt();
    custom.setup.theme = { kind: "custom", label: "Cirque" };
    expect(summarizeHunt(custom).themeId).toBeNull();
  });
});

describe("huntSummarySchema", () => {
  it("still reads a summary saved before completedSteps existed", () => {
    const { completedSteps, ...old } = summarizeHunt(buildHunt());
    expect(completedSteps).toBe(2);
    expect(huntSummarySchema.parse(old).completedSteps).toBeNull();
  });

  it("still reads a summary saved before themeId existed", () => {
    const { themeId: _themeId, ...old } = summarizeHunt(buildHunt());
    expect(huntSummarySchema.parse(old).themeId).toBeNull();
  });
});
