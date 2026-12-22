import type { RefObject } from "react";
import { AccessibilityInfo, type View } from "react-native";

/** Moves the screen reader focus once React has committed, for when the pressed control is gone. */
export function focusAfterRender(ref: RefObject<unknown>) {
  requestAnimationFrame(() => {
    // Callers only pass refs of host views (View, Text, TextInput).
    const node = ref.current as View | null;
    if (node) AccessibilityInfo.sendAccessibilityEvent(node, "focus");
  });
}
