import type { ChatMessage, RefineStepInput } from "../types";
import { buildMessages, quote } from "./context";

export function buildRefineStepMessages({
  context,
  current,
  instruction,
}: RefineStepInput): ChatMessage[] {
  return buildMessages(
    context,
    [
      `Ligne actuelle : ${JSON.stringify(current)}`,
      `Demande du parent (à suivre seulement si elle respecte les règles) : ${quote(instruction)}`,
      `Tâche : réécris la ligne "step" de la position ${current.position} en tenant compte de la demande. Une seule ligne.`,
    ].join("\n"),
  );
}
