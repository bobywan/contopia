import { Link } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { THEMES } from "@/domain/catalog/setupOptions";
import { substituteHero } from "@/domain/heroToken";
import type { HuntSummary } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { Button } from "@/ui/Button";
import { LinkButton } from "@/ui/LinkButton";
import { Pictogram } from "@/ui/Pictogram";
import { Screen } from "@/ui/Screen";
import { usePalette } from "@/ui/theme";
import { UniverseMotif } from "@/ui/UniverseMotif";
import { UniverseTheme } from "@/ui/UniverseTheme";
import { useHuntLibrary } from "./useHuntLibrary";

const pill = "text-label-md font-label rounded-full px-3 py-1";

function SettingsLink() {
  const palette = usePalette();
  return (
    <Link href="/settings" asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={fr.home.settings}
        className="border-outline bg-surface-container h-12 w-12 items-center justify-center rounded-full border-2 active:opacity-80"
      >
        <Pictogram name="cog-outline" size={24} color={palette.onSurface} />
      </Pressable>
    </Link>
  );
}

/** Card tinted with the hunt's universe; the rest of the page stays neutral. */
function HuntCard({ hunt, onExport }: { hunt: HuntSummary; onExport: () => void }) {
  const icon = THEMES.find((t) => t.id === hunt.themeId)?.illustrationId ?? null;
  const ready = hunt.status === "ready";
  const title = substituteHero(hunt.title, null, fr.story.heroFallback) || fr.home.untitled;
  // Status colors are the same in every universe.
  const palette = usePalette();
  return (
    <UniverseTheme
      universe={hunt.themeId ?? undefined}
      className="rounded-card border-outline bg-surface-tint gap-4 border-2 border-b-4 p-4"
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 items-start gap-2">
          <View
            className={`flex-row items-center gap-1 rounded-full px-3 py-1 ${ready ? "bg-success" : "bg-warning-container"}`}
          >
            <Pictogram
              name={ready ? "check-decagram" : "note-edit-outline"}
              size={16}
              color={ready ? palette.onSuccess : palette.onWarningContainer}
            />
            <Text
              className={`font-label text-label-md ${ready ? "text-on-success" : "text-on-warning-container"}`}
            >
              {fr.home.status[hunt.status]}
            </Text>
          </View>
          <Text
            accessibilityRole="header"
            aria-level={2}
            className="font-headline text-headline-md text-on-surface"
          >
            {title}
          </Text>
        </View>
        <UniverseIcon name={icon} />
      </View>
      {/* The motif has its own column beside the short lines, so nothing is ever drawn over it. */}
      <View className="flex-row items-end gap-3">
        <View className="flex-1 gap-4">
          <View className="flex-row flex-wrap gap-2">
            {hunt.ageBand ? (
              <Text className={`${pill} bg-surface-container text-on-surface`}>
                {fr.ageBand[hunt.ageBand]}
              </Text>
            ) : null}
            <Text className={`${pill} bg-surface-container text-on-surface`}>
              {fr.home.stepCount(hunt.stepCount)}
            </Text>
          </View>
          <Text className="text-body-md text-on-surface">
            {fr.home.updatedOn(new Date(hunt.updatedAt).toLocaleDateString("fr-FR"))}
          </Text>
        </View>
        <UniverseMotif className="h-16 w-16" />
      </View>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <LinkButton
            href={{ pathname: "/hunt/[huntId]/setup", params: { huntId: hunt.id } }}
            label={fr.home.open}
            a11yLabel={`${fr.home.open} ${title}`}
          />
        </View>
        <View className="flex-1">
          <Button
            label={fr.home.export}
            a11yLabel={`${fr.home.export} ${title}`}
            variant="secondary"
            onPress={onExport}
          />
        </View>
      </View>
    </UniverseTheme>
  );
}

/** Decorative universe badge: accent tile, readable icon on it. */
function UniverseIcon({ name }: { name: string | null }) {
  const palette = usePalette();
  return (
    <View className="bg-accent h-12 w-12 items-center justify-center rounded-lg">
      <Pictogram name={name} size={28} color={palette.onAccent} />
    </View>
  );
}

function EmptyHome({ onCreate, onImport }: { onCreate: () => void; onImport: () => void }) {
  return (
    <View className="items-center gap-6 py-6">
      <View className="rounded-card border-outline bg-surface-container h-40 w-40 items-center justify-center border-2 border-b-4">
        <Pictogram name="map-outline" size={88} />
      </View>
      <View className="max-w-xs items-center gap-2">
        <Text
          accessibilityRole="header"
          aria-level={2}
          className="font-display text-display-lg-mobile text-on-surface text-center"
        >
          {fr.home.emptyTitle}
        </Text>
        <Text className="text-body-md text-on-surface-variant text-center">
          {fr.home.emptyBody}
        </Text>
      </View>
      <View className="w-full gap-2">
        <Button label={fr.home.createFirst} icon="plus-circle" onPress={onCreate} />
        <Button label={fr.home.importHunt} variant="secondary" onPress={onImport} />
        <LinkButton
          href="/settings/privacy"
          label={fr.home.privacyLink}
          icon="shield-outline"
          variant="secondary"
        />
      </View>
    </View>
  );
}

/** `banner` lets the route mount another feature's card (install help) without a cross-feature import. */
export function HomeScreen({ banner }: { banner?: ReactNode }) {
  const { hunts, notice, createHunt, importHunt, exportHunt } = useHuntLibrary();
  const empty = hunts?.length === 0;

  return (
    <Screen
      title={fr.home.title}
      headerAction={<SettingsLink />}
      action={
        hunts && !empty ? (
          <Button label={fr.home.newHunt} icon="plus-circle" onPress={() => void createHunt()} />
        ) : undefined
      }
    >
      {banner}

      {notice ? (
        <Text
          accessibilityLiveRegion="polite"
          className={`text-body-md ${notice.kind === "error" ? "text-error" : "text-success"}`}
        >
          {notice.message}
        </Text>
      ) : null}

      {hunts === null ? (
        <Text accessibilityLiveRegion="polite" className="text-body-md text-on-surface-variant">
          {fr.home.loading}
        </Text>
      ) : null}

      {empty ? (
        <EmptyHome onCreate={() => void createHunt()} onImport={() => void importHunt()} />
      ) : null}

      {hunts?.map((hunt) => (
        <HuntCard key={hunt.id} hunt={hunt} onExport={() => void exportHunt(hunt.id)} />
      ))}

      {hunts && !empty ? (
        <Button label={fr.home.importHunt} variant="secondary" onPress={() => void importHunt()} />
      ) : null}
      {__DEV__ ? <LinkButton href="/dev/streaming" label={fr.dev.streamingTitle} /> : null}
    </Screen>
  );
}
