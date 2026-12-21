import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { CHARACTERS, COMPANIONS, QUESTS, THEMES } from "@/domain/catalog/setupOptions";
import { isOptionCompatible, validateSetup } from "@/domain/setupRules";
import type { AgeBand, CatalogOption, Tone } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { Screen } from "@/ui/Screen";
import { Section } from "@/ui/Section";
import { ChoiceSection } from "./ChoiceSection";

const AGE_BANDS: readonly AgeBand[] = ["age4to6", "age7to9", "age10plus"];
const TONES: readonly Tone[] = ["adventure", "humor", "mystery"];

export function SetupScreen() {
  const router = useRouter();
  const hunt = useHuntDraft((s) => s.hunt);
  const setAgeBand = useHuntDraft((s) => s.setAgeBand);
  const setTone = useHuntDraft((s) => s.setTone);
  const setChildFirstName = useHuntDraft((s) => s.setChildFirstName);
  const [firstNameInput, setFirstNameInput] = useState(hunt?.child.firstName ?? "");
  if (!hunt) return null;

  const { setup } = hunt;
  const firstName = hunt.child.firstName;
  const forTheme = (list: readonly CatalogOption[]) =>
    list.filter((option) => isOptionCompatible(option, setup.theme));
  const missing = validateSetup(setup).length;

  return (
    <Screen
      title={fr.setup.title}
      action={
        <Button
          label={fr.setup.next}
          onPress={() =>
            router.push({ pathname: "/hunt/[huntId]/map", params: { huntId: hunt.id } })
          }
        />
      }
    >
      <ChoiceSection
        category="theme"
        title={fr.setup.theme}
        options={THEMES}
        value={setup.theme}
        firstName={firstName}
      />

      {setup.theme ? (
        <>
          <ChoiceSection
            category="character"
            title={fr.setup.character}
            options={forTheme(CHARACTERS)}
            value={setup.character}
            firstName={firstName}
          />
          <ChoiceSection
            category="companion"
            title={fr.setup.companion}
            options={forTheme(COMPANIONS)}
            value={setup.companion}
            firstName={firstName}
          />
          <ChoiceSection
            category="quest"
            title={fr.setup.quest}
            options={forTheme(QUESTS)}
            value={setup.quest}
            firstName={firstName}
          />
        </>
      ) : (
        <Text className="text-on-surface text-body-md">{fr.setup.chooseThemeFirst}</Text>
      )}

      <Section title={fr.setup.ageBand}>
        <View className="flex-row flex-wrap gap-2">
          {AGE_BANDS.map((band) => (
            <Chip
              accessibilityRole="button"
              key={band}
              label={fr.ageBand[band]}
              selected={setup.ageBand === band}
              onPress={() => setAgeBand(band)}
            />
          ))}
        </View>
      </Section>

      <Section title={fr.setup.tone}>
        <View className="flex-row flex-wrap gap-2">
          {TONES.map((tone) => (
            <Chip
              accessibilityRole="button"
              key={tone}
              label={fr.setup.tones[tone]}
              selected={setup.tone === tone}
              onPress={() => setTone(tone)}
            />
          ))}
        </View>
      </Section>

      <Section title={fr.setup.firstName}>
        <TextInput
          accessibilityLabel={fr.setup.firstName}
          accessibilityHint={fr.setup.firstNameHelp}
          value={firstNameInput}
          onChangeText={(text) => {
            setFirstNameInput(text);
            setChildFirstName(text);
          }}
          autoComplete="off"
          className="rounded-field border-outline bg-surface-container font-body text-body-md text-on-surface min-h-12 border-2 px-4 py-2"
        />
        <Text className="text-on-surface-variant text-label-md">{fr.setup.firstNameHelp}</Text>
      </Section>

      <Text accessibilityLiveRegion="polite" className="text-on-surface text-body-md">
        {missing > 0 ? fr.setup.missing(missing) : fr.setup.complete}
      </Text>
    </Screen>
  );
}
