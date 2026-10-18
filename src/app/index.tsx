import { Text } from "react-native";

import { fr } from "@/i18n/fr";
import { LinkButton } from "@/ui/LinkButton";
import { Screen } from "@/ui/Screen";

export default function HomeRoute() {
  return (
    <Screen title={fr.home.title}>
      <Text className="text-base text-ink">{fr.home.empty}</Text>
      <LinkButton href="/hunt/draft/setup" label={fr.home.newHunt} />
      <LinkButton href="/settings" label={fr.home.settings} />
      {__DEV__ ? <LinkButton href="/dev/streaming" label={fr.dev.streamingTitle} /> : null}
    </Screen>
  );
}
