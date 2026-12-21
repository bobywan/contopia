export type GenerateGate = "generate" | "needKey" | "disabled";

/** What the "write the story" button does. `hasKey` is undefined while the saved key loads. */
export function generateGate(input: {
  hasKey: boolean | undefined;
  offline: boolean;
  contextOk: boolean;
  busy: boolean;
}): GenerateGate {
  if (input.offline || !input.contextOk || input.busy || input.hasKey === undefined) {
    return "disabled";
  }
  return input.hasKey ? "generate" : "needKey";
}
