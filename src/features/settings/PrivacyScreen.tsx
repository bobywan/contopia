import { Text, View } from "react-native";
import { fr } from "@/i18n/fr";
import { Screen } from "@/ui/Screen";

export function PrivacyScreen() {
  return (
    <Screen title={fr.privacy.title}>
      <Text className="text-ink text-sm">{fr.privacy.updated}</Text>
      {fr.privacy.sections.map((section) => (
        <View key={section.title} className="gap-2">
          <Text accessibilityRole="header" className="text-night text-lg font-bold">
            {section.title}
          </Text>
          <Text className="text-ink text-base leading-6">{section.body}</Text>
        </View>
      ))}
    </Screen>
  );
}
