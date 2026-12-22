import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { type Text, View } from "react-native";
import { zonePresetsForTerrain } from "@/domain/catalog/housePresets";
import type { SpotLocation, Terrain } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { focusAfterRender } from "@/ui/focus";
import { InlineForm } from "@/ui/InlineForm";
import { Screen } from "@/ui/Screen";
import { Section } from "@/ui/Section";
import { RouteList } from "./RouteList";
import { ZoneCard } from "./ZoneCard";

const TERRAINS: readonly Terrain[] = ["indoor", "garden", "mixed"];
const LOCATIONS: readonly SpotLocation[] = ["indoor", "outdoor"];

export function HouseMapScreen() {
  const router = useRouter();
  const hunt = useHuntDraft((s) => s.hunt);
  const setTerrain = useHuntDraft((s) => s.setTerrain);
  const addZone = useHuntDraft((s) => s.addZone);
  const [customLocation, setCustomLocation] = useState<SpotLocation>("indoor");
  const zonesTitleRef = useRef<Text>(null);
  if (!hunt) return null;

  const { terrain, zones } = hunt.houseMap;
  const usedPresets = new Set(zones.map((z) => z.presetId));
  const presets = zonePresetsForTerrain(terrain).filter((p) => !usedPresets.has(p.id));
  const location: SpotLocation =
    terrain === "garden" ? "outdoor" : terrain === "indoor" ? "indoor" : customLocation;

  return (
    <Screen
      title={fr.map.title}
      action={
        <Button
          label={fr.map.next}
          icon="arrow-right"
          iconAfter
          onPress={() =>
            router.push({ pathname: "/hunt/[huntId]/story", params: { huntId: hunt.id } })
          }
        />
      }
    >
      <Section title={fr.map.terrain}>
        <View className="flex-row flex-wrap gap-2">
          {TERRAINS.map((t) => (
            <Chip
              key={t}
              label={fr.map.terrains[t]}
              selected={terrain === t}
              onPress={() => setTerrain(t)}
            />
          ))}
        </View>
      </Section>

      {terrain ? (
        <Section title={fr.map.zones} titleRef={zonesTitleRef}>
          {presets.length > 0 ? (
            <View className="flex-row flex-wrap gap-2">
              {presets.map((preset) => (
                <Chip
                  key={preset.id}
                  label={`+ ${preset.label}`}
                  pictogram={preset.pictogramId}
                  onPress={() => addZone(preset.label, preset.location, preset.id)}
                />
              ))}
            </View>
          ) : null}
          {terrain === "mixed" ? (
            <View className="flex-row gap-2">
              {LOCATIONS.map((l) => (
                <Chip
                  key={l}
                  label={fr.map.locations[l]}
                  selected={customLocation === l}
                  onPress={() => setCustomLocation(l)}
                />
              ))}
            </View>
          ) : null}
          <InlineForm
            placeholder={fr.map.customZonePlaceholder}
            submitLabel={fr.common.add}
            onSubmit={(label) => addZone(label, location, null)}
          />
          {zones.map((zone) => (
            <ZoneCard
              key={zone.id}
              zone={zone}
              hunt={hunt}
              onRemoved={() => focusAfterRender(zonesTitleRef)}
            />
          ))}
        </Section>
      ) : null}

      <RouteList hunt={hunt} />
    </Screen>
  );
}
