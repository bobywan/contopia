import { Text, View } from "react-native";
import { getAgeProfile } from "@/domain/ageProfiles";
import { validateRoute } from "@/domain/routeRules";
import type { Hunt } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { describeIssue } from "@/i18n/issues";
import { useHuntDraft } from "@/state/huntDraftStore";
import { IconButton } from "@/ui/IconButton";
import { IssueList } from "@/ui/IssueList";
import { Pictogram } from "@/ui/Pictogram";
import { Section } from "@/ui/Section";
import { usePalette } from "@/ui/theme";

export function RouteList({ hunt }: { hunt: Hunt }) {
  const palette = usePalette();
  const moveStep = useHuntDraft((s) => s.moveStep);
  const removeRouteStop = useHuntDraft((s) => s.removeRouteStop);
  const { route, houseMap, setup } = hunt;
  const spots = new Map(houseMap.hidingSpots.map((s) => [s.id, s]));
  const zones = new Map(houseMap.zones.map((z) => [z.id, z]));
  const lastMovable = route.length - 2;
  const issues = validateRoute(hunt);
  const profile = setup.ageBand ? getAgeProfile(setup.ageBand) : null;

  return (
    <Section title={fr.map.route}>
      <Text className="text-ink text-sm">{fr.map.routeHelp}</Text>
      {profile && setup.ageBand ? (
        <Text className="text-night text-sm font-semibold">
          {fr.map.routeBounds(profile.minSteps, profile.maxSteps, fr.ageBand[setup.ageBand])}
        </Text>
      ) : null}

      {route.length === 0 ? <Text className="text-ink text-base">{fr.map.routeEmpty}</Text> : null}
      {route.map((spotId, index) => {
        const spot = spots.get(spotId);
        const zone = spot ? zones.get(spot.zoneId) : undefined;
        const label = [zone?.label, spot?.label].filter(Boolean).join(" · ");
        const isTreasure = spotId === houseMap.treasureSpotId;
        return (
          <View
            key={spotId}
            accessible
            accessibilityLabel={fr.map.stepLabel(index + 1, label)}
            className="rounded-card flex-row items-center gap-2 bg-white px-3 py-1"
          >
            <Text className="text-night w-6 text-center text-base font-bold">{index + 1}</Text>
            {isTreasure ? (
              <Pictogram name="treasure-chest" size={22} color={palette.treasure} />
            ) : null}
            <Text className="text-ink flex-1 text-base">{label}</Text>
            {isTreasure ? null : (
              <>
                <IconButton
                  icon="chevron-up"
                  label={fr.common.moveUp}
                  disabled={index === 0}
                  onPress={() => moveStep(index, index - 1)}
                />
                <IconButton
                  icon="chevron-down"
                  label={fr.common.moveDown}
                  disabled={index >= lastMovable}
                  onPress={() => moveStep(index, index + 1)}
                />
                <IconButton
                  icon="close"
                  label={fr.map.removeFromRoute}
                  onPress={() => removeRouteStop(spotId)}
                />
              </>
            )}
          </View>
        );
      })}

      {route.length > 0 && issues.length === 0 ? (
        <Text accessibilityLiveRegion="polite" className="text-leaf text-base">
          {fr.map.routeValid}
        </Text>
      ) : (
        <IssueList messages={issues.map(describeIssue)} />
      )}
    </Section>
  );
}
