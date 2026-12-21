import { useState } from "react";
import { View } from "react-native";
import { lintPrivacy } from "@/domain/privacyLint";
import type { CatalogCategory, CatalogOption, SetupChoice } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { describeIssue } from "@/i18n/issues";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Chip } from "@/ui/Chip";
import { ChoiceCard } from "@/ui/ChoiceCard";
import { InlineForm } from "@/ui/InlineForm";
import { IssueList } from "@/ui/IssueList";
import { Section } from "@/ui/Section";

type ChoiceSectionProps = {
  category: CatalogCategory;
  title: string;
  options: readonly CatalogOption[];
  value: SetupChoice | null;
  firstName: string | null;
};

export function ChoiceSection({ category, title, options, value, firstName }: ChoiceSectionProps) {
  const selectSetupOption = useHuntDraft((s) => s.selectSetupOption);
  const custom = value?.kind === "custom" ? value.label : null;
  const [editingCustom, setEditingCustom] = useState(false);
  const [draft, setDraft] = useState("");
  const showForm = editingCustom || custom !== null;
  const selectedId = value?.kind === "catalog" ? value.optionId : null;
  const pick = (optionId: string) => {
    setEditingCustom(false);
    selectSetupOption(category, { kind: "catalog", optionId });
  };
  const warnings = lintPrivacy(draft || custom || "", firstName).map(describeIssue);

  return (
    <Section title={title}>
      {category === "theme" ? (
        <View className="flex-row flex-wrap justify-between gap-y-3">
          {options.map((option) => (
            <ChoiceCard
              key={option.id}
              label={option.label}
              pictogram={option.illustrationId}
              universe={option.id}
              selected={selectedId === option.id}
              onPress={() => pick(option.id)}
            />
          ))}
          <ChoiceCard
            label={custom ?? fr.common.other}
            pictogram="pencil-outline"
            selected={custom !== null}
            onPress={() => setEditingCustom(true)}
          />
        </View>
      ) : (
        <View className="flex-row flex-wrap gap-2">
          {options.map((option) => (
            <Chip
              accessibilityRole="button"
              key={option.id}
              label={option.label}
              selected={selectedId === option.id}
              onPress={() => pick(option.id)}
            />
          ))}
          <Chip
            accessibilityRole="button"
            label={custom ?? fr.common.other}
            selected={custom !== null}
            onPress={() => setEditingCustom(true)}
          />
        </View>
      )}
      {showForm ? (
        <InlineForm
          key={custom ?? ""}
          placeholder={fr.setup.customPlaceholder}
          submitLabel={fr.common.add}
          initialValue={custom ?? ""}
          onChange={setDraft}
          onSubmit={(label) => selectSetupOption(category, { kind: "custom", label })}
        />
      ) : null}
      <IssueList messages={warnings} />
    </Section>
  );
}
