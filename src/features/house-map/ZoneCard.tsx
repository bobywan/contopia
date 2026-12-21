import { Text, View } from "react-native";
import { ZONE_PRESETS } from "@/domain/catalog/housePresets";
import { lintPrivacy } from "@/domain/privacyLint";
import type { HidingSpot, Hunt, Zone } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { describeIssue } from "@/i18n/issues";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Chip } from "@/ui/Chip";
import { IconButton } from "@/ui/IconButton";
import { InlineForm } from "@/ui/InlineForm";
import { IssueList } from "@/ui/IssueList";
import { Pictogram } from "@/ui/Pictogram";
import { usePalette } from "@/ui/theme";

type ZoneCardProps = {
  zone: Zone;
  hunt: Hunt;
};

function SpotRow({ spot, hunt }: { spot: HidingSpot; hunt: Hunt }) {
  const palette = usePalette();
  const setTreasure = useHuntDraft((s) => s.setTreasure);
  const addRouteStop = useHuntDraft((s) => s.addRouteStop);
  const removeRouteStop = useHuntDraft((s) => s.removeRouteStop);
  const removeHidingSpot = useHuntDraft((s) => s.removeHidingSpot);
  const isTreasure = hunt.houseMap.treasureSpotId === spot.id;
  const inRoute = hunt.route.includes(spot.id);

  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        <Pictogram name={spot.pictogramId} size={22} color={palette.onSurface} />
        <Text className="font-body text-body-md text-on-surface flex-1">{spot.label}</Text>
      </View>
      <View className="flex-row gap-2 pl-8">
        <IconButton
          icon={isTreasure ? "treasure-chest" : "treasure-chest-outline"}
          label={isTreasure ? fr.map.treasure : fr.map.setTreasure}
          active={isTreasure}
          onPress={() => setTreasure(spot.id)}
        />
        <IconButton
          icon={inRoute ? "map-marker-check" : "map-marker-plus-outline"}
          label={inRoute ? fr.map.removeFromRoute : fr.map.addToRoute}
          active={inRoute}
          activeColor={palette.success}
          disabled={isTreasure}
          onPress={() => (inRoute ? removeRouteStop(spot.id) : addRouteStop(spot.id))}
        />
        <IconButton
          icon="trash-can-outline"
          label={fr.map.removeSpot(spot.label)}
          onPress={() => removeHidingSpot(spot.id)}
        />
      </View>
      <IssueList messages={lintPrivacy(spot.label, hunt.child.firstName).map(describeIssue)} />
    </View>
  );
}

export function ZoneCard({ zone, hunt }: ZoneCardProps) {
  const addHidingSpot = useHuntDraft((s) => s.addHidingSpot);
  const removeZone = useHuntDraft((s) => s.removeZone);
  const spots = hunt.houseMap.hidingSpots.filter((s) => s.zoneId === zone.id);
  const usedPresets = new Set(spots.map((s) => s.presetId));
  const suggestions =
    ZONE_PRESETS.find((p) => p.id === zone.presetId)?.spots.filter((s) => !usedPresets.has(s.id)) ??
    [];

  return (
    <View className="rounded-card border-outline bg-surface-container-low gap-3 border-2 p-4">
      <View className="flex-row items-center gap-2">
        <Text
          accessibilityRole="header"
          className="font-headline text-title-lg text-on-surface flex-1"
        >
          {zone.label}
        </Text>
        <IconButton
          icon="trash-can-outline"
          label={fr.map.removeZone(zone.label)}
          onPress={() => removeZone(zone.id)}
        />
      </View>
      <IssueList messages={lintPrivacy(zone.label, hunt.child.firstName).map(describeIssue)} />

      {spots.length === 0 ? (
        <Text className="font-body text-body-md text-on-surface-variant">{fr.map.noSpots}</Text>
      ) : null}
      {spots.map((spot) => (
        <SpotRow key={spot.id} spot={spot} hunt={hunt} />
      ))}

      {suggestions.length > 0 ? (
        <View className="flex-row flex-wrap gap-2">
          {suggestions.map((preset) => (
            <Chip
              key={preset.id}
              accessibilityRole="button"
              label={`+ ${preset.label}`}
              pictogram={preset.pictogramId}
              onPress={() => addHidingSpot(zone.id, preset.label, preset.id, preset.pictogramId)}
            />
          ))}
        </View>
      ) : null}
      <InlineForm
        placeholder={fr.map.customSpotPlaceholder}
        submitLabel={fr.common.add}
        onSubmit={(label) => addHidingSpot(zone.id, label, null, null)}
      />
    </View>
  );
}
