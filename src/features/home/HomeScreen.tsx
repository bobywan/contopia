import { type Href, Link } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { BUILDER_STEPS } from "@/domain/builderSteps";
import { THEMES } from "@/domain/catalog/setupOptions";
import { substituteHero } from "@/domain/heroToken";
import type { HuntSummary } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { Button } from "@/ui/Button";
import { IconButton } from "@/ui/IconButton";
import { LinkButton } from "@/ui/LinkButton";
import { Pictogram } from "@/ui/Pictogram";
import { Screen } from "@/ui/Screen";
import { usePalette } from "@/ui/theme";
import { UniverseMotif } from "@/ui/UniverseMotif";
import { UniverseTheme } from "@/ui/UniverseTheme";
import { useHuntLibrary } from "./useHuntLibrary";

const pill = "text-label-md font-label rounded-full px-3 py-1";

function IconLink({ href, icon, label }: { href: Href; icon: string; label: string }) {
  const palette = usePalette();
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        className="border-outline bg-surface-container h-12 w-12 items-center justify-center rounded-full border-2 active:opacity-80"
      >
        <Pictogram name={icon} size={24} color={palette.onSurface} />
      </Pressable>
    </Link>
  );
}

function Brand() {
  const palette = usePalette();
  return (
    <View className="flex-1 flex-row items-center gap-3">
      <View className="border-outline bg-accent h-11 w-11 items-center justify-center rounded-full border-2">
        <Pictogram name="compass" size={28} color={palette.onAccent} />
      </View>
      <Text className="font-display text-headline-md text-on-surface">Contopia</Text>
    </View>
  );
}

/** Where the card's main button leads: the game when ready, else the first unfinished step. */
function mainAction({ id, status, completedSteps }: HuntSummary) {
  const params = { huntId: id };
  if (status === "ready") {
    return {
      href: { pathname: "/hunt/[huntId]/play", params },
      label: fr.home.launch,
      icon: "play",
    } as const;
  }
  const step = completedSteps === null ? undefined : BUILDER_STEPS[completedSteps];
  if (step === "map" || step === "story") {
    return {
      href: { pathname: `/hunt/[huntId]/${step}`, params },
      label: fr.home.resume[step],
      icon: step === "map" ? "home-outline" : "book-open-variant",
    } as const;
  }
  return {
    href: { pathname: "/hunt/[huntId]/setup", params },
    label: step ? fr.home.resume.setup : fr.home.open,
    icon: "compass-outline",
  } as const;
}

/** Card tinted with the hunt's universe; the rest of the page stays neutral. */
function HuntCard({ hunt, onExport }: { hunt: HuntSummary; onExport: () => void }) {
  const icon = THEMES.find((t) => t.id === hunt.themeId)?.illustrationId ?? null;
  const ready = hunt.status === "ready";
  const title = substituteHero(hunt.title, null, fr.story.heroFallback) || fr.home.untitled;
  const main = mainAction(hunt);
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
              {ready || hunt.completedSteps === null
                ? fr.home.status[hunt.status]
                : fr.home.draftProgress(hunt.completedSteps + 1, BUILDER_STEPS.length)}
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
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <LinkButton
            href={main.href}
            label={main.label}
            icon={main.icon}
            a11yLabel={`${main.label} ${title}`}
          />
        </View>
        {ready ? (
          <IconLink
            href={{ pathname: "/hunt/[huntId]/print", params: { huntId: hunt.id } }}
            icon="printer-outline"
            label={`${fr.home.print} ${title}`}
          />
        ) : null}
        <IconButton icon="download" label={`${fr.home.export} ${title}`} onPress={onExport} />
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
      brand={<Brand />}
      headerAction={<IconLink href="/settings" icon="cog-outline" label={fr.home.settings} />}
      action={
        hunts && !empty ? (
          <Button label={fr.home.newHunt} icon="plus-circle" onPress={() => void createHunt()} />
        ) : undefined
      }
    >
      {empty ? null : (
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text
            accessibilityRole="header"
            className="font-display text-display-lg-mobile text-on-surface"
          >
            {fr.home.title}
          </Text>
          {hunts ? (
            <Text className={`${pill} bg-surface-container-low text-on-surface`}>
              {fr.home.count(hunts.length)}
            </Text>
          ) : null}
        </View>
      )}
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
