import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import type { BlockRef, BlockUpdate } from "@/domain/storyEdits";
import { isBlockEmpty } from "@/domain/storyEdits";
import type { Step, TextBlock } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Button } from "@/ui/Button";
import { IconButton } from "@/ui/IconButton";
import { InlineForm } from "@/ui/InlineForm";

type StoryBlockCardProps = {
  title: string;
  block: TextBlock | Step;
  blockRef: BlockRef;
  /** Text as the parent reads it (hero token replaced). */
  display: (text: string) => string;
  /** Text as the parent edits it; the store turns the first name back into the token. */
  editable: (text: string) => string;
  canUseAi: boolean;
  working: boolean;
  onRegenerate: () => void;
  onRefine: (instruction: string) => void;
  onMoveUp?: (() => void) | undefined;
  onMoveDown?: (() => void) | undefined;
};

const STATUS_COLOR: Record<TextBlock["status"], string> = {
  pending: "text-ink",
  streaming: "text-ink",
  generated: "text-night",
  edited: "text-night",
  validated: "text-leaf",
  stale: "text-coral",
  failed: "text-coral",
};

function fieldsOf(block: TextBlock | Step): string[] {
  return "text" in block
    ? [block.text]
    : [block.riddle, ...block.hints.map((h) => h.text), block.answer];
}

function fieldLabels(block: TextBlock | Step): string[] {
  return "text" in block
    ? [""]
    : [fr.story.riddle, fr.story.hint(1), fr.story.hint(2), fr.story.hint(3), fr.story.answer];
}

function toUpdate(ref: BlockRef, block: TextBlock | Step, values: string[]): BlockUpdate {
  const [first = "", h1 = "", h2 = "", h3 = "", answer = ""] = values;
  if (ref.kind !== "step") return { kind: ref.kind, text: first };
  return {
    kind: "step",
    index: ref.index,
    content: {
      kind: "text" in block ? "description" : block.kind,
      riddle: first,
      hints: [
        { level: 1, text: h1 },
        { level: 2, text: h2 },
        { level: 3, text: h3 },
      ],
      answer,
    },
  };
}

export function StoryBlockCard({
  title,
  block,
  blockRef,
  display,
  editable,
  canUseAi,
  working,
  onRegenerate,
  onRefine,
  onMoveUp,
  onMoveDown,
}: StoryBlockCardProps) {
  const validateBlock = useHuntDraft((s) => s.validateBlock);
  const editBlock = useHuntDraft((s) => s.editBlock);
  const restorePrevious = useHuntDraft((s) => s.restorePrevious);
  const [mode, setMode] = useState<"view" | "edit" | "refine">("view");
  const [draft, setDraft] = useState<string[]>([]);
  const empty = isBlockEmpty(block);
  const labels = fieldLabels(block);
  const values = fieldsOf(block);
  const canValidate = !empty && ["generated", "edited", "stale"].includes(block.status);

  const startEdit = () => {
    setDraft(values.map(editable));
    setMode("edit");
  };
  const save = () => {
    editBlock(toUpdate(blockRef, block, draft));
    setMode("view");
  };

  return (
    <View className="rounded-card gap-3 bg-white p-4">
      <View className="flex-row items-center gap-2">
        <Text accessibilityRole="header" className="text-night flex-1 text-lg font-bold">
          {title}
        </Text>
        <Text className={`text-sm font-semibold ${STATUS_COLOR[block.status]}`}>
          {fr.story.status[block.status]}
        </Text>
        {onMoveUp || onMoveDown ? (
          <>
            <IconButton
              icon="chevron-up"
              label={fr.common.moveUp}
              disabled={!onMoveUp || working}
              onPress={() => onMoveUp?.()}
            />
            <IconButton
              icon="chevron-down"
              label={fr.common.moveDown}
              disabled={!onMoveDown || working}
              onPress={() => onMoveDown?.()}
            />
          </>
        ) : null}
      </View>

      {block.staleReason ? (
        <Text className="text-coral text-sm">{fr.story.staleReasons[block.staleReason]}</Text>
      ) : null}

      {mode === "edit" ? (
        <View className="gap-2">
          {draft.map((value, i) => (
            <View key={labels[i] ?? i} className="gap-1">
              {labels[i] ? <Text className="text-ink text-sm">{labels[i]}</Text> : null}
              <TextInput
                accessibilityLabel={labels[i] || title}
                multiline
                value={value}
                onChangeText={(text) => setDraft((d) => d.map((v, j) => (j === i ? text : v)))}
                className="rounded-card border-outline bg-parchment text-ink min-h-12 border-2 px-3 py-2 text-base"
              />
            </View>
          ))}
          <View className="flex-row flex-wrap gap-2">
            <Button label={fr.story.save} onPress={save} disabled={draft[0]?.trim() === ""} />
            <Button label={fr.story.cancel} variant="secondary" onPress={() => setMode("view")} />
          </View>
        </View>
      ) : empty ? (
        <Text className="text-ink text-base italic">
          {working ? fr.story.working : fr.story.empty}
        </Text>
      ) : (
        <View className="gap-2">
          {values.map((value, i) => (
            <Text
              key={labels[i] ?? i}
              className={i === 0 ? "text-ink text-base" : "text-ink text-sm"}
            >
              {labels[i] && i > 0 ? `${labels[i]} : ` : ""}
              {display(value)}
            </Text>
          ))}
          {working ? <Text className="text-ink text-sm italic">{fr.story.working}</Text> : null}
        </View>
      )}

      {mode === "refine" ? (
        <InlineForm
          placeholder={fr.story.refinePlaceholder}
          submitLabel={fr.story.refine}
          onSubmit={(instruction) => {
            onRefine(instruction);
            setMode("view");
          }}
        />
      ) : null}

      {mode === "view" && !working ? (
        <View className="flex-row flex-wrap gap-2">
          {canValidate ? (
            <Button label={fr.story.validate} onPress={() => validateBlock(blockRef)} />
          ) : null}
          <Button label={fr.story.edit} variant="secondary" onPress={startEdit} />
          {canUseAi ? (
            <Button label={fr.story.regenerate} variant="secondary" onPress={onRegenerate} />
          ) : null}
          {canUseAi && !empty ? (
            <Button label={fr.story.refine} variant="secondary" onPress={() => setMode("refine")} />
          ) : null}
          {block.previousVersions.length > 0 ? (
            <Button
              label={fr.story.restore}
              variant="secondary"
              onPress={() => restorePrevious(blockRef)}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
