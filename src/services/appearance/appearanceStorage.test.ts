// The extension picks the web file: Jest resolves the bare path to the native one.
const { loadAppearance, saveAppearance } =
  jest.requireActual<typeof import("./appearanceStorage")>("./appearanceStorage.ts");

const storage = (impl: Partial<Storage>) =>
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: impl });

describe("appearance storage (web)", () => {
  it("survives an inaccessible storage", () => {
    const denied = () => {
      throw new Error("denied");
    };
    storage({ getItem: denied, setItem: denied });
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    expect(loadAppearance()).toBe("system");
    expect(() => saveAppearance("dark")).not.toThrow();
    warn.mockRestore();
  });

  it("sets an unknown stored value aside", () => {
    storage({ getItem: () => "sepia" });
    expect(loadAppearance()).toBe("system");
  });
});
