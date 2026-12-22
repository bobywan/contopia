import { completedStepCount } from "./builderSteps";
import { SETUP_CATALOG } from "./catalog/setupOptions";
import { heroAddress, substituteHero } from "./heroToken";
import type { Hunt, HuntSummary, Id, IsoDateTime } from "./types";
import { HERO_TOKEN, HUNT_SCHEMA_VERSION } from "./types";

export function createHunt(id: Id, now: IsoDateTime): Hunt {
  return {
    schemaVersion: HUNT_SCHEMA_VERSION,
    id,
    createdAt: now,
    updatedAt: now,
    status: "draft",
    child: { firstName: null },
    setup: {
      theme: null,
      character: null,
      companion: null,
      quest: null,
      tone: null,
      ageBand: null,
    },
    houseMap: { terrain: null, zones: [], hidingSpots: [], treasureSpotId: null },
    route: [],
    story: null,
  };
}

/** "Zone · hiding spot", as the parent named them. */
export function spotLabel(hunt: Hunt, spotId: Id): string {
  const spot = hunt.houseMap.hidingSpots.find((s) => s.id === spotId);
  const zone = hunt.houseMap.zones.find((z) => z.id === spot?.zoneId);
  return [zone?.label, spot?.label].filter(Boolean).join(" · ");
}

/** Empty title means "untitled", a hero token left means no name is known: the UI provides both copies. */
export function summarizeHunt(hunt: Hunt): HuntSummary {
  return {
    id: hunt.id,
    title: substituteHero(
      hunt.story?.title.text.trim() ?? "",
      hunt.child.firstName,
      heroAddress(hunt, SETUP_CATALOG) ?? HERO_TOKEN,
    ),
    status: hunt.status,
    ageBand: hunt.setup.ageBand,
    themeId: hunt.setup.theme?.kind === "catalog" ? hunt.setup.theme.optionId : null,
    stepCount: hunt.route.length,
    completedSteps: completedStepCount(hunt),
    updatedAt: hunt.updatedAt,
  };
}
