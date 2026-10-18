import { NetworkStateType, useNetworkState } from "expo-network";
import { Text, View } from "react-native";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import { substituteHero } from "@/domain/heroToken";
import { buildStoryContext } from "@/domain/storyContext";
import { type BlockRef, isBlockEmpty } from "@/domain/storyEdits";
import { HERO_TOKEN, type Hunt } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { describeIssue } from "@/i18n/issues";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Button } from "@/ui/Button";
import { IssueList } from "@/ui/IssueList";
import { LinkButton } from "@/ui/LinkButton";
import { Screen } from "@/ui/Screen";
import { StoryBlockCard } from "./StoryBlockCard";
import { type Busy, blockAt, emptyBlocks, useStoryGeneration } from "./useStoryGeneration";

function heroFallback(hunt: Hunt): string {
  const character = hunt.setup.character;
  if (character?.kind === "custom") return character.label;
  const option = SETUP_CATALOG.find((o) => o.id === character?.optionId);
  return option?.defaultAddress ?? fr.story.heroFallback;
}

function spotLabel(hunt: Hunt, spotId: string): string {
  const spot = hunt.houseMap.hidingSpots.find((s) => s.id === spotId);
  const zone = hunt.houseMap.zones.find((z) => z.id === spot?.zoneId);
  return [zone?.label, spot?.label].filter(Boolean).join(" · ");
}

const sameRef = (busy: Busy, ref: BlockRef) =>
  busy !== null &&
  busy !== "story" &&
  busy.kind === ref.kind &&
  (busy.kind !== "step" || (ref.kind === "step" && busy.index === ref.index));

export function StoryScreen() {
  const hunt = useHuntDraft((s) => s.hunt);
  const moveStep = useHuntDraft((s) => s.moveStep);
  const validateAll = useHuntDraft((s) => s.validateAll);
  const network = useNetworkState();
  const { provider, busy, error, generateStory, regenerate, refine, stop } = useStoryGeneration();
  if (!hunt) return null;

  // Web reports UNKNOWN while connected; only NONE means offline.
  const offline = network.type === NetworkStateType.NONE;
  const built = buildStoryContext(hunt, SETUP_CATALOG);
  const canUseAi = Boolean(provider) && !offline && built.ok && busy === null;
  const { story } = hunt;
  const firstName = hunt.child.firstName;
  const fallback = heroFallback(hunt);
  const display = (text: string) => substituteHero(text, firstName, fallback);
  const editable = (text: string) => substituteHero(text, firstName, HERO_TOKEN);
  const missing = story ? emptyBlocks(hunt).length : 0;
  const total = 3 + hunt.route.length;
  const lastMovable = hunt.route.length - 2;
  const hasToReview = story
    ? [story.title, story.pitch, story.conclusion, ...story.steps].some(
        (b) => !isBlockEmpty(b) && (b.status === "generated" || b.status === "edited"),
      )
    : false;

  const card = (
    ref: BlockRef,
    title: string,
    extra: Partial<Parameters<typeof StoryBlockCard>[0]> = {},
  ) => {
    const block = blockAt(hunt, ref);
    if (!block) return null;
    return (
      <StoryBlockCard
        key={"id" in block ? block.id : ref.kind}
        title={title}
        block={block}
        blockRef={ref}
        display={display}
        editable={editable}
        canUseAi={canUseAi}
        working={busy === "story" ? isBlockEmpty(block) : sameRef(busy, ref)}
        onRegenerate={() => regenerate(ref)}
        onRefine={(instruction) => refine(ref, instruction)}
        {...extra}
      />
    );
  };

  return (
    <Screen title={fr.story.title}>
      <Text className="text-base text-ink">{fr.story.intro}</Text>

      {provider === null ? (
        <View className="gap-2 rounded-card bg-white p-4">
          <Text className="text-base text-ink">{fr.story.noProvider}</Text>
          <LinkButton href="/settings/ai-provider" label={fr.story.configureProvider} />
        </View>
      ) : null}
      {offline ? (
        <Text accessibilityLiveRegion="polite" className="text-base text-coral">
          {fr.story.offline}
        </Text>
      ) : null}
      {built.ok ? null : (
        <View className="gap-2 rounded-card bg-white p-4">
          <Text className="text-base text-ink">{fr.story.contextIncomplete}</Text>
          <IssueList messages={built.issues.map(describeIssue)} />
          <View className="flex-row flex-wrap gap-2">
            <LinkButton
              href={{ pathname: "/hunt/[huntId]/setup", params: { huntId: hunt.id } }}
              label={fr.story.goSetup}
            />
            <LinkButton
              href={{ pathname: "/hunt/[huntId]/map", params: { huntId: hunt.id } }}
              label={fr.story.goMap}
            />
          </View>
        </View>
      )}

      {busy === "story" ? (
        <View className="gap-2">
          <Text accessibilityLiveRegion="polite" className="font-semibold text-base text-night">
            {fr.story.writing(total - missing, total)}
          </Text>
          <Button label={fr.story.stop} variant="secondary" onPress={stop} />
        </View>
      ) : !story || missing > 0 ? (
        <Button
          label={story ? fr.story.generateMissing : fr.story.generate}
          onPress={generateStory}
          disabled={!canUseAi}
        />
      ) : null}

      {error?.kind === "llm" ? (
        <Text accessibilityLiveRegion="polite" className="text-base text-coral">
          {fr.ai.errors[error.code]}
        </Text>
      ) : error ? (
        <IssueList messages={error.issues.map(describeIssue)} />
      ) : null}

      {story ? (
        <View className="gap-4">
          {card({ kind: "title" }, fr.story.blocks.title)}
          {card({ kind: "pitch" }, fr.story.blocks.pitch)}
          {story.steps.map((step, index) => {
            const isTreasure = step.targetSpotId === hunt.houseMap.treasureSpotId;
            const place = isTreasure ? fr.story.treasure : spotLabel(hunt, step.targetSpotId);
            return card({ kind: "step", index }, fr.story.stepTitle(index + 1, place), {
              onMoveUp: !isTreasure && index > 0 ? () => moveStep(index, index - 1) : undefined,
              onMoveDown:
                !isTreasure && index < lastMovable ? () => moveStep(index, index + 1) : undefined,
            });
          })}
          {card({ kind: "conclusion" }, fr.story.blocks.conclusion)}

          <Text className="text-ink text-sm">{fr.story.validateAllHelp}</Text>
          <Button label={fr.story.validateAll} onPress={validateAll} disabled={!hasToReview} />
          {hunt.status === "ready" ? (
            <View className="gap-2">
              <Text accessibilityLiveRegion="polite" className="text-base text-leaf">
                {fr.story.ready}
              </Text>
              <LinkButton
                href={{ pathname: "/hunt/[huntId]/play", params: { huntId: hunt.id } }}
                label={fr.story.play}
              />
            </View>
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}
