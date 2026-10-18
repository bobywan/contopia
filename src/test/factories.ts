import { createHunt } from "@/domain/hunt";
import type { CatalogOption, Hunt, Id, Step, StepContent, Story, TextBlock } from "@/domain/types";

export const NOW = "2026-10-18T10:00:00.000Z";
export const LATER = "2026-10-18T11:00:00.000Z";

export const CATALOG: readonly CatalogOption[] = [
  {
    id: "pirates",
    category: "theme",
    label: "Pirates",
    illustrationId: "x",
    compatibleThemeIds: [],
  },
  { id: "space", category: "theme", label: "Espace", illustrationId: "x", compatibleThemeIds: [] },
  {
    id: "cabin-boy",
    category: "character",
    label: "Mousse",
    illustrationId: "x",
    compatibleThemeIds: ["pirates"],
    defaultAddress: "moussaillon",
  },
  {
    id: "explorer",
    category: "character",
    label: "Explorateur",
    illustrationId: "x",
    compatibleThemeIds: [],
  },
  {
    id: "parrot",
    category: "companion",
    label: "Perroquet",
    illustrationId: "x",
    compatibleThemeIds: ["pirates"],
  },
  {
    id: "chest",
    category: "quest",
    label: "Coffre perdu",
    illustrationId: "x",
    compatibleThemeIds: [],
  },
];

export function buildTextBlock(text: string, overrides: Partial<TextBlock> = {}): TextBlock {
  return {
    text,
    status: "generated",
    origin: "model",
    staleReason: null,
    failureReason: null,
    previousVersions: [],
    updatedAt: NOW,
    ...overrides,
  };
}

export function buildStepContent(overrides: Partial<StepContent> = {}): StepContent {
  return {
    kind: "description",
    riddle: "Là où dorment les livres, cherche bien.",
    hints: [
      { level: 1, text: "Il y a des pages." },
      { level: 2, text: "Dans le salon." },
      { level: 3, text: "Sur l'étagère." },
    ],
    answer: "Bibliothèque du salon",
    ...overrides,
  };
}

export function buildStep(targetSpotId: Id, overrides: Partial<Step> = {}): Step {
  return {
    status: "generated",
    origin: "model",
    staleReason: null,
    failureReason: null,
    previousVersions: [],
    updatedAt: NOW,
    ...buildStepContent(),
    id: `step-${targetSpotId}`,
    targetSpotId,
    ...overrides,
  };
}

/** A complete, valid hunt for 4-6 year olds with `stepCount` stops; the last one is the treasure. */
export function buildHunt(stepCount = 3, withStory = false): Hunt {
  const hunt = createHunt("hunt-1", NOW);
  const spotIds = Array.from({ length: stepCount }, (_, i) => `spot-${i + 1}`);
  const story: Story = {
    title: buildTextBlock("Le trésor du salon"),
    pitch: buildTextBlock("Un perroquet a perdu son coffre."),
    steps: spotIds.map((id) => buildStep(id)),
    conclusion: buildTextBlock("Bravo [[HERO]] !"),
    generation: null,
  };
  return {
    ...hunt,
    setup: {
      theme: { kind: "catalog", optionId: "pirates" },
      character: { kind: "catalog", optionId: "cabin-boy" },
      companion: { kind: "catalog", optionId: "parrot" },
      quest: { kind: "custom", label: "Retrouver la carte" },
      tone: "adventure",
      ageBand: "age4to6",
    },
    houseMap: {
      terrain: "indoor",
      zones: [{ id: "living", label: "Salon", location: "indoor", presetId: null }],
      hidingSpots: spotIds.map((id, i) => ({
        id,
        zoneId: "living",
        label: `Cachette ${i + 1}`,
        presetId: null,
        pictogramId: null,
        parentNote: "Derrière le coussin rouge",
      })),
      treasureSpotId: spotIds.at(-1) ?? null,
    },
    route: spotIds,
    story: withStory ? story : null,
  };
}
