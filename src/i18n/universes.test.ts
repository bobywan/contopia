import { THEMES } from "@/domain/catalog/setupOptions";
import { universeShortName } from "./universes";

it("has a short name for every catalog universe and keeps a custom label", () => {
  for (const { id } of THEMES) {
    expect(universeShortName({ kind: "catalog", optionId: id })).toBeTruthy();
  }
  expect(universeShortName({ kind: "custom", label: "Les volcans" })).toBe("Les volcans");
  expect(universeShortName(null)).toBeUndefined();
});
