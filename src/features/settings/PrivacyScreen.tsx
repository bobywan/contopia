import { Text, View } from "react-native";
import { fr } from "@/i18n/fr";
import { Screen } from "@/ui/Screen";

export function PrivacyScreen() {
  return (
    <Screen title={fr.privacy.title}>
      <Text className="text-ink text-sm">{fr.privacy.updated}</Text>
      {fr.privacy.sections.map((section) => (
        <View key={section.title} className="gap-2">
          <Text accessibilityRole="header" className="font-bold text-lg text-night">
            {section.title}
          </Text>
          <Text className="text-base text-ink leading-6">{section.body}</Text>
        </View>
      ))}
    </Screen>
  );
}
