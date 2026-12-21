import { Redirect } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import { THEMES } from "@/domain/catalog/setupOptions";
import { Pictogram } from "@/ui/Pictogram";
import { usePalette } from "@/ui/theme";
import { UniverseTheme } from "@/ui/UniverseTheme";

const modes = ["light", "dark"] as const;

function HeaderIcon({ name }: { name: string }) {
  return <Pictogram name={name} color={usePalette().onHeader} />;
}

function Sample({
  id,
  label,
  icon,
  mode,
}: {
  id: string;
  label: string;
  icon: string;
  mode: (typeof modes)[number];
}) {
  return (
    <UniverseTheme
      universe={id}
      mode={mode}
      className="rounded-card border-outline min-w-[260px] flex-1 overflow-hidden border-2"
    >
      <View className="bg-header-bg flex-row items-center gap-3 p-4">
        <HeaderIcon name={icon} />
        <Text className="font-title text-on-header text-title-md">{label}</Text>
      </View>
      <View className="bg-surface-tint gap-3 p-4">
        <Text className="font-body text-body-md text-on-surface">
          {mode === "light" ? "Mode clair" : "Mode sombre"} : texte sur la teinte de l'univers.
        </Text>
        <View className="flex-row flex-wrap gap-2">
          <View className="bg-primary min-h-12 justify-center rounded-full px-5">
            <Text className="font-label text-label-lg text-on-primary">Principal</Text>
          </View>
          <View className="bg-accent min-h-12 justify-center rounded-full px-5">
            <Text className="font-label text-label-lg text-on-accent">Trésor</Text>
          </View>
        </View>
      </View>
    </UniverseTheme>
  );
}

export default function DevThemesRoute() {
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <ScrollView className="bg-surface flex-1" contentContainerClassName="gap-6 p-4">
      <Text
        accessibilityRole="header"
        className="font-display text-display-lg-mobile text-on-surface"
      >
        Thèmes d'univers
      </Text>
      {THEMES.map((t) => (
        <View key={t.id} className="gap-2">
          <View className="flex-row flex-wrap gap-4">
            {modes.map((mode) => (
              <Sample
                key={mode}
                id={t.id}
                label={t.label}
                icon={t.illustrationId ?? ""}
                mode={mode}
              />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
