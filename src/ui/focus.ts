import type { RefObject } from "react";

/** Moves focus once React has committed, for when the pressed control is gone. */
export function focusAfterRender(ref: RefObject<unknown>) {
  requestAnimationFrame(() => {
    const node = ref.current;
    if (!(node instanceof HTMLElement)) return;
    // Scroll only as far as needed to show the target.
    node.focus({ preventScroll: true });
    node.scrollIntoView({ block: "nearest" });
  });
}
