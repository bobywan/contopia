import { z } from "zod";
import { AGE_PROFILES } from "@/domain/ageProfiles";
import { checkStepContent, checkTextBlock } from "@/domain/contentChecks";
import { riddleKindSchema } from "@/domain/schemas";
import type { StepContent, StoryContext } from "@/domain/types";
import type { JsonSchema, ModelLine, StepLine } from "../types";

// z.enum instead of z.literal: the generated JSON Schema stays in the subset every provider accepts.
const blockLine = <T extends "title" | "pitch" | "conclusion">(type: T) =>
  z.object({ type: z.enum([type]), text: z.string() });

export const titleLineSchema = blockLine("title");
export const pitchLineSchema = blockLine("pitch");
export const conclusionLineSchema = blockLine("conclusion");

export const stepLineSchema = z.object({
  type: z.enum(["step"]),
  position: z.number().int().min(1),
  kind: riddleKindSchema,
  riddle: z.string(),
  hints: z
    .array(z.string())
    .length(3)
    .transform((hints) => hints as [string, string, string]),
  answer: z.string(),
});

const modelLineSchema = z.discriminatedUnion("type", [
  titleLineSchema,
  pitchLineSchema,
  stepLineSchema,
  conclusionLineSchema,
]);

export function parseModelLine(value: unknown): ModelLine | null {
  const result = modelLineSchema.safeParse(value);
  return result.success ? result.data : null;
}

export function toJsonSchema(schema: z.ZodType): JsonSchema {
  const { $schema: _ignored, ...rest } = z.toJSONSchema(schema, { io: "input" });
  return rest;
}

export function toStepContent(line: StepLine): StepContent {
  return {
    kind: line.kind,
    riddle: line.riddle,
    hints: [
      { level: 1, text: line.hints[0] },
      { level: 2, text: line.hints[1] },
      { level: 3, text: line.hints[2] },
    ],
    answer: line.answer,
  };
}

/** Issue codes that make a line unusable for this context; empty when the line is accepted. */
export function checkModelLine(line: ModelLine, context: StoryContext): string[] {
  const profile = AGE_PROFILES[context.ageBand];
  if (line.type !== "step") {
    return checkTextBlock(line.type, line.text, profile).map((issue) => issue.code);
  }
  const spot = context.route.find((candidate) => candidate.position === line.position);
  if (!spot) return ["step.unknownPosition"];
  const codes = checkStepContent(toStepContent(line), profile, spot.hidingSpotLabel).map(
    (issue) => issue.code,
  );
  return [...new Set(codes)];
}
