import { useRef } from "react";
import { Text, View } from "react-native";
import { ZONE_PRESETS } from "@/domain/catalog/housePresets";
import * as map from "@/domain/houseMapRules";
import { lintPrivacy } from "@/domain/privacyLint";
import type { HidingSpot, Hunt, Zone } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { describeIssue } from "@/i18n/issues";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Chip } from "@/ui/Chip";
import { focusAfterRender } from "@/ui/focus";
import { IconButton } from "@/ui/IconButton";
import { InlineForm } from "@/ui/InlineForm";
import { IssueList } from "@/ui/IssueList";
import { Pictogram } from "@/ui/Pictogram";
import { usePalette } from "@/ui/theme";
import { LossConfirmPanel, useLossConfirm } from "./lossConfirm";

type ZoneCardProps = {
  zone: Zone;
  hunt: Hunt;
  onRemoved: () => void;
};

type SpotRowProps = { spot: HidingSpot; hunt: Hunt; onRemoved: () => void };

function SpotRow({ spot, hunt, onRemoved }: SpotRowProps) {
  const palette = usePalette();
  const setTreasure = useHuntDraft((s) => s.setTreasure);
  const addRouteStop = useHuntDraft((s) => s.addRouteStop);
  const removeRouteStop = useHuntDraft((s) => s.removeRouteStop);
  const removeHidingSpot = useHuntDraft((s) => s.removeHidingSpot);
  const isTreasure = hunt.houseMap.treasureSpotId === spot.id;
  const confirm = useLossConfirm(hunt);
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
          onPress={(event) =>
            inRoute
              ? confirm.request(event, {
                  targetId: spot.id,
                  action: fr.map.removeFromRoute,
                  after: map.removeRouteStop(hunt, spot.id),
                  remove: () => {
                    removeRouteStop(spot.id);
                    focusAfterRender(confirm.triggerRef);
                  },
                })
              : addRouteStop(spot.id)
          }
        />
        <IconButton
          icon="trash-can-outline"
          label={fr.map.removeSpot(spot.label)}
          onPress={(event) =>
            confirm.request(event, {
              targetId: spot.id,
              action: fr.map.removeSpot(spot.label),
              after: map.removeHidingSpot(hunt, spot.id),
              remove: () => {
                removeHidingSpot(spot.id);
                onRemoved();
              },
            })
          }
        />
      </View>
      <LossConfirmPanel confirm={confirm} />
      <IssueList messages={lintPrivacy(spot.label, hunt.child.firstName).map(describeIssue)} />
    </View>
  );
}

export function ZoneCard({ zone, hunt, onRemoved }: ZoneCardProps) {
  const titleRef = useRef<Text>(null);
  const addHidingSpot = useHuntDraft((s) => s.addHidingSpot);
  const removeZone = useHuntDraft((s) => s.removeZone);
  const confirm = useLossConfirm(hunt);
  const spots = hunt.houseMap.hidingSpots.filter((s) => s.zoneId === zone.id);
  const usedPresets = new Set(spots.map((s) => s.presetId));
  const suggestions =
    ZONE_PRESETS.find((p) => p.id === zone.presetId)?.spots.filter((s) => !usedPresets.has(s.id)) ??
    [];

  return (
    <View className="rounded-card border-outline bg-surface-container-low gap-3 border-2 p-4">
      <View className="flex-row items-center gap-2">
        <Text
          ref={titleRef}
          tabIndex={-1}
          accessibilityRole="header"
          aria-level={3}
          className="font-headline text-title-lg text-on-surface flex-1"
        >
          {zone.label}
        </Text>
        <IconButton
          icon="trash-can-outline"
          label={fr.map.removeZone(zone.label)}
          onPress={(event) =>
            confirm.request(event, {
              targetId: zone.id,
              action: fr.map.removeZone(zone.label),
              after: map.removeZone(hunt, zone.id),
              remove: () => {
                removeZone(zone.id);
                onRemoved();
              },
            })
          }
        />
      </View>
      <LossConfirmPanel confirm={confirm} />
      <IssueList messages={lintPrivacy(zone.label, hunt.child.firstName).map(describeIssue)} />

      {spots.length === 0 ? (
        <Text className="font-body text-body-md text-on-surface-variant">{fr.map.noSpots}</Text>
      ) : null}
      {spots.map((spot) => (
        <SpotRow
          key={spot.id}
          spot={spot}
          hunt={hunt}
          onRemoved={() => focusAfterRender(titleRef)}
        />
      ))}

      {suggestions.length > 0 ? (
        <View className="flex-row flex-wrap gap-2">
          {suggestions.map((preset) => (
            <Chip
              key={preset.id}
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
