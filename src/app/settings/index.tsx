import { fr } from "@/i18n/fr";
import { LinkButton } from "@/ui/LinkButton";
import { Screen } from "@/ui/Screen";

export default function SettingsRoute() {
  return (
    <Screen title={fr.settings.title}>
      <LinkButton href="/settings/ai-provider" label={fr.settings.aiProvider} />
      <LinkButton href="/settings/privacy" label={fr.settings.privacy} />
    </Screen>
  );
}
