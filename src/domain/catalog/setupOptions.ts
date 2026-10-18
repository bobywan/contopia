import type { CatalogOption } from "../types";

type Seed = Omit<CatalogOption, "category" | "compatibleThemeIds"> & { themes?: readonly string[] };

function options(category: CatalogOption["category"], seeds: readonly Seed[]): CatalogOption[] {
  return seeds.map(({ themes = [], ...seed }) => ({
    ...seed,
    category,
    compatibleThemeIds: themes,
  }));
}

// Generic archetypes only: no trademarked names, places or characters.
// `illustrationId` is a MaterialCommunityIcons glyph name, checked by src/ui/Pictogram.test.ts.

export const THEMES = options("theme", [
  { id: "pirates", label: "Pirates et île au trésor", illustrationId: "skull-crossbones" },
  { id: "magic", label: "École de magie", illustrationId: "wizard-hat" },
  { id: "space", label: "Exploration spatiale", illustrationId: "rocket-launch" },
  { id: "dinosaurs", label: "Dinosaures et volcans", illustrationId: "volcano" },
  { id: "detective", label: "Enquête de détective", illustrationId: "magnify" },
  { id: "fairy", label: "Forêt enchantée", illustrationId: "mushroom" },
  { id: "knights", label: "Chevaliers et dragons", illustrationId: "castle" },
  { id: "jungle", label: "Expédition dans la jungle", illustrationId: "palm-tree" },
]);

export const CHARACTERS = options("character", [
  {
    id: "cabin-boy",
    label: "Mousse",
    illustrationId: "anchor",
    defaultAddress: "moussaillon",
    themes: ["pirates"],
  },
  {
    id: "captain",
    label: "Capitaine",
    illustrationId: "pirate",
    defaultAddress: "capitaine",
    themes: ["pirates"],
  },
  {
    id: "magic-pupil",
    label: "Élève de magie",
    illustrationId: "magic-staff",
    defaultAddress: "jeune élève",
    themes: ["magic"],
  },
  {
    id: "potion-maker",
    label: "Apprenti en potions",
    illustrationId: "flask-round-bottom",
    defaultAddress: "apprenti",
    themes: ["magic"],
  },
  {
    id: "astronaut",
    label: "Astronaute",
    illustrationId: "space-station",
    defaultAddress: "astronaute",
    themes: ["space"],
  },
  {
    id: "rocket-pilot",
    label: "Pilote de fusée",
    illustrationId: "rocket",
    defaultAddress: "pilote",
    themes: ["space"],
  },
  {
    id: "paleontologist",
    label: "Paléontologue",
    illustrationId: "bone",
    defaultAddress: "paléontologue",
    themes: ["dinosaurs"],
  },
  {
    id: "park-ranger",
    label: "Garde du parc",
    illustrationId: "binoculars",
    defaultAddress: "garde",
    themes: ["dinosaurs", "jungle"],
  },
  {
    id: "detective",
    label: "Détective",
    illustrationId: "incognito",
    defaultAddress: "détective",
    themes: ["detective"],
  },
  {
    id: "secret-agent",
    label: "Agent secret",
    illustrationId: "fingerprint",
    defaultAddress: "agent",
    themes: ["detective"],
  },
  {
    id: "elf",
    label: "Elfe",
    illustrationId: "leaf",
    defaultAddress: "jeune elfe",
    themes: ["fairy"],
  },
  {
    id: "fairy",
    label: "Fée",
    illustrationId: "star-shooting",
    defaultAddress: "petite fée",
    themes: ["fairy"],
  },
  {
    id: "knight",
    label: "Chevalier",
    illustrationId: "sword",
    defaultAddress: "chevalier",
    themes: ["knights"],
  },
  {
    id: "knight-f",
    label: "Chevalière",
    illustrationId: "shield-sword",
    defaultAddress: "chevalière",
    themes: ["knights"],
  },
  {
    id: "jungle-guide",
    label: "Guide de la jungle",
    illustrationId: "compass",
    defaultAddress: "guide",
    themes: ["jungle"],
  },
  {
    id: "explorer",
    label: "Exploratrice ou explorateur",
    illustrationId: "map-search",
    defaultAddress: "aventurier",
  },
]);

export const COMPANIONS = options("companion", [
  { id: "parrot", label: "Perroquet bavard", illustrationId: "bird", themes: ["pirates"] },
  {
    id: "friendly-ghost",
    label: "Gentil fantôme du navire",
    illustrationId: "ghost",
    themes: ["pirates"],
  },
  { id: "owl", label: "Hibou savant", illustrationId: "owl", themes: ["magic"] },
  { id: "black-cat", label: "Chat noir malicieux", illustrationId: "cat", themes: ["magic"] },
  { id: "robot", label: "Robot assistant", illustrationId: "robot", themes: ["space"] },
  { id: "alien", label: "Petit extraterrestre", illustrationId: "alien", themes: ["space"] },
  { id: "baby-dino", label: "Bébé dinosaure", illustrationId: "egg", themes: ["dinosaurs"] },
  { id: "sniffer-dog", label: "Chien renifleur", illustrationId: "dog", themes: ["detective"] },
  {
    id: "old-inspector",
    label: "Vieil inspecteur",
    illustrationId: "hat-fedora",
    themes: ["detective"],
  },
  { id: "firefly", label: "Luciole lumineuse", illustrationId: "lightbulb-on", themes: ["fairy"] },
  { id: "squirrel", label: "Écureuil farceur", illustrationId: "paw", themes: ["fairy"] },
  { id: "small-dragon", label: "Petit dragon", illustrationId: "fire", themes: ["knights"] },
  {
    id: "court-wizard",
    label: "Magicien du roi",
    illustrationId: "crystal-ball",
    themes: ["knights", "magic"],
  },
  {
    id: "monkey",
    label: "Singe espiègle",
    illustrationId: "baby-face-outline",
    themes: ["jungle"],
  },
  {
    id: "butterfly",
    label: "Papillon voyageur",
    illustrationId: "butterfly",
    themes: ["jungle", "fairy"],
  },
]);

export const QUESTS = options("quest", [
  { id: "hidden-treasure", label: "Retrouver un trésor caché", illustrationId: "treasure-chest" },
  { id: "broken-object", label: "Réparer un objet magique brisé", illustrationId: "puzzle" },
  { id: "ancient-riddle", label: "Résoudre une énigme ancienne", illustrationId: "script-text" },
  {
    id: "lost-friend",
    label: "Aider un ami perdu à rentrer chez lui",
    illustrationId: "home-heart",
  },
  {
    id: "captain-chest",
    label: "Retrouver le coffre du capitaine",
    illustrationId: "ship-wheel",
    themes: ["pirates"],
  },
  {
    id: "lost-wand",
    label: "Retrouver la baguette perdue",
    illustrationId: "auto-fix",
    themes: ["magic"],
  },
  {
    id: "fix-rocket",
    label: "Réparer la fusée pour rentrer",
    illustrationId: "wrench",
    themes: ["space"],
  },
  {
    id: "dino-egg",
    label: "Ramener l’œuf de dinosaure au nid",
    illustrationId: "egg-outline",
    themes: ["dinosaurs"],
  },
  {
    id: "cake-thief",
    label: "Démasquer le voleur de gâteau",
    illustrationId: "cake-variant",
    themes: ["detective"],
  },
  {
    id: "light-tree",
    label: "Rallumer l’arbre de lumière",
    illustrationId: "pine-tree",
    themes: ["fairy"],
  },
  {
    id: "dragon-crown",
    label: "Rapporter la couronne au royaume",
    illustrationId: "crown",
    themes: ["knights"],
  },
  {
    id: "lost-temple",
    label: "Trouver le temple perdu",
    illustrationId: "pillar",
    themes: ["jungle"],
  },
]);

export const SETUP_CATALOG: readonly CatalogOption[] = [
  ...THEMES,
  ...CHARACTERS,
  ...COMPANIONS,
  ...QUESTS,
];
