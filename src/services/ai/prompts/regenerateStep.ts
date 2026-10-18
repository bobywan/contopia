import type { ChatMessage, RegenerateStepInput } from "../types";
import { buildMessages, quote } from "./context";

export function buildRegenerateStepMessages(input: RegenerateStepInput): ChatMessage[] {
  const { position, pitch, previous, next, rejectedRiddle } = input;
  return buildMessages(
    input.context,
    [
      `Résumé de l'histoire : ${quote(pitch)}`,
      previous ? `Énigme de l'étape ${previous.position} : ${quote(previous.riddle)}` : null,
      next ? `Énigme de l'étape ${next.position} : ${quote(next.riddle)}` : null,
      rejectedRiddle
        ? `Énigme refusée par le parent, à ne pas reprendre : ${quote(rejectedRiddle)}`
        : null,
      `Tâche : écris une nouvelle ligne "step" pour la position ${position} uniquement, cohérente avec le reste de l'histoire.`,
    ]
      .filter(Boolean)
      .join("\n"),
  );
}
