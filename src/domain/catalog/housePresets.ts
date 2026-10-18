import type { SpotLocation, Terrain } from "../types";

export interface SpotPreset {
  id: string;
  label: string;
  pictogramId: string;
}

export interface ZonePreset {
  id: string;
  label: string;
  location: SpotLocation;
  pictogramId: string;
  spots: readonly SpotPreset[];
}

// Suggestions avoid anything a child should not open or climb: appliances, sockets, water,
// medicine, high shelves, tools. `pictogramId` values are MaterialCommunityIcons glyph names.
export const ZONE_PRESETS: readonly ZonePreset[] = [
  {
    id: "living-room",
    label: "Salon",
    location: "indoor",
    pictogramId: "sofa",
    spots: [
      { id: "under-cushion", label: "Sous un coussin du canapé", pictogramId: "sofa-outline" },
      { id: "bookshelf", label: "Entre deux livres de la bibliothèque", pictogramId: "bookshelf" },
      { id: "under-rug", label: "Sous le tapis", pictogramId: "rug" },
      { id: "plant-pot", label: "À côté d’une plante", pictogramId: "flower" },
    ],
  },
  {
    id: "kitchen",
    label: "Cuisine",
    location: "indoor",
    pictogramId: "silverware-fork-knife",
    spots: [
      { id: "fruit-bowl", label: "Sous la corbeille à fruits", pictogramId: "fruit-cherries" },
      { id: "chair", label: "Sous une chaise", pictogramId: "chair-rolling" },
      { id: "tea-towel", label: "Derrière le torchon accroché", pictogramId: "hanger" },
    ],
  },
  {
    id: "bedroom",
    label: "Chambre",
    location: "indoor",
    pictogramId: "bed",
    spots: [
      { id: "under-pillow", label: "Sous l’oreiller", pictogramId: "bed-outline" },
      { id: "toy-box", label: "Dans le coffre à jouets", pictogramId: "toy-brick" },
      { id: "teddy", label: "Contre une peluche", pictogramId: "teddy-bear" },
      { id: "slipper", label: "Dans un chausson", pictogramId: "shoe-formal" },
    ],
  },
  {
    id: "bathroom",
    label: "Salle de bain",
    location: "indoor",
    pictogramId: "shower",
    spots: [
      { id: "laundry-basket", label: "Sur le panier à linge", pictogramId: "basket" },
      { id: "bath-mat", label: "Sous le tapis de bain", pictogramId: "rug" },
      { id: "towel", label: "Dans une serviette pliée", pictogramId: "hanger" },
    ],
  },
  {
    id: "entrance",
    label: "Entrée",
    location: "indoor",
    pictogramId: "door",
    spots: [
      { id: "shoe", label: "Dans une chaussure", pictogramId: "shoe-sneaker" },
      { id: "coat-pocket", label: "Dans la poche d’un manteau", pictogramId: "coat-rack" },
      { id: "doormat", label: "Sous le paillasson", pictogramId: "rug" },
    ],
  },
  {
    id: "dining-room",
    label: "Salle à manger",
    location: "indoor",
    pictogramId: "table-chair",
    spots: [
      { id: "under-table", label: "Sous la table", pictogramId: "table-furniture" },
      { id: "placemat", label: "Sous un set de table", pictogramId: "silverware" },
    ],
  },
  {
    id: "office",
    label: "Bureau",
    location: "indoor",
    pictogramId: "desk",
    spots: [
      { id: "pencil-pot", label: "Dans le pot à crayons", pictogramId: "pencil" },
      { id: "drawer", label: "Dans un tiroir du bureau", pictogramId: "archive-outline" },
    ],
  },
  {
    id: "garden",
    label: "Jardin",
    location: "outdoor",
    pictogramId: "tree",
    spots: [
      { id: "behind-tree", label: "Derrière un arbre", pictogramId: "pine-tree" },
      { id: "flower-bed", label: "Près d’un massif de fleurs", pictogramId: "flower-tulip" },
      { id: "garden-chair", label: "Sous une chaise de jardin", pictogramId: "chair-rolling" },
      { id: "big-stone", label: "Sous une grosse pierre", pictogramId: "cube-outline" },
    ],
  },
  {
    id: "terrace",
    label: "Terrasse",
    location: "outdoor",
    pictogramId: "umbrella-beach",
    spots: [
      { id: "plant-pot-out", label: "Derrière un pot de fleurs", pictogramId: "flower" },
      { id: "outdoor-table", label: "Sous la table de jardin", pictogramId: "table-furniture" },
    ],
  },
  {
    id: "hut",
    label: "Cabane",
    location: "outdoor",
    pictogramId: "home-variant",
    spots: [
      { id: "hut-corner", label: "Dans un coin de la cabane", pictogramId: "home-variant-outline" },
    ],
  },
];

export function zonePresetsForTerrain(terrain: Terrain | null): readonly ZonePreset[] {
  if (terrain === "indoor") return ZONE_PRESETS.filter((z) => z.location === "indoor");
  if (terrain === "garden") return ZONE_PRESETS.filter((z) => z.location === "outdoor");
  return ZONE_PRESETS;
}
