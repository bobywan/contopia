/**
 * Line drawings of the "Motif" column of `docs/design/design-system.md`, as path data in a 120 x 120 box.
 * Stroked only, never filled.
 */
/** Compass rose over waves: the default universe, also used for "Autre…" and unknown ids. */
const defaultMotif =
  "M30 46a30 30 0 1 0 60 0a30 30 0 1 0-60 0 M60 4L67 39L102 46L67 53L60 88L53 53L18 46L53 39Z M8 98q13-10 26 0t26 0t26 0t26 0 M8 112q13-10 26 0t26 0t26 0t26 0";

export const universeMotifs: Record<string, string> = {
  pirates: defaultMotif,
  // Crescent and stars.
  magic:
    "M50 14a44 44 0 1 0 42 66a40 40 0 0 1-42-66Z M90 8q3 15 18 18q-15 3-18 18q-3-15-18-18q15-3 18-18Z M106 52q1 8 9 9q-8 1-9 9q-1-8-9-9q8-1 9-9Z M16 8q1 9 10 10q-9 1-10 10q-1-9-10-10q9-1 10-10Z",
  // Planet with its orbit, and a constellation.
  space:
    "M26 78a20 20 0 1 0 40 0a20 20 0 1 0-40 0 M4 92.5a44 13.7-20 1 0 84-29a44 13.7-20 1 0-84 29 M57 14a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M77 30a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M97 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M108 46a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M62.5 16L77.5 28 M83 29L97 19.5 M101.5 21L109.5 43.5",
  // Fern fronds over volcano ridges.
  dinosaurs:
    "M4 114L34 72H46L60 94L76 68L90 84L116 114 M40 62q-7-8 0-15t0-15 M114 66Q108 28 74 8 M110 49q-12 0-18-10 M110 49q8-7 7-17 M102 34q-12 2-20-6 M102 34q6-8 3-18 M90 21q-9 4-17 0 M90 21q2-8-2-15",
  // Magnifying glass and shoe prints.
  detective:
    "M54 40a26 26 0 1 0 52 0a26 26 0 1 0-52 0 M62 40a18 18 0 1 0 36 0a18 18 0 1 0-36 0 M60 54L36 78a5 5 0 0 0 7 7L67 61 M16 66c11 1 14 15 8 25l-14-3c-3-11-2-23 6-22Z M9 94l14 3c-1 13-17 9-14-3Z M62 80c11-3 17 9 14 21l-14 2c-6-9-8-21 0-23Z M63 109l13-2c4 12-13 15-13 2Z",
  // Leaves and fireflies.
  fairy:
    "M14 112C6 70 36 48 68 54C64 94 44 114 14 112Z M14 112L54 70 M29 96q-1-10 3-18 M41 83q9 2 17-2 M62 114C66 88 88 76 114 82C106 108 86 118 62 114Z M62 114L98 93 M74 26a5 5 0 1 0 10 0a5 5 0 1 0-10 0 M79 13v5 M79 34v5 M66 26h5 M87 26h5 M24 30a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M28 19v4 M28 37v4 M17 30h4 M35 30h4 M97 56a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  // Battlements over a crested shield.
  knights:
    "M6 46V10H24V24H42V10H60V24H78V10H96V24H114V46Z M6 35H114 M34 60H86V82C86 100 74 110 60 116C46 110 34 100 34 82Z M60 60V116 M34 82H86",
  // Hanging lianas and a palm leaf.
  jungle:
    "M8 4C30 30 2 54 20 80S16 108 30 118 M18 32q16-8 24 4q-14 10-24-4Z M14 66q16-4 20 10q-16 4-20-10Z M40 4q12 18-2 34q-8 8 2 14 M114 118Q98 70 52 52 M103 96q16-14 12-34q-16 12-12 34 M90 79q10-18 2-36q-12 16-2 36 M72 63q0-18-14-28q-4 18 14 28 M103 96q-20 0-32 18q22 4 32-18 M90 79q-20-4-36 10q20 10 36-10 M72 63q-18-8-34 2q18 12 34-2",
};

export function universeMotif(id: string | undefined): string {
  // hasOwn: an id like "constructor" must not hit Object.prototype.
  return (id && Object.hasOwn(universeMotifs, id) ? universeMotifs[id] : undefined) ?? defaultMotif;
}
