import { Text, View } from "react-native";
import { fr } from "@/i18n/fr";
import { Pictogram } from "@/ui/Pictogram";
import { Screen } from "@/ui/Screen";
import { usePalette } from "@/ui/theme";

export function PrivacyScreen() {
  const palette = usePalette();
  return (
    <Screen title={fr.privacy.title} back={{ href: "/settings", label: fr.settings.backSettings }}>
      <View className="rounded-card bg-primary-container flex-row items-start gap-3 p-4">
        <Pictogram name="shield-check-outline" size={24} color={palette.onPrimaryContainer} />
        <Text className="font-body text-body-md text-on-primary-container flex-1">
          {fr.privacy.intro}
        </Text>
      </View>
      {fr.privacy.sections.map((section) => (
        <View
          key={section.title}
          className="rounded-card border-outline bg-surface-container gap-2 border-2 border-b-4 p-4"
        >
          <View className="flex-row items-center gap-3">
            <Pictogram name={section.icon} size={24} />
            <Text
              accessibilityRole="header"
              aria-level={2}
              className="font-title text-title-md text-on-surface flex-1"
            >
              {section.title}
            </Text>
          </View>
          <Text className="font-body text-body-md text-on-surface-variant">{section.body}</Text>
        </View>
      ))}
      <Text className="font-body text-label-md text-on-surface-variant">{fr.privacy.updated}</Text>
    </Screen>
  );
}
