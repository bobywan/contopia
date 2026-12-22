import { z } from "zod";
import type {
  ContentVersion,
  HidingSpot,
  Hint,
  Hunt,
  HuntSummary,
  PlaySession,
  SetupChoice,
  Step,
  Story,
  TextBlock,
  Zone,
} from "./types";
import { HUNT_SCHEMA_VERSION } from "./types";

type Equals<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Assert<T extends true> = T;

const id = z.string().min(1);
const isoDateTime = z.iso.datetime();

export const ageBandSchema = z.enum(["age4to6", "age7to9", "age10plus"]);
export const toneSchema = z.enum(["adventure", "humor", "mystery"]);
export const terrainSchema = z.enum(["indoor", "garden", "mixed"]);
export const spotLocationSchema = z.enum(["indoor", "outdoor"]);
export const riddleKindSchema = z.enum([
  "description",
  "rhyme",
  "question",
  "charade",
  "wordplay",
  "simpleCipher",
  "deduction",
]);

export const setupChoiceSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("catalog"), optionId: id }),
  z.object({ kind: z.literal("custom"), label: z.string().min(1) }),
]);

const setupSchema = z.object({
  theme: setupChoiceSchema.nullable(),
  character: setupChoiceSchema.nullable(),
  companion: setupChoiceSchema.nullable(),
  quest: setupChoiceSchema.nullable(),
  tone: toneSchema.nullable(),
  ageBand: ageBandSchema.nullable(),
});

const zoneSchema = z.object({
  id,
  label: z.string().min(1),
  location: spotLocationSchema,
  presetId: id.nullable(),
});

const hidingSpotSchema = z.object({
  id,
  zoneId: id,
  label: z.string().min(1),
  presetId: id.nullable(),
  pictogramId: z.string().nullable(),
  parentNote: z.string().nullable(),
});

const houseMapSchema = z.object({
  terrain: terrainSchema.nullable(),
  zones: z.array(zoneSchema),
  hidingSpots: z.array(hidingSpotSchema),
  treasureSpotId: id.nullable(),
});

function contentVersionSchema<T extends z.ZodType>(value: T) {
  return z.object({
    value,
    origin: z.enum(["model", "parent"]),
    createdAt: isoDateTime,
  });
}

function contentMetaShape<T extends z.ZodType>(value: T) {
  return {
    status: z.enum(["pending", "streaming", "generated", "edited", "validated", "stale", "failed"]),
    origin: z.enum(["model", "parent"]),
    staleReason: z.enum(["reordered", "setupChanged", "routeChanged"]).nullable(),
    failureReason: z.string().nullable(),
    previousVersions: z.array(contentVersionSchema(value)),
    updatedAt: isoDateTime,
  };
}

const textBlockSchema = z.object({ ...contentMetaShape(z.string()), text: z.string() });

const hintSchema = z.object({
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  text: z.string(),
});

const stepContentShape = {
  kind: riddleKindSchema,
  riddle: z.string(),
  hints: z.tuple([hintSchema, hintSchema, hintSchema]),
  answer: z.string(),
};

const stepSchema = z.object({
  ...contentMetaShape(z.object(stepContentShape)),
  ...stepContentShape,
  id,
  targetSpotId: id,
});

const storySchema = z.object({
  title: textBlockSchema,
  pitch: textBlockSchema,
  steps: z.array(stepSchema),
  conclusion: textBlockSchema,
  generation: z
    .object({
      providerId: z.string(),
      modelId: z.string(),
      promptVersion: z.string(),
      generatedAt: isoDateTime,
    })
    .nullable(),
});

export const huntSchema = z.object({
  schemaVersion: z.literal(HUNT_SCHEMA_VERSION),
  id,
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
  status: z.enum(["draft", "ready"]),
  child: z.object({ firstName: z.string().nullable() }),
  setup: setupSchema,
  houseMap: houseMapSchema,
  route: z.array(id),
  story: storySchema.nullable(),
});

export const huntSummarySchema = z.object({
  id,
  title: z.string(),
  status: z.enum(["draft", "ready"]),
  ageBand: ageBandSchema.nullable(),
  // catch: summaries saved before this field existed stay readable.
  themeId: id.nullable().catch(null),
  stepCount: z.int().nonnegative(),
  completedSteps: z.int().nonnegative().nullable().catch(null),
  updatedAt: isoDateTime,
});

export const playSessionSchema = z.object({
  huntId: id,
  startedAt: isoDateTime,
  finishedAt: isoDateTime.nullable(),
  currentStepIndex: z.int().nonnegative(),
  revealedHintLevels: z.record(
    z.string(),
    z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  ),
  lastHintRevealedAt: isoDateTime.nullable(),
});

export type _SchemaChecks = [
  Assert<Equals<z.infer<typeof huntSchema>, Hunt>>,
  Assert<Equals<z.infer<typeof storySchema>, Story>>,
  Assert<Equals<z.infer<typeof stepSchema>, Step>>,
  Assert<Equals<z.infer<typeof textBlockSchema>, TextBlock>>,
  Assert<Equals<z.infer<typeof hintSchema>, Hint>>,
  Assert<
    Equals<z.infer<ReturnType<typeof contentVersionSchema<z.ZodString>>>, ContentVersion<string>>
  >,
  Assert<Equals<z.infer<typeof setupChoiceSchema>, SetupChoice>>,
  Assert<Equals<z.infer<typeof zoneSchema>, Zone>>,
  Assert<Equals<z.infer<typeof hidingSpotSchema>, HidingSpot>>,
  Assert<Equals<z.infer<typeof playSessionSchema>, PlaySession>>,
  Assert<Equals<z.infer<typeof huntSummarySchema>, HuntSummary>>,
];
