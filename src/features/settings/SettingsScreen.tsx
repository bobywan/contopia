import { type Href, Link } from "expo-router";
import type { ComponentProps, ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { appearanceSchema } from "@/domain/appearance";
import { fr } from "@/i18n/fr";
import { PROVIDER_CONFIG } from "@/services/ai/providers/config";
import { getAppVersion } from "@/services/pwa/pwa";
import { useSettings } from "@/state/settingsStore";
import { Chip } from "@/ui/Chip";
import { Pictogram } from "@/ui/Pictogram";
import { Screen } from "@/ui/Screen";
import { usePalette } from "@/ui/theme";
import { useReduceMotion } from "@/ui/useReduceMotion";
import { useAiProvider } from "./useAiProvider";

const card = "rounded-card border-outline bg-surface-container border-2 border-b-4 p-4";

function CardText({
  icon,
  title,
  detail,
  heading = false,
}: {
  icon: ComponentProps<typeof Pictogram>["name"];
  title: string;
  detail?: string;
  heading?: boolean;
}) {
  return (
    <View className="flex-1 flex-row items-center gap-3">
      <Pictogram name={icon} size={24} />
      <View className="flex-1">
        <Text
          {...(heading ? { accessibilityRole: "header", "aria-level": 2 } : {})}
          className="font-title text-title-md text-on-surface"
        >
          {title}
        </Text>
        {detail ? (
          <Text className="font-body text-label-md text-on-surface-variant">{detail}</Text>
        ) : null}
      </View>
    </View>
  );
}

function LinkCard({ href, label, children }: { href: Href; label: string; children: ReactNode }) {
  const palette = usePalette();
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        className={`${card} min-h-12 flex-row items-center gap-3 active:opacity-80`}
      >
        {children}
        <Pictogram name="chevron-right" size={24} color={palette.onSurface} />
      </Pressable>
    </Link>
  );
}

export function SettingsScreen({ install }: { install: ReactNode }) {
  const version = getAppVersion();
  const appearance = useSettings((state) => state.appearance);
  const chooseAppearance = useSettings((state) => state.chooseAppearance);
  const { active } = useAiProvider();
  const reduceMotion = useReduceMotion();
  const palette = usePalette();
  const aiStatus =
    active === undefined
      ? fr.ai.loading
      : active
        ? fr.ai.current(PROVIDER_CONFIG[active].displayName)
        : fr.ai.none;

  return (
    <Screen title={fr.settings.title} back={{ href: "/", label: fr.settings.backHome }}>
      <View className={`${card} gap-3`}>
        <CardText icon="theme-light-dark" title={fr.settings.appearance} heading />
        <View role="group" aria-label={fr.settings.appearance} className="flex-row flex-wrap gap-2">
          {appearanceSchema.unwrap().options.map((option) => (
            <Chip
              key={option}
              label={fr.settings.appearances[option]}
              selected={option === appearance}
              onPress={() => chooseAppearance(option)}
            />
          ))}
        </View>
      </View>

      <LinkCard href="/settings/ai-provider" label={`${fr.settings.aiKey}. ${aiStatus}`}>
        <CardText icon="key-outline" title={fr.settings.aiKey} detail={aiStatus} />
      </LinkCard>

      <View className={`${card} flex-row flex-wrap items-center gap-3`}>
        <CardText
          icon="motion-pause-outline"
          title={fr.settings.reduceMotion}
          detail={fr.settings.followsDevice}
          heading
        />
        <View
          className={`flex-row items-center gap-1 rounded-full px-3 py-1 ${
            reduceMotion ? "bg-success" : "bg-surface-container-low"
          }`}
        >
          <Pictogram
            name={reduceMotion ? "check-circle" : "minus-circle-outline"}
            size={18}
            color={reduceMotion ? palette.onSuccess : palette.onSurface}
          />
          <Text
            className={`font-label text-label-md ${reduceMotion ? "text-on-success" : "text-on-surface"}`}
          >
            {reduceMotion ? fr.settings.on : fr.settings.off}
          </Text>
        </View>
      </View>

      <LinkCard
        href="/settings/privacy"
        label={`${fr.settings.privacyCard}. ${fr.settings.privacyDetail}`}
      >
        <CardText
          icon="shield-check-outline"
          title={fr.settings.privacyCard}
          detail={fr.settings.privacyDetail}
        />
      </LinkCard>

      {install}
      {version ? (
        <Text className="font-body text-label-md text-on-surface-variant text-center">
          {fr.settings.version(version)}
        </Text>
      ) : null}
    </Screen>
  );
}
