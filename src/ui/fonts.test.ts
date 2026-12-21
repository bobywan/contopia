import { fonts } from "./fonts";

const tailwind: {
  theme: { extend: { fontFamily: Record<string, string[]> } };
} = require("../../tailwind.config.js");

describe("fonts", () => {
  it("embeds every family the Tailwind config names", () => {
    for (const [role, [family = ""]] of Object.entries(tailwind.theme.extend.fontFamily)) {
      expect({ role, embedded: family in fonts }).toEqual({ role, embedded: true });
    }
  });
});
