import { THEMES } from "../domain/catalog/setupOptions";
import { universeMotifs } from "./universeMotifs";

it("gives every catalog theme its own motif", () => {
  const paths = THEMES.map(({ id }) => universeMotifs[id]);
  expect(paths.every(Boolean)).toBe(true);
  expect(new Set(paths).size).toBe(THEMES.length);
});
