import { buildHunt } from "@/test/factories";
import { createHunt, summarizeHunt } from "./hunt";
import { huntSummarySchema } from "./schemas";

describe("summarizeHunt", () => {
  it("keeps the catalog theme id so the home card can tint itself", () => {
    expect(summarizeHunt(buildHunt()).themeId).toBe("pirates");
  });

  it("has no theme id for a custom or missing theme", () => {
    expect(summarizeHunt(createHunt("h", "2026-10-18T10:00:00.000Z")).themeId).toBeNull();
    const custom = buildHunt();
    custom.setup.theme = { kind: "custom", label: "Cirque" };
    expect(summarizeHunt(custom).themeId).toBeNull();
  });
});

describe("huntSummarySchema", () => {
  it("still reads a summary saved before themeId existed", () => {
    const { themeId: _themeId, ...old } = summarizeHunt(buildHunt());
    expect(huntSummarySchema.parse(old).themeId).toBeNull();
  });
});
