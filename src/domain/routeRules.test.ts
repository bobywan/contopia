import { buildHunt } from "@/test/factories";
import { validateRoute } from "./routeRules";

const codes = (hunt: Parameters<typeof validateRoute>[0]) => validateRoute(hunt).map((i) => i.code);

describe("validateRoute", () => {
  it("accepts a valid route", () => {
    expect(validateRoute(buildHunt(3))).toEqual([]);
  });

  it("enforces step bounds from the age profile", () => {
    expect(codes(buildHunt(2))).toEqual(["route.tooShort"]);
    expect(codes(buildHunt(6))).toEqual(["route.tooLong"]);
    const older = buildHunt(6);
    expect(codes({ ...older, setup: { ...older.setup, ageBand: "age10plus" } })).toEqual([]);
  });

  it("requires the treasure as the last stop", () => {
    const hunt = buildHunt(3);
    expect(codes({ ...hunt, route: ["spot-3", "spot-1", "spot-2"] })).toEqual([
      "route.treasureNotLast",
    ]);
    expect(codes({ ...hunt, houseMap: { ...hunt.houseMap, treasureSpotId: null } })).toEqual([
      "route.noTreasure",
    ]);
  });

  it("flags unknown and duplicate spots with their index", () => {
    const hunt = buildHunt(4);
    const issues = validateRoute({ ...hunt, route: ["spot-1", "ghost", "spot-1", "spot-4"] });
    expect(issues).toEqual([
      { code: "route.unknownSpot", path: ["route", 1], params: { spotId: "ghost" } },
      { code: "route.duplicateSpot", path: ["route", 2], params: { spotId: "spot-1" } },
    ]);
  });

  it("reports an empty route", () => {
    expect(codes({ ...buildHunt(3), route: [] })).toEqual(["route.empty"]);
  });
});
