import type { StoryContext } from "@/domain/types";
import type { ChatMessage } from "../types";
import { buildMessages } from "./context";

export function buildGenerateStoryMessages(context: StoryContext): ChatMessage[] {
  const steps = context.route.length;
  return buildMessages(
    context,
    `Tâche : écris l'histoire complète, soit ${steps + 3} lignes : "title", "pitch", une ligne "step" pour chaque position de 1 à ${steps}, puis "conclusion".`,
  );
}
