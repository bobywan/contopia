import { useKeepAwake } from "expo-keep-awake";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import { heroAddress, substituteHero } from "@/domain/heroToken";
import { spotLabel } from "@/domain/hunt";
import { isResumable } from "@/domain/playRules";
import { writtenHints } from "@/domain/storyEdits";
import { fr } from "@/i18n/fr";
import { useHuntDraft } from "@/state/huntDraftStore";
import { usePlaySession } from "@/state/playSessionStore";
import { Button } from "@/ui/Button";
import { focusAfterRender } from "@/ui/focus";
import { HoldButton } from "@/ui/HoldButton";
import { IssueList } from "@/ui/IssueList";
import { LinkButton } from "@/ui/LinkButton";
import { Pictogram } from "@/ui/Pictogram";
import { usePalette } from "@/ui/theme";
import { PlayFrame } from "./PlayFrame";
import { StepProgress } from "./StepProgress";
import { TreasureScreen } from "./TreasureScreen";

const card = "rounded-card border-outline bg-surface-container border-2";

export function PlayScreen() {
  useKeepAwake();
  const router = useRouter();
  const hunt = useHuntDraft((s) => s.hunt);
  const session = usePlaySession((s) => s.session);
  const loadedHuntId = usePlaySession((s) => s.loadedHuntId);
  const saveFailed = usePlaySession((s) => s.saveFailed);
  const load = usePlaySession((s) => s.load);
  const start = usePlaySession((s) => s.start);
  const revealHint = usePlaySession((s) => s.revealHint);
  const next = usePlaySession((s) => s.next);
  const previous = usePlaySession((s) => s.previous);
  const finish = usePlaySession((s) => s.finish);
  const [playing, setPlaying] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const palette = usePalette();
  const titleRef = useRef<Text>(null);
  const hintRef = useRef<View>(null);
  const huntId = hunt?.id;

  useEffect(() => {
    if (huntId) void load(huntId);
  }, [huntId, load]);

  if (!hunt) return null;
  const story = hunt.story;
  if (hunt.status !== "ready" || !story) {
    return (
      <PlayFrame hunt={hunt} title={fr.hunt.play}>
        <Text className="font-body text-body-lg text-on-surface">{fr.play.notReady}</Text>
        <LinkButton
          href={{ pathname: "/hunt/[huntId]/story", params: { huntId: hunt.id } }}
          label={fr.play.goStory}
        />
      </PlayFrame>
    );
  }

  const fallback = heroAddress(hunt, SETUP_CATALOG) ?? fr.story.heroFallback;
  const display = (text: string) => substituteHero(text, hunt.child.firstName, fallback);
  const total = story.steps.length;
  const quit = (
    <HoldButton
      label={fr.play.quit}
      icon="gesture-tap-hold"
      hint={fr.play.quitHint}
      onComplete={() => router.replace("/")}
    />
  );
  const saveError = <IssueList messages={saveFailed ? [fr.play.saveFailed] : []} />;
  const begin = () => {
    start(hunt.id);
    setShowAnswer(false);
    setPlaying(true);
    focusAfterRender(titleRef);
  };

  if (loadedHuntId !== hunt.id) {
    return (
      <PlayFrame hunt={hunt} title={display(story.title.text)} action={quit}>
        <Text accessibilityLiveRegion="polite" className="font-body text-body-lg text-on-surface">
          {fr.play.loading}
        </Text>
      </PlayFrame>
    );
  }

  if (!playing || !session) {
    const canResume = session !== null && isResumable(session, total);
    return (
      <PlayFrame
        hunt={hunt}
        title={display(story.title.text)}
        action={
          <>
            {saveError}
            {canResume ? (
              <>
                <Button
                  label={fr.play.resume(session.currentStepIndex + 1)}
                  onPress={() => {
                    setPlaying(true);
                    focusAfterRender(titleRef);
                  }}
                />
                <Button label={fr.play.restart} variant="secondary" onPress={begin} />
              </>
            ) : (
              <Button label={fr.play.start} onPress={begin} />
            )}
            {quit}
          </>
        }
      >
        <View className={`${card} gap-4 border-b-4 p-6`}>
          <Text className="font-title text-title-md text-on-surface-variant">
            {fr.play.readAtStart}
          </Text>
          <Text className="font-display text-headline-md text-on-surface">
            {display(story.pitch.text)}
          </Text>
        </View>
      </PlayFrame>
    );
  }

  if (session.finishedAt) {
    const last = story.steps[total - 1];
    return (
      <TreasureScreen
        titleRef={titleRef}
        total={total}
        conclusion={display(story.conclusion.text)}
        hidingSpot={last ? spotLabel(hunt, last.targetSpotId) : ""}
        saveFailed={saveFailed}
        onEnd={() => router.replace("/")}
        onReplay={begin}
      />
    );
  }

  const index = session.currentStepIndex;
  const step = story.steps[index];
  if (!step) return null;
  const level = session.revealedHintLevels[step.id] ?? 0;
  const hints = writtenHints(step);
  const isLast = index === total - 1;
  const move = (go: () => void) => {
    setShowAnswer(false);
    go();
    focusAfterRender(titleRef);
  };

  return (
    <PlayFrame
      hunt={hunt}
      title={fr.play.step(index + 1, total)}
      titleRef={titleRef}
      progress={<StepProgress position={index + 1} total={total} />}
      scrollKey={step.id}
      action={
        <>
          {saveError}
          <Button
            label={isLast ? fr.play.treasureFound : fr.play.next}
            icon={isLast ? undefined : "arrow-right"}
            iconAfter
            onPress={() => move(isLast ? finish : () => next(total))}
          />
          {quit}
        </>
      }
    >
      <View className={`${card} gap-4 border-b-4 p-6`}>
        <View className="border-primary bg-surface-tint flex-row items-center gap-1 self-start rounded-full border px-4 py-1">
          <Pictogram name="account-voice" size={18} />
          <Text className="font-label text-label-md text-primary">{fr.play.readAloud}</Text>
        </View>
        <Text className="font-display text-headline-md text-on-surface">
          {display(step.riddle)}
        </Text>
      </View>

      <View className="gap-2">
        {level < hints.length ? (
          <Button
            label={fr.play.revealHint(level + 1, hints.length)}
            icon="lightbulb-outline"
            variant="accent"
            onPress={() => {
              revealHint(step.id);
              // The last hint removes the button that had the focus.
              if (level === hints.length - 1) focusAfterRender(hintRef);
            }}
          />
        ) : null}
        <View accessibilityLiveRegion="polite" className="gap-2">
          {hints.slice(0, level).map((hint, i) => (
            <View
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed order, append-only list
              key={i}
              ref={i === hints.length - 1 ? hintRef : undefined}
              accessible
              tabIndex={-1}
              className="rounded-card border-outline bg-warning-container border-2 p-4"
            >
              <Text className="font-body text-body-md text-on-warning-container">
                {fr.play.hint(i + 1, display(hint))}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View className={`${card} p-4`}>
        <Pressable
          accessibilityRole="button"
          aria-expanded={showAnswer}
          onPress={() => setShowAnswer(!showAnswer)}
          className="min-h-12 flex-row items-center gap-2 active:opacity-80"
        >
          <Pictogram name="eye-outline" size={24} color={palette.onSurface} />
          <Text className="font-label text-label-lg text-on-surface flex-1">
            {fr.play.parentBlock}
          </Text>
          <Pictogram
            name={showAnswer ? "chevron-up" : "chevron-down"}
            size={24}
            color={palette.onSurface}
          />
        </Pressable>
        {showAnswer ? (
          <View className="border-surface-container-low mt-2 gap-1 border-t-2 pt-4">
            <Text className="font-title text-title-md text-on-surface">
              {fr.play.hidingSpot(spotLabel(hunt, step.targetSpotId))}
            </Text>
            {step.answer.trim() ? (
              <Text className="font-body text-body-md text-on-surface-variant">
                {fr.play.answer(display(step.answer))}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>

      {index > 0 ? (
        <Button
          label={fr.play.previous}
          variant="secondary"
          onPress={() => move(() => previous(total))}
        />
      ) : null}
    </PlayFrame>
  );
}
