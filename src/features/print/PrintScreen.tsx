import { useState } from "react";
import { Text, View } from "react-native";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import { fr } from "@/i18n/fr";
import { canSharePdf, printHtml, sharePdf } from "@/services/print/printer";
import { cardPageCount, type PrintParts, renderPrintKit } from "@/services/print/renderPrintKit";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { LinkButton } from "@/ui/LinkButton";
import { Screen } from "@/ui/Screen";

const PART_KEYS: readonly (keyof PrintParts)[] = ["cards", "roadmap", "diploma", "alignment"];

export function PrintScreen() {
  const hunt = useHuntDraft((s) => s.hunt);
  const [parts, setParts] = useState<PrintParts>({
    cards: true,
    roadmap: true,
    diploma: true,
    alignment: false,
  });
  const [failed, setFailed] = useState(false);
  if (!hunt) return null;

  if (hunt.status !== "ready" || !hunt.story) {
    return (
      <Screen title={fr.print.title}>
        <Text className="text-ink text-base">{fr.print.notReady}</Text>
        <LinkButton
          href={{ pathname: "/hunt/[huntId]/story", params: { huntId: hunt.id } }}
          label={fr.print.goStory}
        />
      </Screen>
    );
  }

  const cards = hunt.story.steps.length;
  const nothing = PART_KEYS.every((key) => !parts[key]);
  const run = (action: (html: string) => Promise<void>) => {
    setFailed(false);
    action(renderPrintKit(hunt, SETUP_CATALOG, parts)).catch((error: unknown) => {
      console.error("print failed", error);
      setFailed(true);
    });
  };

  return (
    <Screen
      title={fr.print.title}
      action={
        <LinkButton
          href={{ pathname: "/hunt/[huntId]/play", params: { huntId: hunt.id } }}
          label={fr.print.startGame}
        />
      }
    >
      <View className="flex-row flex-wrap gap-2">
        {PART_KEYS.map((key) => (
          <Chip
            key={key}
            accessibilityRole="checkbox"
            label={fr.print.parts[key]}
            selected={parts[key]}
            onPress={() => setParts((p) => ({ ...p, [key]: !p[key] }))}
          />
        ))}
      </View>
      {parts.cards ? (
        <Text className="text-ink text-base">{fr.print.summary(cards, cardPageCount(cards))}</Text>
      ) : null}
      {nothing ? <Text className="text-coral text-base">{fr.print.nothing}</Text> : null}

      <Button label={fr.print.print} onPress={() => run(printHtml)} disabled={nothing} />
      {canSharePdf ? (
        <Button
          label={fr.print.share}
          variant="secondary"
          onPress={() => run(sharePdf)}
          disabled={nothing}
        />
      ) : null}
      {failed ? (
        <Text accessibilityLiveRegion="polite" className="text-coral text-base">
          {fr.print.failed}
        </Text>
      ) : null}
      <Text className="text-ink text-sm">{fr.print.tips}</Text>
    </Screen>
  );
}
