import { type RefObject, useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";
import type { BlockRef, BlockUpdate } from "@/domain/storyEdits";
import { isBlockEmpty } from "@/domain/storyEdits";
import type { Step, TextBlock } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { useHuntDraft } from "@/state/huntDraftStore";
import { Button } from "@/ui/Button";
import { focusAfterRender } from "@/ui/focus";
import { IconButton } from "@/ui/IconButton";
import { InlineForm } from "@/ui/InlineForm";
import { Pictogram } from "@/ui/Pictogram";
import { usePalette } from "@/ui/theme";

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
  /** Lets the screen send the focus to this card's title. */
  titleRef?: RefObject<Text | null> | undefined;
};

const NEUTRAL = {
  ink: "onPrimaryContainer",
  badge: "bg-primary-container",
  text: "text-on-primary-container",
  border: "border-outline",
} as const;
const WARNING = {
  ink: "onWarning",
  badge: "bg-warning",
  text: "text-on-warning",
  border: "border-warning",
} as const;

/** Each status shows an icon and its label, never a color alone. */
const STATUS_LOOK: Record<
  TextBlock["status"],
  {
    icon: string;
    ink: "onPrimaryContainer" | "onSuccess" | "onWarning";
    badge: string;
    text: string;
    border: string;
  }
> = {
  pending: { icon: "circle-outline", ...NEUTRAL },
  streaming: { icon: "creation", ...NEUTRAL, border: "border-primary" },
  generated: { icon: "eye-outline", ...NEUTRAL },
  edited: { icon: "pencil-outline", ...NEUTRAL },
  validated: {
    icon: "check-circle",
    ink: "onSuccess",
    badge: "bg-success",
    text: "text-on-success",
    border: "border-success",
  },
  stale: { icon: "alert", ...WARNING },
  failed: { icon: "alert-circle-outline", ...WARNING },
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
  titleRef: givenTitleRef,
}: StoryBlockCardProps) {
  const palette = usePalette();
  const validateBlock = useHuntDraft((s) => s.validateBlock);
  const editBlock = useHuntDraft((s) => s.editBlock);
  const restorePrevious = useHuntDraft((s) => s.restorePrevious);
  const [mode, setMode] = useState<"view" | "edit" | "refine">("view");
  const [draft, setDraft] = useState<string[]>([]);
  const ownTitleRef = useRef<Text>(null);
  const titleRef = givenTitleRef ?? ownTitleRef;
  const firstFieldRef = useRef<TextInput>(null);
  const empty = isBlockEmpty(block);
  const labels = fieldLabels(block);
  const values = fieldsOf(block);
  const look = STATUS_LOOK[block.status];
  const canValidate = !empty && ["generated", "edited", "stale"].includes(block.status);

  const startEdit = () => {
    setDraft(values.map(editable));
    setMode("edit");
    focusAfterRender(firstFieldRef);
  };
  const close = () => {
    setMode("view");
    focusAfterRender(titleRef);
  };
  const save = () => {
    editBlock(toUpdate(blockRef, block, draft));
    close();
  };

  return (
    <View
      className={`rounded-card bg-surface-container gap-3 border-2 border-b-4 p-4 ${look.border}`}
    >
      <Text
        ref={titleRef}
        tabIndex={-1}
        accessibilityRole="header"
        aria-level={2}
        className="font-title text-title-lg text-on-surface"
      >
        {title}
      </Text>
      <View className="flex-row items-center gap-2">
        <View className={`flex-row items-center gap-1 rounded-full px-3 py-1 ${look.badge}`}>
          <Pictogram name={look.icon} size={16} color={palette[look.ink]} />
          <Text className={`font-label text-label-md ${look.text}`}>
            {fr.story.status[block.status]}
          </Text>
        </View>
        {onMoveUp || onMoveDown ? (
          <View className="ml-auto flex-row gap-2">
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
          </View>
        ) : null}
      </View>

      {block.staleReason ? (
        <View className="rounded-field bg-warning-container flex-row items-center gap-2 p-3">
          <Pictogram name="information-outline" size={20} color={palette.onWarningContainer} />
          <Text className="font-label text-label-md text-on-warning-container flex-1">
            {fr.story.staleReasons[block.staleReason]}
          </Text>
        </View>
      ) : null}

      {mode === "edit" ? (
        <View className="gap-2">
          {draft.map((value, i) => (
            <View key={labels[i] ?? i} className="gap-1">
              {labels[i] ? (
                <Text className="font-label text-label-md text-on-surface-variant">
                  {labels[i]}
                </Text>
              ) : null}
              <TextInput
                ref={i === 0 ? firstFieldRef : undefined}
                accessibilityLabel={labels[i] || title}
                multiline
                value={value}
                onChangeText={(text) => setDraft((d) => d.map((v, j) => (j === i ? text : v)))}
                className="rounded-field border-outline bg-surface text-on-surface font-body text-body-md min-h-12 border-2 px-3 py-2"
              />
            </View>
          ))}
          <View className="flex-row flex-wrap gap-2">
            <Button label={fr.story.save} onPress={save} disabled={draft[0]?.trim() === ""} />
            <Button label={fr.common.cancel} variant="secondary" onPress={close} />
          </View>
        </View>
      ) : empty ? (
        <Text className="font-body text-body-md text-on-surface-variant italic">
          {working ? fr.story.working : fr.story.empty}
        </Text>
      ) : (
        <View className="gap-2">
          {values.map((value, i) => (
            <Text
              key={labels[i] ?? i}
              className={
                i === 0
                  ? "font-body text-body-md text-on-surface"
                  : "font-body text-label-md text-on-surface-variant"
              }
            >
              {labels[i] && i > 0 ? `${labels[i]} : ` : ""}
              {display(value)}
            </Text>
          ))}
          {working ? (
            <Text className="font-body text-label-md text-on-surface-variant italic">
              {fr.story.working}
            </Text>
          ) : null}
        </View>
      )}

      {mode === "refine" ? (
        <InlineForm
          autoFocus
          placeholder={fr.story.refinePlaceholder}
          submitLabel={fr.story.refine}
          onSubmit={(instruction) => {
            onRefine(instruction);
            close();
          }}
        />
      ) : null}

      {mode === "view" && !working ? (
        <View className="flex-row flex-wrap gap-2">
          {canValidate ? (
            <Button
              label={fr.story.validate}
              icon="check"
              onPress={() => {
                validateBlock(blockRef);
                focusAfterRender(titleRef);
              }}
            />
          ) : null}
          <Button
            label={fr.story.edit}
            icon="pencil-outline"
            variant="secondary"
            onPress={startEdit}
          />
          {canUseAi ? (
            <Button
              label={fr.story.regenerate}
              icon="refresh"
              variant="secondary"
              onPress={onRegenerate}
            />
          ) : null}
          {canUseAi && !empty ? (
            <Button label={fr.story.refine} variant="secondary" onPress={() => setMode("refine")} />
          ) : null}
          {block.previousVersions.length > 0 ? (
            <Button
              label={fr.story.restore}
              variant="secondary"
              onPress={() => {
                restorePrevious(blockRef);
                focusAfterRender(titleRef);
              }}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
