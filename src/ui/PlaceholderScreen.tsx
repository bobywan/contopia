import { Text } from "react-native";

import { fr } from "@/i18n/fr";
import { Screen } from "./Screen";

export function PlaceholderScreen({ title }: { title: string }) {
  return (
    <Screen title={title}>
      <Text className="font-body text-body-md text-on-surface">{fr.placeholder.comingSoon}</Text>
    </Screen>
  );
}
