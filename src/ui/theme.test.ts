import { colorTokens, darkTheme, lightTheme } from "./theme";

const tailwind = require("../../tailwind.config.js");

describe("theme", () => {
  it("defines every token in both modes as RGB channels", () => {
    for (const mode of [lightTheme, darkTheme]) {
      for (const token of colorTokens) {
        expect(mode[`--color-${token}`]).toMatch(/^\d{1,3} \d{1,3} \d{1,3}$/);
      }
    }
  });

  it("matches the design system surface in each mode", () => {
    expect(darkTheme["--color-surface"]).toBe("11 31 41");
    expect(darkTheme["--color-on-surface"]).toBe("236 250 252");
    expect(lightTheme["--color-surface"]).toBe("240 250 251");
  });

  it("exposes each token as a Tailwind color", () => {
    for (const token of colorTokens) {
      expect(tailwind.theme.extend.colors[token]).toBe(
        `rgb(var(--color-${token}) / <alpha-value>)`,
      );
    }
  });
});
