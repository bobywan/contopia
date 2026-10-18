import { fr } from "./fr";

describe("privacy copy", () => {
  it("covers local data, the story context whitelist and how to delete", () => {
    const text = fr.privacy.sections.map((s) => `${s.title} ${s.body}`).join(" ");
    expect(fr.privacy.sections.length).toBeGreaterThanOrEqual(5);
    expect(text).toMatch(/StoryContext|\[\[HERO\]\]|univers/);
    expect(text).toMatch(/clé/);
    expect(text).toMatch(/supprim/i);
    expect(text).not.toMatch(/analytics|google-analytics/i);
  });
});
