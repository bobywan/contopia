import { type RefObject, useRef, useState } from "react";
import { type GestureResponderEvent, Text, View } from "react-native";
import { spotLabel } from "@/domain/hunt";
import { writtenStepsLost } from "@/domain/storyEdits";
import type { Hunt, Id } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { Button } from "@/ui/Button";
import { focusAfterRender } from "@/ui/focus";

type Removal = {
  /** Spot or zone being removed: tells a list which row shows the confirmation. */
  targetId: Id;
  /** Name of the action, as on the pressed control. */
  action: string;
  /** The hunt as the removal would leave it. */
  after: Hunt;
  /** Applies the removal and moves the focus if the pressed control goes away. */
  remove: () => void;
};

type LossConfirm = {
  pending: Removal | null;
  lostLabels: string[];
  messageRef: RefObject<Text | null>;
  /** The last pressed control. */
  triggerRef: RefObject<unknown>;
  request: (event: GestureResponderEvent, removal: Removal) => void;
  cancel: () => void;
};

/** Removes at once, or asks first when written story steps would be lost. */
export function useLossConfirm(hunt: Hunt): LossConfirm {
  const messageRef = useRef<Text>(null);
  const triggerRef = useRef<unknown>(null);
  const [asked, setAsked] = useState<{ hunt: Hunt; removal: Removal } | null>(null);
  // Any other edit makes the question outdated, so it closes.
  const pending = asked?.hunt === hunt ? asked.removal : null;
  const lost = pending ? writtenStepsLost(hunt, pending.after) : [];

  return {
    pending,
    lostLabels: lost.map((step) => spotLabel(hunt, step.targetSpotId)),
    messageRef,
    triggerRef,
    request(event, removal) {
      triggerRef.current = event.currentTarget;
      if (writtenStepsLost(hunt, removal.after).length === 0) {
        removal.remove();
        return;
      }
      setAsked({ hunt, removal });
      focusAfterRender(messageRef);
    },
    cancel() {
      setAsked(null);
      focusAfterRender(triggerRef);
    },
  };
}

export function LossConfirmPanel({ confirm }: { confirm: LossConfirm }) {
  const { pending, lostLabels, messageRef, cancel } = confirm;
  if (!pending) return null;
  return (
    <View className="rounded-card border-outline bg-warning-container gap-3 border-2 p-4">
      <Text
        ref={messageRef}
        tabIndex={-1}
        className="font-body text-body-md text-on-warning-container"
      >
        <Text className="font-label text-label-lg">{fr.map.confirmAction(pending.action)}</Text>{" "}
        {fr.map.stepsLost(lostLabels)}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        <Button label={fr.common.cancel} variant="secondary" onPress={cancel} />
        <Button label={fr.map.confirmLoss} variant="destructive" onPress={pending.remove} />
      </View>
    </View>
  );
}
