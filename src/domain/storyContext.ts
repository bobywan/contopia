import { lintPrivacy } from "./privacyLint";
import { validateRoute } from "./routeRules";
import { isSetupComplete, validateSetup } from "./setupRules";
import type {
  CatalogOption,
  Hunt,
  Issue,
  SetupChoice,
  StoryContext,
  StoryContextSpot,
} from "./types";

export type StoryContextResult =
  | { ok: true; context: StoryContext }
  | { ok: false; issues: Issue[] };

/**
 * The only way to build what leaves the device. Fails on incomplete setup, invalid route or any
 * personal data detected in labels typed by the parent.
 */
export function buildStoryContext(
  hunt: Hunt,
  catalog: readonly CatalogOption[],
): StoryContextResult {
  const { setup, houseMap, route } = hunt;
  const issues = [...validateSetup(setup), ...validateRoute(hunt)];
  if (houseMap.terrain === null) {
    issues.push({ code: "setup.missing", path: ["houseMap", "terrain"], params: {} });
  }
  if (!isSetupComplete(setup) || houseMap.terrain === null || issues.length > 0) {
    return { ok: false, issues };
  }

  const firstName = hunt.child.firstName;
  const label = (key: "theme" | "character" | "companion" | "quest", choice: SetupChoice) => {
    if (choice.kind === "custom") {
      issues.push(...lintPrivacy(choice.label, firstName, ["setup", key]));
      return choice.label;
    }
    const option = catalog.find((o) => o.id === choice.optionId && o.category === key);
    if (!option) {
      issues.push({ code: "setup.unknownOption", path: ["setup", key], params: {} });
      return "";
    }
    return option.label;
  };
  const theme = label("theme", setup.theme);
  const character = label("character", setup.character);
  const companion = label("companion", setup.companion);
  const quest = label("quest", setup.quest);

  const zones = new Map(houseMap.zones.map((z) => [z.id, z]));
  const spots = new Map(houseMap.hidingSpots.map((s) => [s.id, s]));
  const contextRoute: StoryContextSpot[] = route.map((spotId, index) => {
    const spot = spots.get(spotId);
    const zone = spot ? zones.get(spot.zoneId) : undefined;
    const zoneLabel = zone?.label ?? "";
    const hidingSpotLabel = spot?.label ?? "";
    issues.push(
      ...lintPrivacy(zoneLabel, firstName, ["route", index, "zone"]),
      ...lintPrivacy(hidingSpotLabel, firstName, ["route", index, "spot"]),
    );
    return {
      position: index + 1,
      zoneLabel,
      hidingSpotLabel,
      location: zone?.location ?? "indoor",
      isTreasure: spotId === houseMap.treasureSpotId,
    };
  });

  const context: StoryContext = {
    theme,
    character,
    companion,
    quest,
    tone: setup.tone,
    ageBand: setup.ageBand,
    terrain: houseMap.terrain,
    route: contextRoute,
  };
  return issues.length > 0 ? { ok: false, issues } : { ok: true, context };
}
