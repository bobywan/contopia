import { useKeepAwake } from "expo-keep-awake";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { SETUP_CATALOG } from "@/domain/catalog/setupOptions";
import { heroAddress, substituteHero } from "@/domain/heroToken";
import { spotLabel } from "@/domain/hunt";
import { fr } from "@/i18n/fr";
import { useHuntDraft } from "@/state/huntDraftStore";
import { usePlaySession } from "@/state/playSessionStore";
import { Button } from "@/ui/Button";
import { HoldButton } from "@/ui/HoldButton";
import { LinkButton } from "@/ui/LinkButton";
import { Screen } from "@/ui/Screen";

/** The builder header only says "Jouer": the play title (story, step, end) goes at the top of the content. */
function Heading({ title }: { title: string }) {
  return (
    <Text accessibilityRole="header" className="font-display text-headline-md text-on-surface">
      {title}
    </Text>
  );
}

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
  const huntId = hunt?.id;

  useEffect(() => {
    if (huntId) void load(huntId);
  }, [huntId, load]);

  if (!hunt) return null;
  const story = hunt.story;
  if (hunt.status !== "ready" || !story) {
    return (
      <Screen title={fr.hunt.play}>
        <Text className="text-ink text-base">{fr.play.notReady}</Text>
        <LinkButton
          href={{ pathname: "/hunt/[huntId]/story", params: { huntId: hunt.id } }}
          label={fr.play.goStory}
        />
      </Screen>
    );
  }

  const fallback = heroAddress(hunt, SETUP_CATALOG) ?? fr.story.heroFallback;
  const display = (text: string) => substituteHero(text, hunt.child.firstName, fallback);
  const total = story.steps.length;
  const quit = (
    <HoldButton
      label={fr.play.quit}
      hint={fr.play.quitHint}
      onComplete={() => router.replace("/")}
    />
  );
  const saveError = saveFailed ? (
    <Text accessibilityLiveRegion="polite" className="text-coral text-sm">
      {fr.play.saveFailed}
    </Text>
  ) : null;
  const begin = () => {
    start(hunt.id);
    setShowAnswer(false);
    setPlaying(true);
  };

  if (loadedHuntId !== hunt.id) {
    return (
      <Screen title={display(story.title.text)}>
        <Heading title={display(story.title.text)} />
        <Text className="text-ink text-base">{fr.play.loading}</Text>
      </Screen>
    );
  }

  if (!playing || !session) {
    const canResume = session !== null && session.finishedAt === null;
    return (
      <Screen title={display(story.title.text)}>
        <Heading title={display(story.title.text)} />
        <Text className="text-ink text-sm font-semibold">{fr.play.readAloud}</Text>
        <Text className="text-ink text-xl leading-8">{display(story.pitch.text)}</Text>
        {canResume ? (
          <>
            <Button
              label={fr.play.resume(session.currentStepIndex + 1)}
              onPress={() => setPlaying(true)}
            />
            <Button label={fr.play.restart} variant="secondary" onPress={begin} />
          </>
        ) : (
          <Button label={fr.play.start} onPress={begin} />
        )}
        {quit}
      </Screen>
    );
  }

  if (session.finishedAt) {
    return (
      <Screen title={fr.play.finished}>
        <Heading title={fr.play.finished} />
        <Text className="text-ink text-xl leading-8">{display(story.conclusion.text)}</Text>
        <Button label={fr.play.replay} onPress={begin} />
        {saveError}
        {quit}
      </Screen>
    );
  }

  const index = session.currentStepIndex;
  const step = story.steps[index];
  if (!step) return null;
  const level = session.revealedHintLevels[step.id] ?? 0;
  const isLast = index === total - 1;
  const move = (go: () => void) => {
    setShowAnswer(false);
    go();
  };

  return (
    <Screen title={fr.play.step(index + 1, total)}>
      <Heading title={fr.play.step(index + 1, total)} />
      <Text className="text-ink text-2xl leading-9">{display(step.riddle)}</Text>

      {step.hints.slice(0, level).map((hint) => (
        <Text key={hint.level} className="text-night text-base">
          {fr.play.hint(hint.level, display(hint.text))}
        </Text>
      ))}
      {level < 3 ? (
        <Button
          label={fr.play.giveHint(level + 1)}
          variant="secondary"
          onPress={() => revealHint(step.id)}
        />
      ) : null}

      {showAnswer ? (
        <View className="rounded-card gap-1 bg-white p-4">
          <Text className="text-night text-base font-semibold">
            {fr.play.answer} : {display(step.answer)}
          </Text>
          <Text className="text-ink text-sm">
            {fr.play.hidingSpot(spotLabel(hunt, step.targetSpotId))}
          </Text>
        </View>
      ) : (
        <Button
          label={fr.play.showAnswer}
          variant="secondary"
          onPress={() => setShowAnswer(true)}
        />
      )}

      <Button
        label={isLast ? fr.play.treasureFound : fr.play.found}
        onPress={() => move(isLast ? finish : () => next(total))}
      />
      {index > 0 ? (
        <Button
          label={fr.play.previous}
          variant="secondary"
          onPress={() => move(() => previous(total))}
        />
      ) : null}
      {saveError}
      {quit}
    </Screen>
  );
}
