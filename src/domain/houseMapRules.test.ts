import { buildHunt } from "@/test/factories";
import {
  addHidingSpot,
  addRouteStop,
  addZone,
  removeHidingSpot,
  removeRouteStop,
  removeZone,
  renameHidingSpot,
  setTerrain,
  setTreasure,
} from "./houseMapRules";
import type { HidingSpot } from "./types";

const spot = (id: string, zoneId = "living"): HidingSpot => ({
  id,
  zoneId,
  label: ` Cachette ${id} `,
  presetId: null,
  pictogramId: null,
  parentNote: null,
});

describe("zones and spots", () => {
  it("adds trimmed labels and ignores empty or duplicate entries", () => {
    const hunt = buildHunt(3);
    const withKitchen = addZone(hunt, {
      id: "kitchen",
      label: " Cuisine ",
      location: "indoor",
      presetId: "kitchen",
    });
    expect(withKitchen.houseMap.zones.at(-1)?.label).toBe("Cuisine");
    expect(addZone(withKitchen, { id: "x", label: "  ", location: "indoor", presetId: null })).toBe(
      withKitchen,
    );
    const withSpot = addHidingSpot(withKitchen, spot("s9", "kitchen"));
    expect(withSpot.houseMap.hidingSpots.at(-1)?.label).toBe("Cachette s9");
    expect(addHidingSpot(withSpot, spot("s9", "kitchen"))).toBe(withSpot);
    expect(addHidingSpot(withSpot, spot("s10", "ghost-zone"))).toBe(withSpot);
  });

  it("removing a spot cleans the route and the treasure", () => {
    const hunt = buildHunt(3);
    const noTreasure = removeHidingSpot(hunt, "spot-3");
    expect(noTreasure.route).toEqual(["spot-1", "spot-2"]);
    expect(noTreasure.houseMap.treasureSpotId).toBeNull();
  });

  it("removing a zone removes its spots everywhere", () => {
    const hunt = buildHunt(3);
    const cleared = removeZone(hunt, "living");
    expect(cleared.houseMap.zones).toEqual([]);
    expect(cleared.houseMap.hidingSpots).toEqual([]);
    expect(cleared.route).toEqual([]);
    expect(cleared.houseMap.treasureSpotId).toBeNull();
  });

  it("returns the same hunt when nothing changes", () => {
    const hunt = buildHunt(3);
    expect(setTerrain(hunt, "indoor")).toBe(hunt);
    expect(renameHidingSpot(hunt, "spot-1", "   ")).toBe(hunt);
    expect(removeZone(hunt, "ghost")).toBe(hunt);
  });
});

describe("route", () => {
  const base = addHidingSpot(buildHunt(3), spot("spot-9"));

  it("inserts new stops before the treasure", () => {
    expect(addRouteStop(base, "spot-9").route).toEqual(["spot-1", "spot-2", "spot-9", "spot-3"]);
    expect(addRouteStop(base, "spot-1")).toBe(base);
    expect(addRouteStop(base, "ghost")).toBe(base);
  });

  it("appends when there is no treasure yet", () => {
    const noTreasure = { ...base, houseMap: { ...base.houseMap, treasureSpotId: null } };
    expect(addRouteStop(noTreasure, "spot-9").route.at(-1)).toBe("spot-9");
  });

  it("moves the chosen treasure to the end and keeps the old one as a stop", () => {
    const next = setTreasure(base, "spot-1");
    expect(next.houseMap.treasureSpotId).toBe("spot-1");
    expect(next.route).toEqual(["spot-2", "spot-3", "spot-1"]);
    expect(setTreasure(base, "spot-9").route).toEqual(["spot-1", "spot-2", "spot-3", "spot-9"]);
  });

  it("never removes the treasure from the route directly", () => {
    expect(removeRouteStop(base, "spot-3")).toBe(base);
    expect(removeRouteStop(base, "spot-2").route).toEqual(["spot-1", "spot-3"]);
  });
});
