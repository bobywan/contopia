import { Text } from "react-native";

import { fr } from "@/i18n/fr";
import { Screen } from "./Screen";

export function PlaceholderScreen({ title }: { title: string }) {
  return (
    <Screen title={title}>
      <Text className="text-base text-ink">{fr.placeholder.comingSoon}</Text>
    </Screen>
  );
}
