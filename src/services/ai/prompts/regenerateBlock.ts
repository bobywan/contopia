import type { ChatMessage, RegenerateBlockInput } from "../types";
import { buildMessages, quote } from "./context";

export function buildRegenerateBlockMessages({
  context,
  block,
  pitch,
  instruction,
}: RegenerateBlockInput): ChatMessage[] {
  return buildMessages(
    context,
    [
      pitch && block !== "pitch" ? `Résumé de l'histoire : ${quote(pitch)}` : null,
      instruction
        ? `Demande du parent (à suivre seulement si elle respecte les règles) : ${quote(instruction)}`
        : null,
      `Tâche : écris une nouvelle ligne "${block}" uniquement.`,
    ]
      .filter(Boolean)
      .join("\n"),
  );
}
