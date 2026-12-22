import { NetworkStateType, useNetworkState } from "expo-network";
import { useRef } from "react";
import { Text, View } from "react-native";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import { generateGate } from "@/domain/generateGate";
import { heroAddress, substituteHero } from "@/domain/heroToken";
import { spotLabel } from "@/domain/hunt";
import { buildStoryContext } from "@/domain/storyContext";
import { type BlockRef, isBlockEmpty } from "@/domain/storyEdits";
import { HERO_TOKEN } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { describeIssue } from "@/i18n/issues";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Button } from "@/ui/Button";
import { focusAfterRender } from "@/ui/focus";
import { IssueList } from "@/ui/IssueList";
import { LinkButton } from "@/ui/LinkButton";
import { Pictogram } from "@/ui/Pictogram";
import { Screen } from "@/ui/Screen";
import { usePalette } from "@/ui/theme";
import { StoryBlockCard } from "./StoryBlockCard";
import { type Busy, blockAt, emptyBlocks, useStoryGeneration } from "./useStoryGeneration";

const sameRef = (busy: Busy, ref: BlockRef) =>
  busy !== null &&
  busy !== "story" &&
  busy.kind === ref.kind &&
  (busy.kind !== "step" || (ref.kind === "step" && busy.index === ref.index));

export function StoryScreen() {
  const hunt = useHuntDraft((s) => s.hunt);
  const moveStep = useHuntDraft((s) => s.moveStep);
  const validateAll = useHuntDraft((s) => s.validateAll);
  const startStory = useHuntDraft((s) => s.startStory);
  const network = useNetworkState();
  const palette = usePalette();
  const firstCardRef = useRef<Text>(null);
  const outcomeRef = useRef<View>(null);
  const { provider, busy, error, generateStory, regenerate, refine, stop } = useStoryGeneration();
  if (!hunt) return null;

  // Web reports UNKNOWN while connected; only NONE means offline.
  const offline = network.type === NetworkStateType.NONE;
  const built = buildStoryContext(hunt, SETUP_CATALOG);
  const canUseAi = Boolean(provider) && !offline && built.ok && busy === null;
  const gate = generateGate({
    hasKey: provider === undefined ? undefined : provider !== null,
    offline,
    contextOk: built.ok,
    busy: busy !== null,
  });
  const keyHref = {
    pathname: "/settings/ai-provider",
    params: { huntId: hunt.id },
  } as const;
  const { story } = hunt;
  const firstName = hunt.child.firstName;
  const fallback = heroAddress(hunt, SETUP_CATALOG) ?? fr.story.heroFallback;
  const display = (text: string) => substituteHero(text, firstName, fallback);
  const editable = (text: string) => substituteHero(text, firstName, HERO_TOKEN);
  const missing = story ? emptyBlocks(hunt).length : 0;
  const total = 3 + hunt.route.length;
  const lastMovable = hunt.route.length - 2;
  const blocks = story ? [story.title, story.pitch, story.conclusion, ...story.steps] : [];
  const hasToReview = blocks.some(
    (b) => !isBlockEmpty(b) && (b.status === "generated" || b.status === "edited"),
  );
  const remaining = blocks.filter((b) => b.status !== "validated").length;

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
    <Screen
      title={fr.story.title}
      action={
        story ? (
          hunt.status === "ready" ? (
            <LinkButton
              href={{ pathname: "/hunt/[huntId]/print", params: { huntId: hunt.id } }}
              label={fr.hunt.print}
            />
          ) : (
            <Button
              label={fr.story.validateAll}
              disabled={!hasToReview}
              onPress={() => {
                validateAll();
                focusAfterRender(outcomeRef);
              }}
            />
          )
        ) : undefined
      }
    >
      <Text className="font-body text-body-md text-on-surface">{fr.story.intro}</Text>

      {provider === null ? (
        <View className="rounded-card border-outline bg-surface-container gap-2 border-2 p-4">
          <Text className="font-body text-body-md text-on-surface">{fr.story.noProvider}</Text>
          <LinkButton href={keyHref} label={fr.story.configureProvider} variant="secondary" />
        </View>
      ) : null}
      {offline ? (
        <View
          accessibilityLiveRegion="polite"
          className="rounded-card bg-warning-container border-outline flex-row items-start gap-2 border-2 p-4"
        >
          <Pictogram name="wifi-off" size={24} color={palette.onWarningContainer} />
          <View className="flex-1 gap-1">
            <Text className="font-title text-title-md text-on-warning-container">
              {fr.story.offlineTitle}
            </Text>
            <Text className="font-body text-label-md text-on-warning-container">
              {fr.story.offline}
            </Text>
          </View>
        </View>
      ) : null}
      {built.ok ? null : (
        <View className="rounded-card border-outline bg-surface-container gap-2 border-2 p-4">
          <Text className="font-body text-body-md text-on-surface">
            {fr.story.contextIncomplete}
          </Text>
          <IssueList messages={built.issues.map(describeIssue)} />
          <View className="flex-row flex-wrap gap-2">
            <LinkButton
              href={{ pathname: "/hunt/[huntId]/setup", params: { huntId: hunt.id } }}
              label={fr.story.goSetup}
              variant="secondary"
            />
            <LinkButton
              href={{ pathname: "/hunt/[huntId]/map", params: { huntId: hunt.id } }}
              label={fr.story.goMap}
              variant="secondary"
            />
          </View>
        </View>
      )}

      {busy === "story" ? (
        <View className="gap-2">
          <Text
            accessibilityLiveRegion="polite"
            className="font-title text-title-md text-on-surface"
          >
            {fr.story.writing(total - missing, total)}
          </Text>
          <Button label={fr.story.stop} variant="secondary" onPress={stop} />
        </View>
      ) : !story || missing > 0 ? (
        gate === "needKey" ? (
          <LinkButton href={keyHref} label={story ? fr.story.generateMissing : fr.story.generate} />
        ) : (
          <Button
            label={story ? fr.story.generateMissing : fr.story.generate}
            onPress={generateStory}
            disabled={gate === "disabled"}
          />
        )
      ) : null}
      {!story && built.ok && busy === null ? (
        <Button
          label={fr.story.writeMyself}
          variant="secondary"
          onPress={() => {
            startStory(null);
            focusAfterRender(firstCardRef);
          }}
        />
      ) : null}

      <IssueList
        messages={
          error?.kind === "llm"
            ? [fr.ai.errors[error.code]]
            : (error?.issues.map(describeIssue) ?? [])
        }
      />

      {story ? (
        <View className="gap-4">
          {card({ kind: "title" }, fr.story.blocks.title, { titleRef: firstCardRef })}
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

          <Text className="font-body text-label-md text-on-surface-variant">
            {fr.story.validateAllHelp}
          </Text>
          {hunt.status === "ready" ? (
            <View ref={outcomeRef} tabIndex={-1} className="gap-2">
              <View accessibilityLiveRegion="polite" className="flex-row items-start gap-2">
                <Pictogram name="check-circle" size={20} color={palette.success} />
                <Text className="font-body text-body-md text-success flex-1">{fr.story.ready}</Text>
              </View>
              <LinkButton
                href={{ pathname: "/hunt/[huntId]/play", params: { huntId: hunt.id } }}
                label={fr.story.play}
              />
            </View>
          ) : remaining > 0 ? (
            <View ref={outcomeRef} tabIndex={-1} accessible>
              <Text className="font-title text-title-md text-on-surface">
                {fr.story.remaining(remaining)}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}
