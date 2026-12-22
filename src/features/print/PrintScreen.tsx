import { useState } from "react";
import { Text, View } from "react-native";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import { fr } from "@/i18n/fr";
import { canSharePdf, printHtml, sharePdf } from "@/services/print/printer";
import {
  cardPageCount,
  type PrintParts,
  previewKit,
  renderPrintKit,
} from "@/services/print/renderPrintKit";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { IssueList } from "@/ui/IssueList";
import { LinkButton } from "@/ui/LinkButton";
import { Screen } from "@/ui/Screen";
import { Section } from "@/ui/Section";
import { UniverseMotif } from "@/ui/UniverseMotif";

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
      <Screen immersive title={fr.print.title}>
        <Text className="font-body text-body-md text-on-surface">{fr.print.notReady}</Text>
        <LinkButton
          href={{ pathname: "/hunt/[huntId]/story", params: { huntId: hunt.id } }}
          label={fr.print.goStory}
        />
      </Screen>
    );
  }

  const preview = previewKit(hunt, SETUP_CATALOG);
  const cards = preview.cards.length;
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
      immersive
      title={fr.print.title}
      action={
        <>
          <IssueList
            messages={[
              ...(nothing ? [fr.print.nothing] : []),
              ...(failed ? [fr.print.failed] : []),
            ]}
          />
          <LinkButton
            href={{ pathname: "/hunt/[huntId]/play", params: { huntId: hunt.id } }}
            label={fr.print.startGame}
            icon="play"
          />
          <Button
            label={fr.print.print}
            icon="printer"
            variant="secondary"
            onPress={() => run(printHtml)}
            disabled={nothing}
          />
          {canSharePdf ? (
            <Button
              label={fr.print.share}
              variant="secondary"
              onPress={() => run(sharePdf)}
              disabled={nothing}
            />
          ) : null}
        </>
      }
    >
      <View className="flex-row flex-wrap gap-2">
        {PART_KEYS.map((key) => (
          <Chip
            key={key}
            label={fr.print.parts[key]}
            selected={parts[key]}
            onPress={() => setParts((p) => ({ ...p, [key]: !p[key] }))}
          />
        ))}
      </View>

      {parts.cards || parts.diploma ? (
        <View className="gap-2">
          <Text
            accessibilityRole="header"
            aria-level={2}
            className="font-headline text-headline-md text-on-surface"
          >
            {parts.cards ? fr.print.previewTitle : fr.print.previewDiplomaTitle}
          </Text>
          {parts.cards ? (
            <Text className="font-body text-body-md text-on-surface-variant">
              {fr.print.summary(cards, cardPageCount(cards))}
            </Text>
          ) : null}
          <View className="rounded-card border-outline bg-surface-container gap-3 border-2 border-b-4 p-4">
            <View className="flex-row items-center gap-3">
              <Text className="font-title text-title-md text-on-surface min-w-0 flex-1">
                {preview.title}
              </Text>
              <UniverseMotif className="h-12 w-12" />
            </View>
            <View className="-m-1 flex-row flex-wrap">
              {parts.cards
                ? preview.cards.map((card) => (
                    <View key={card.position} className="w-1/2 p-1">
                      <View className="rounded-field border-outline bg-surface-tint flex-1 gap-1 border-2 border-dashed p-2">
                        <Text className="font-label text-label-md text-primary">
                          {fr.print.cardNumber(card.position)}
                        </Text>
                        <Text className="font-body text-label-md text-on-surface">
                          {card.riddle}
                        </Text>
                      </View>
                    </View>
                  ))
                : null}
              {parts.diploma ? (
                <View className="w-1/2 p-1">
                  <View className="rounded-field border-outline bg-accent flex-1 gap-1 border-2 p-2">
                    <Text className="font-label text-label-md text-on-accent">
                      {fr.print.previewDiploma}
                    </Text>
                    <Text className="font-label text-label-md text-on-accent">
                      {fr.print.diplomaBravo(preview.bravoName)}
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>
          </View>
        </View>
      ) : null}

      <Section title={fr.print.beforeTitle}>
        <Text className="font-body text-body-md text-on-surface-variant">
          {fr.print.beforeText}
        </Text>
      </Section>
      <Text className="font-body text-body-md text-on-surface-variant">{fr.print.tips}</Text>
    </Screen>
  );
}
