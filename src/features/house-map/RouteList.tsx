import { useRef } from "react";
import { Text, View } from "react-native";
import { getAgeProfile } from "@/domain/ageProfiles";
import { removeRouteStop as withoutRouteStop } from "@/domain/houseMapRules";
import { validateRoute } from "@/domain/routeRules";
import type { Hunt } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { describeIssue } from "@/i18n/issues";
import { useHuntDraft } from "@/state/huntDraftStore";
import { focusAfterRender } from "@/ui/focus";
import { IconButton } from "@/ui/IconButton";
import { IssueList } from "@/ui/IssueList";
import { Pictogram } from "@/ui/Pictogram";
import { Section } from "@/ui/Section";
import { usePalette } from "@/ui/theme";
import { LossConfirmPanel, useLossConfirm } from "./lossConfirm";

export function RouteList({ hunt }: { hunt: Hunt }) {
  const palette = usePalette();
  const titleRef = useRef<Text>(null);
  const moveStep = useHuntDraft((s) => s.moveStep);
  const removeRouteStop = useHuntDraft((s) => s.removeRouteStop);
  const confirm = useLossConfirm(hunt);
  const { route, houseMap, setup } = hunt;
  const spots = new Map(houseMap.hidingSpots.map((s) => [s.id, s]));
  const zones = new Map(houseMap.zones.map((z) => [z.id, z]));
  const lastMovable = route.length - 2;
  const issues = validateRoute(hunt);
  const profile = setup.ageBand ? getAgeProfile(setup.ageBand) : null;

  return (
    <Section title={fr.map.route} titleRef={titleRef}>
      <Text className="font-body text-body-md text-on-surface-variant">{fr.map.routeHelp}</Text>
      {profile && setup.ageBand ? (
        <Text className="font-label text-label-lg text-on-surface">
          {fr.map.routeBounds(profile.minSteps, profile.maxSteps, fr.ageBand[setup.ageBand])}
        </Text>
      ) : null}

      {route.length === 0 ? (
        <Text className="font-body text-body-md text-on-surface">{fr.map.routeEmpty}</Text>
      ) : null}
      {route.map((spotId, index) => {
        const spot = spots.get(spotId);
        const zone = spot ? zones.get(spot.zoneId) : undefined;
        const label = [zone?.label, spot?.label].filter(Boolean).join(" · ");
        const isTreasure = spotId === houseMap.treasureSpotId;
        return (
          <View
            key={spotId}
            accessible={isTreasure}
            accessibilityLabel={isTreasure ? `${fr.map.finalSpot} : ${label}` : undefined}
            className={`rounded-card border-outline gap-2 border-2 border-b-4 p-4 ${
              isTreasure ? "bg-warning-container" : "bg-surface-container"
            }`}
          >
            <View className="flex-row items-center gap-2">
              {isTreasure ? (
                <Pictogram name="treasure-chest" size={24} color={palette.onWarningContainer} />
              ) : null}
              <View className="flex-1">
                <Text
                  className={`font-label text-label-md ${
                    isTreasure ? "text-on-warning-container" : "text-on-surface-variant"
                  }`}
                >
                  {isTreasure ? fr.map.finalSpot : fr.map.stepNumber(index + 1)}
                </Text>
                <Text
                  className={`font-headline text-title-lg ${
                    isTreasure ? "text-on-warning-container" : "text-on-surface"
                  }`}
                >
                  {label}
                </Text>
              </View>
            </View>
            {isTreasure ? null : (
              <View className="flex-row gap-2">
                <IconButton
                  icon="chevron-up"
                  label={`${fr.common.moveUp} : ${label}`}
                  disabled={index === 0}
                  onPress={() => moveStep(index, index - 1)}
                />
                <IconButton
                  icon="chevron-down"
                  label={`${fr.common.moveDown} : ${label}`}
                  disabled={index >= lastMovable}
                  onPress={() => moveStep(index, index + 1)}
                />
                <IconButton
                  icon="close"
                  label={`${fr.map.removeFromRoute} : ${label}`}
                  onPress={(event) =>
                    confirm.request(event, {
                      targetId: spotId,
                      action: fr.map.removeFromRoute,
                      after: withoutRouteStop(hunt, spotId),
                      remove: () => {
                        removeRouteStop(spotId);
                        focusAfterRender(titleRef);
                      },
                    })
                  }
                />
              </View>
            )}
            {confirm.pending?.targetId === spotId ? <LossConfirmPanel confirm={confirm} /> : null}
          </View>
        );
      })}

      {route.length > 0 && issues.length === 0 ? (
        <Text accessibilityLiveRegion="polite" className="font-label text-label-lg text-success">
          {fr.map.routeValid}
        </Text>
      ) : null}
      <IssueList messages={issues.map(describeIssue)} />
    </Section>
  );
}
