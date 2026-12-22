import { appearanceSchema, resolveMode } from "./appearance";

describe("appearance", () => {
  it("follows the device in system mode only", () => {
    expect(resolveMode("system", "dark")).toBe("dark");
    expect(resolveMode("system", "light")).toBe("light");
    expect(resolveMode("system", null)).toBe("light");
    expect(resolveMode("dark", "light")).toBe("dark");
    expect(resolveMode("light", "dark")).toBe("light");
  });

  it("falls back to system for a missing or unknown stored value", () => {
    expect(appearanceSchema.parse(null)).toBe("system");
    expect(appearanceSchema.parse("sepia")).toBe("system");
    expect(appearanceSchema.parse("dark")).toBe("dark");
  });
});
