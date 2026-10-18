import { getAgeProfile } from "./ageProfiles";
import type { Hunt, Issue } from "./types";

export function validateRoute(hunt: Pick<Hunt, "route" | "houseMap" | "setup">): Issue[] {
  const { route, houseMap, setup } = hunt;
  const issues: Issue[] = [];

  if (houseMap.treasureSpotId === null) {
    issues.push({ code: "route.noTreasure", path: ["houseMap", "treasureSpotId"], params: {} });
  }
  if (route.length === 0) {
    issues.push({ code: "route.empty", path: ["route"], params: {} });
    return issues;
  }

  if (setup.ageBand !== null) {
    const { minSteps, maxSteps } = getAgeProfile(setup.ageBand);
    if (route.length < minSteps) {
      issues.push({
        code: "route.tooShort",
        path: ["route"],
        params: { min: minSteps, count: route.length },
      });
    }
    if (route.length > maxSteps) {
      issues.push({
        code: "route.tooLong",
        path: ["route"],
        params: { max: maxSteps, count: route.length },
      });
    }
  }

  const knownSpots = new Set(houseMap.hidingSpots.map((s) => s.id));
  const seen = new Set<string>();
  route.forEach((spotId, index) => {
    if (!knownSpots.has(spotId)) {
      issues.push({ code: "route.unknownSpot", path: ["route", index], params: { spotId } });
    }
    if (seen.has(spotId)) {
      issues.push({ code: "route.duplicateSpot", path: ["route", index], params: { spotId } });
    }
    seen.add(spotId);
  });

  if (houseMap.treasureSpotId !== null && route.at(-1) !== houseMap.treasureSpotId) {
    issues.push({ code: "route.treasureNotLast", path: ["route"], params: {} });
  }
  return issues;
}
