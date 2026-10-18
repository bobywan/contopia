import { ZONE_PRESETS } from "@/domain/catalog/housePresets";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import { isPictogram } from "./Pictogram";

it("every catalog and preset pictogram exists in the icon font", () => {
  const names = [
    ...SETUP_CATALOG.map((o) => o.illustrationId),
    ...ZONE_PRESETS.flatMap((z) => [z.pictogramId, ...z.spots.map((s) => s.pictogramId)]),
  ];
  expect(names.filter((name) => !isPictogram(name))).toEqual([]);
});
