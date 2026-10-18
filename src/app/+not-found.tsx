import { fr } from "@/i18n/fr";
import { LinkButton } from "@/ui/LinkButton";
import { Screen } from "@/ui/Screen";

export default function NotFoundRoute() {
  return (
    <Screen title={fr.notFound.title}>
      <LinkButton href="/" label={fr.notFound.backHome} />
    </Screen>
  );
}
