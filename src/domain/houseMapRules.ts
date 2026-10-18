import type { HidingSpot, Hunt, Id, Terrain, Zone } from "./types";

// Commands return the same object when nothing changes, so callers can skip saving.

function withMap(hunt: Hunt, houseMap: Partial<Hunt["houseMap"]>, route = hunt.route): Hunt {
  return { ...hunt, houseMap: { ...hunt.houseMap, ...houseMap }, route };
}

export function setTerrain(hunt: Hunt, terrain: Terrain): Hunt {
  return hunt.houseMap.terrain === terrain ? hunt : withMap(hunt, { terrain });
}

export function addZone(hunt: Hunt, zone: Zone): Hunt {
  const label = zone.label.trim();
  if (label === "" || hunt.houseMap.zones.some((z) => z.id === zone.id)) return hunt;
  return withMap(hunt, { zones: [...hunt.houseMap.zones, { ...zone, label }] });
}

export function renameZone(hunt: Hunt, zoneId: Id, label: string): Hunt {
  const trimmed = label.trim();
  if (trimmed === "") return hunt;
  return withMap(hunt, {
    zones: hunt.houseMap.zones.map((z) => (z.id === zoneId ? { ...z, label: trimmed } : z)),
  });
}

export function addHidingSpot(hunt: Hunt, spot: HidingSpot): Hunt {
  const label = spot.label.trim();
  const zoneExists = hunt.houseMap.zones.some((z) => z.id === spot.zoneId);
  if (label === "" || !zoneExists || hunt.houseMap.hidingSpots.some((s) => s.id === spot.id)) {
    return hunt;
  }
  return withMap(hunt, { hidingSpots: [...hunt.houseMap.hidingSpots, { ...spot, label }] });
}

export function renameHidingSpot(hunt: Hunt, spotId: Id, label: string): Hunt {
  const trimmed = label.trim();
  if (trimmed === "") return hunt;
  return withMap(hunt, {
    hidingSpots: hunt.houseMap.hidingSpots.map((s) =>
      s.id === spotId ? { ...s, label: trimmed } : s,
    ),
  });
}

/** Removing spots also removes them from the route and clears the treasure if needed. */
function removeSpots(hunt: Hunt, spotIds: ReadonlySet<Id>, zones = hunt.houseMap.zones): Hunt {
  const { treasureSpotId } = hunt.houseMap;
  return withMap(
    hunt,
    {
      zones,
      hidingSpots: hunt.houseMap.hidingSpots.filter((s) => !spotIds.has(s.id)),
      treasureSpotId:
        treasureSpotId !== null && spotIds.has(treasureSpotId) ? null : treasureSpotId,
    },
    hunt.route.filter((id) => !spotIds.has(id)),
  );
}

export function removeHidingSpot(hunt: Hunt, spotId: Id): Hunt {
  if (!hunt.houseMap.hidingSpots.some((s) => s.id === spotId)) return hunt;
  return removeSpots(hunt, new Set([spotId]));
}

export function removeZone(hunt: Hunt, zoneId: Id): Hunt {
  if (!hunt.houseMap.zones.some((z) => z.id === zoneId)) return hunt;
  const spotIds = new Set(
    hunt.houseMap.hidingSpots.filter((s) => s.zoneId === zoneId).map((s) => s.id),
  );
  return removeSpots(
    hunt,
    spotIds,
    hunt.houseMap.zones.filter((z) => z.id !== zoneId),
  );
}

/** The treasure always closes the route; the previous treasure stays as an ordinary stop. */
export function setTreasure(hunt: Hunt, spotId: Id): Hunt {
  if (hunt.houseMap.treasureSpotId === spotId) return hunt;
  if (!hunt.houseMap.hidingSpots.some((s) => s.id === spotId)) return hunt;
  return withMap(hunt, { treasureSpotId: spotId }, [
    ...hunt.route.filter((id) => id !== spotId),
    spotId,
  ]);
}

/** New stops go just before the treasure. */
export function addRouteStop(hunt: Hunt, spotId: Id): Hunt {
  const known = hunt.houseMap.hidingSpots.some((s) => s.id === spotId);
  if (!known || hunt.route.includes(spotId)) return hunt;
  const { route } = hunt;
  const treasureLast =
    hunt.houseMap.treasureSpotId !== null && route.at(-1) === hunt.houseMap.treasureSpotId;
  const next = treasureLast
    ? [...route.slice(0, -1), spotId, ...route.slice(-1)]
    : [...route, spotId];
  return { ...hunt, route: next };
}

/** The treasure leaves the route only by choosing another treasure. */
export function removeRouteStop(hunt: Hunt, spotId: Id): Hunt {
  if (spotId === hunt.houseMap.treasureSpotId || !hunt.route.includes(spotId)) return hunt;
  return { ...hunt, route: hunt.route.filter((id) => id !== spotId) };
}
