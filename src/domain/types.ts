export type Id = string;
export type IsoDateTime = string;

export const HUNT_SCHEMA_VERSION = 1 as const;

export type AgeBand = "age4to6" | "age7to9" | "age10plus";
export type Tone = "adventure" | "humor" | "mystery";
export type Terrain = "indoor" | "garden" | "mixed";
export type SpotLocation = "indoor" | "outdoor";

export type RiddleKind =
  "description" | "rhyme" | "question" | "charade" | "wordplay" | "simpleCipher" | "deduction";

export type EmotionalIntensity = "gentle" | "moderate" | "thrilling";
export type ReadingMode = "readAloud" | "childReads";

export interface AgeProfile {
  ageBand: AgeBand;
  minSteps: number;
  maxSteps: number;
  readingMode: ReadingMode;
  allowedRiddleKinds: readonly RiddleKind[];
  emotionalIntensity: EmotionalIntensity;
  titleMaxWords: number;
  pitchMaxWords: number;
  riddleMaxWords: number;
  hintMaxWords: number;
  conclusionMaxWords: number;
}

// ---------- Phase 1: setup tree ----------

export interface CatalogChoice {
  kind: "catalog";
  optionId: Id;
}

/** Free text typed by the parent; goes through privacy lint before any model call. */
export interface CustomChoice {
  kind: "custom";
  label: string;
}

export type SetupChoice = CatalogChoice | CustomChoice;

export interface SetupChoices {
  theme: SetupChoice | null;
  /** Role the child plays in the story (e.g. ship's boy, apprentice wizard). */
  character: SetupChoice | null;
  /** Guide who "speaks" the riddles. */
  companion: SetupChoice | null;
  quest: SetupChoice | null;
  tone: Tone | null;
  ageBand: AgeBand | null;
}

export type Completed<T> = { [K in keyof T]: NonNullable<T[K]> };
export type CompletedSetupChoices = Completed<SetupChoices>;

export type CatalogCategory = "theme" | "character" | "companion" | "quest";

export interface CatalogOption {
  id: Id;
  category: CatalogCategory;
  /** French label shown in the UI and sent to the model. */
  label: string;
  illustrationId: string;
  /** Theme ids this option is compatible with; empty means all themes. */
  compatibleThemeIds: readonly Id[];
  /** How the story addresses the child when no first name is used, e.g. "moussaillon". */
  defaultAddress?: string;
}

// ---------- Phase 2: house map ----------

export interface Zone {
  id: Id;
  label: string;
  location: SpotLocation;
  presetId: Id | null;
}

export interface HidingSpot {
  id: Id;
  zoneId: Id;
  label: string;
  presetId: Id | null;
  pictogramId: string | null;
  /** Private reminder for the parent. Never sent to the model. */
  parentNote: string | null;
}

export interface HouseMap {
  terrain: Terrain | null;
  zones: Zone[];
  hidingSpots: HidingSpot[];
  treasureSpotId: Id | null;
}

/**
 * Ordered hiding spot ids. The last id is always `houseMap.treasureSpotId`.
 * Card for step i is handed to the child (i = 0) or hidden at route[i - 1];
 * the riddle of step i designates route[i].
 */
export type Route = Id[];

// ---------- Phase 3: story ----------

export type ContentStatus =
  "pending" | "streaming" | "generated" | "edited" | "validated" | "stale" | "failed";

export type ContentOrigin = "model" | "parent";

export type StaleReason = "reordered" | "setupChanged" | "routeChanged";

export interface ContentVersion<T> {
  value: T;
  origin: ContentOrigin;
  createdAt: IsoDateTime;
}

/** Keeps at most MAX_CONTENT_VERSIONS previous values for undo after regenerate/edit. */
export const MAX_CONTENT_VERSIONS = 3;

export interface ContentMeta<T> {
  status: ContentStatus;
  origin: ContentOrigin;
  staleReason: StaleReason | null;
  failureReason: string | null;
  previousVersions: ContentVersion<T>[];
  updatedAt: IsoDateTime;
}

export interface TextBlock extends ContentMeta<string> {
  text: string;
}

export type HintLevel = 1 | 2 | 3;

export interface Hint {
  level: HintLevel;
  text: string;
}

export interface StepContent {
  kind: RiddleKind;
  riddle: string;
  hints: [Hint, Hint, Hint];
  /** Explicit location for the parent only; never printed on child-facing cards. */
  answer: string;
}

export interface Step extends ContentMeta<StepContent>, StepContent {
  id: Id;
  targetSpotId: Id;
}

export interface GenerationMeta {
  providerId: string;
  modelId: string;
  promptVersion: string;
  generatedAt: IsoDateTime;
}

export interface Story {
  title: TextBlock;
  pitch: TextBlock;
  /** Same order and length as `Hunt.route`; steps[i].targetSpotId === route[i]. */
  steps: Step[];
  conclusion: TextBlock;
  generation: GenerationMeta | null;
}

// ---------- Aggregate ----------

export type HuntStatus = "draft" | "ready";

export interface ChildProfile {
  /** Optional. Never sent to the model; substituted locally for HERO_TOKEN. */
  firstName: string | null;
}

export interface Hunt {
  schemaVersion: typeof HUNT_SCHEMA_VERSION;
  id: Id;
  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
  status: HuntStatus;
  child: ChildProfile;
  setup: SetupChoices;
  houseMap: HouseMap;
  route: Route;
  story: Story | null;
}

export interface HuntSummary {
  id: Id;
  title: string;
  status: HuntStatus;
  ageBand: AgeBand | null;
  /** Catalog theme id (tints the home card); null for a custom or missing theme. */
  themeId: Id | null;
  stepCount: number;
  /** Finished builder steps, in order; null for a summary saved before this field existed. */
  completedSteps: number | null;
  updatedAt: IsoDateTime;
}

// ---------- Play mode ----------

export interface PlaySession {
  huntId: Id;
  startedAt: IsoDateTime;
  finishedAt: IsoDateTime | null;
  currentStepIndex: number;
  /** Highest hint level revealed per step id; 0 means none. */
  revealedHintLevels: Record<Id, 0 | HintLevel>;
  lastHintRevealedAt: IsoDateTime | null;
}

// ---------- What the model receives ----------

export interface StoryContextSpot {
  /** 1-based position in the route. */
  position: number;
  zoneLabel: string;
  hidingSpotLabel: string;
  location: SpotLocation;
  isTreasure: boolean;
}

/**
 * Exhaustive whitelist of data allowed to leave the device.
 * Built only by domain/storyContext.ts; never add identity, notes or free metadata.
 */
export interface StoryContext {
  theme: string;
  character: string;
  companion: string;
  quest: string;
  tone: Tone;
  ageBand: AgeBand;
  terrain: Terrain;
  route: readonly StoryContextSpot[];
}

/** Placeholder the model writes instead of the child's name; replaced on device. */
export const HERO_TOKEN = "[[HERO]]";

// ---------- Validation ----------

export type IssueCode =
  | "setup.missing"
  | "setup.unknownOption"
  | "route.empty"
  | "route.tooShort"
  | "route.tooLong"
  | "route.unknownSpot"
  | "route.duplicateSpot"
  | "route.noTreasure"
  | "route.treasureNotLast"
  | "privacy.email"
  | "privacy.phone"
  | "privacy.postalAddress"
  | "privacy.postalCode"
  | "privacy.firstName"
  | "content.empty"
  | "content.tooLong"
  | "content.kindNotAllowed"
  | "content.hintOrder"
  | "content.answerInRiddle"
  | "content.markup"
  | "content.unknownPlaceholder";

/** Validators return issues and never throw; the UI maps `code` to French copy. */
export interface Issue {
  code: IssueCode;
  path: (string | number)[];
  params: Record<string, string | number>;
}
