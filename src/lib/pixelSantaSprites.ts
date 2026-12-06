// SPDX-License-Identifier: MIT

export const SANTA_SPRITE_W = 32;
export const SANTA_SPRITE_H = 32;

export const SANTA_PALETTE: Readonly<Record<string, string>> = {
  O: "#2b150c",
  K: "#b91c1c",
  M: "#ef4444",
  R: "#dc2626",
  L: "#ffffff",
  S: "#e2d2ad",
  E: "#170e19",
  H: "#fcd268",
  P: "#fdba74",
  Q: "#fb7185",
  F: "#fbbf24",
  Y: "#fde047",
  C: "#d67425",
  G: "#92400e",
  B: "#a855f7",
  b: "#6d28d9",
  N: "#f97316",
};

export type SantaFrameName =
  | "idle0"
  | "idle1"
  | "wave0"
  | "wave1"
  | "walk0"
  | "walk1"
  | "walk2"
  | "walk3"
  | "hop0"
  | "tet0"
  | "tet1"
  | "ghost0"
  | "ghost1";

const pad32 = (row: string) => row.slice(0, 32).padEnd(32, ".");

const SANTA_HEAD_TOP = [
  "................................",
  ".............OOOOO..............",
  "...........OOMMMMROO............",
  "..........OMMMMMMMMRRO..........",
  ".........OMMMMMMMMMMROO.OOO.....",
  "........OMMMMMMMMMMROO.OLLLO....",
  "........ORRRRRRRRRROO..OLLLO....",
  ".......OOLLLLLLLLLLLOO..OOO.....",
  ".......OLLSSSSSSSSLLOO..........",
];

const SANTA_HEAD_FACE_A = [
  ".......OOOPPPPPPPPPO............",
  "........OPPEPPPPEPPPO...........",
  "........OPQPPPPPPQPP............",
  "........OOLLLLLLLLOO............",
  ".......OLLLLLLLLLLLLLO..........",
  "......OLLLLSSLLLLSSLLLO.........",
  ".......OOLLLSSSSSSLLLO..........",
];

const SANTA_HEAD_FACE_BLINK = [
  ".......OOOPPPPPPPPPO............",
  "........OPPOOPPPPOOPO...........",
  "........OPQPPPPPPQPP............",
  "........OOLLLLLLLLOO............",
  ".......OLLLLLLLLLLLLLO..........",
  "......OLLLLSSLLLLSSLLLO.........",
  ".......OOLLLSSSSSSLLLO..........",
];

const SANTA_TORSO_IDLE = [
  "..OOOO..OORRRRRRRRROO...........",
  ".OGYYGOOORRRRRRRRRMMROO.........",
  ".OGFFGOORRRRRRRRRRMMMRO.........",
  "OGGGGGGOOEEEEEEEEEEEEEOO........",
  "OGGGGGGOOEEYYFFEEEEEMMRO........",
  "OGCCCCGOORREEEERRRROOLLO........",
  ".OGGGGOOORRRRRRRRRRO.OO.........",
  "..OOOO..OLLLLLLLLLLO............",
  "........OSSSSSSSSSSSO...........",
];

const SANTA_TORSO_WAVE = [
  "..OOOO..OORRRRRRRRROO....OOO....",
  ".OGYYGOOORRRRRRRRRMMRO..OLLLO...",
  ".OGFFGOORRRRRRRRRRMMMRO.ORMMO...",
  "OGGGGGGOOEEEEEEEEEEEEEOORRMRO...",
  "OGGGGGGOOEEYYFFEEEEERRRRRROO....",
  "OGCCCCGOORREEEERRRRRRRROOO......",
  ".OGGGGOOORRRRRRRRRRO............",
  "..OOOO..OLLLLLLLLLLO............",
  "........OSSSSSSSSSSSO...........",
];

const SANTA_LEGS_STAND = [
  ".........ORRRROORRRRO...........",
  ".........OKKKKOOKKKKO...........",
  ".........OEEEEOOEEEEO...........",
  "........OEEEEEPOEEEEEO..........",
  "........OOOOOO.OOOOOO...........",
  "................................",
  "................................",
];

const SANTA_LEGS_WALK_A = [
  "........ORRRRO..ORRRRO..........",
  ".......OKKKKO....OKKKKO.........",
  ".......OEEEEO....OEEEEO.........",
  "......OEEEEEEO....OEEEEEPO......",
  "......OOOOOOO.....OOOOOOO.......",
  "................................",
  "................................",
];

const SANTA_LEGS_WALK_B = [
  "..........ORRRROORRRRO..........",
  "..........OKKKKOOKKKKO..........",
  ".........OEEEEOOEEEEO...........",
  "........OEEEEEPOEEEEEO..........",
  "........OOOOOO.OOOOOO...........",
  "................................",
  "................................",
];

const SANTA_LEGS_WALK_C = [
  ".........ORRRRO..ORRRRO.........",
  "........OKKKKO....OKKKKO........",
  "........OEEEEO....OEEEEO........",
  ".......OEEEEEEO....OEEEEEPO.....",
  ".......OOOOOOO.....OOOOOOO......",
  "................................",
  "................................",
];

const SANTA_LEGS_HOP = [
  "........ORRRRO..ORRRRO..........",
  ".......OEEEEO....OEEEEO.........",
  "......OEEEEEEO..OEEEEEEO........",
  "......OOOOOOO....OOOOOOO........",
  "................................",
  "................................",
  "................................",
];

const TET_LIXI_A = [
  "................................",
  "................................",
  "...........OOOOOOOOOO...........",
  "..........OYYYYYYYYYYO..........",
  ".........OMMMMMMMMMMMMO.........",
  "........OMMRRRRRRRRRRMMO........",
  "........OMRROYYYYYYORRMO........",
  "........OMROYFFYYFFYORMO........",
  "........OMROYFFFFFFYORMO........",
  "........OMRROYFFFFYORRMO........",
  "........OMRRROYYYYORRMMO........",
  "........OMRRRRRRRRRRRMMO........",
  "........OMRREEPPPRREERMO........",
  "........OMRRELLLLLLERMMO........",
  "........OMRRQQPPPPQQRMMO........",
  "........OMRRRRRRRRRRRMMO........",
  "........OKKKKKKKKKKKKKKO........",
  "........OKKKKKYYYYKKKKKO........",
  "........OKKKKKYFFYKKKKKO........",
  "........OKKKKKKKKKKKKKKO........",
  ".........OOOOOOOOOOOOOO.........",
  "..........OEEO....OEEO..........",
  ".........OEEEEO..OEEEEO.........",
  ".........OOOOOO..OOOOOO.........",
  "................................",
];

const TET_LIXI_B = [
  "................................",
  "...........OOOOOOOOOO...........",
  "..........OYYYYYYYYYYO..........",
  ".........OMMMMMMMMMMMMO.........",
  "........OMMRRRRRRRRRRMMO........",
  "........OMRROYYYYYYORRMO........",
  "........OMROYFFYYFFYORMO........",
  "........OMROYFFFFFFYORMO........",
  "........OMRROYFFFFYORRMO........",
  "........OMRRROYYYYORRMMO........",
  "........OMRRRRRRRRRRRMMO........",
  "........OMRREEPPPRREERMO........",
  "........OMRRELLLLLLERMMO........",
  "........OMRRQQPPPPQQRMMO........",
  "........OMRRRRRRRRRRRMMO........",
  "........OKKKKKKKKKKKKKKO........",
  "........OKKKKKYYYYKKKKKO........",
  "........OKKKKKYFFYKKKKKO........",
  "........OKKKKKKKKKKKKKKO........",
  ".........OOOOOOOOOOOOOO.........",
  ".........OEEO......OEEO.........",
  "........OEEEEO....OEEEEO........",
  "........OOOOOO....OOOOOO........",
  "................................",
  "................................",
];

const GHOST_A = [
  "................................",
  ".............OOOO...............",
  "............ObBBbO..............",
  "...........ObBBBBbO.............",
  "..........ObbbbbbbbbO...........",
  "........OONNNNNNNNNNNOO.........",
  ".......OOLLLLLLLLLLLLLOO........",
  "......OLLLLLLLLLLLLLLLLLO.......",
  ".....OLLLLLEELLLLLLEELLLLO......",
  ".....OLLLLLEELLLLLLEELLLLO......",
  ".....OLLLLQQLLLLLLLQQLLLLO......",
  ".....OLLLLLLLLLEELLLLLLLLO......",
  ".....OLLLLLLLLLLLLLLLLLLLO......",
  ".....OLLLSSSSSSSSSSSSSSLLO......",
  ".....OLLLLLLLLLLLLLLLLLLLO......",
  ".....OLLLSSSOLLSSSOLLSSSLO......",
  "......OOLLOO..OOOO..OOLLOO......",
  "........OO............OO........",
  "................................",
];

const GHOST_B = [
  "................................",
  "................................",
  ".............OOOO...............",
  "............ObBBbO..............",
  "...........ObBBBBbO.............",
  "..........ObbbbbbbbbO...........",
  "........OONNNNNNNNNNNOO.........",
  ".......OOLLLLLLLLLLLLLOO........",
  "......OLLLLLLLLLLLLLLLLLO.......",
  ".....OLLLLLEELLLLLLEELLLLO......",
  ".....OLLLLLEELLLLLLEELLLLO......",
  ".....OLLLLQQLLLLLLLQQLLLLO......",
  ".....OLLLLLLLLLEELLLLLLLLO......",
  ".....OLLLSSSSSSSSSSSSSSLLO......",
  ".....OLLLLLLLLLLLLLLLLLLLO......",
  ".....OOLLSSSOLLSSSOLLSSSO.......",
  ".......OOLLOO.OOOO.OOLLOO.......",
  "................................",
  "................................",
];

const compose32 = (lines: string[]): readonly string[] => {
  const padded = lines.map(pad32);
  while (padded.length < 32) padded.push("................................");
  return padded.slice(0, 32);
};

export const SANTA_FRAMES: Readonly<Record<SantaFrameName, readonly string[]>> = {
  idle0: compose32([...SANTA_HEAD_TOP, ...SANTA_HEAD_FACE_A, ...SANTA_TORSO_IDLE, ...SANTA_LEGS_STAND]),
  idle1: compose32([...SANTA_HEAD_TOP, ...SANTA_HEAD_FACE_BLINK, ...SANTA_TORSO_IDLE, ...SANTA_LEGS_STAND]),
  wave0: compose32([...SANTA_HEAD_TOP, ...SANTA_HEAD_FACE_A, ...SANTA_TORSO_WAVE, ...SANTA_LEGS_STAND]),
  wave1: compose32([...SANTA_HEAD_TOP, ...SANTA_HEAD_FACE_BLINK, ...SANTA_TORSO_WAVE, ...SANTA_LEGS_STAND]),
  walk0: compose32([...SANTA_HEAD_TOP, ...SANTA_HEAD_FACE_A, ...SANTA_TORSO_IDLE, ...SANTA_LEGS_WALK_A]),
  walk1: compose32([...SANTA_HEAD_TOP, ...SANTA_HEAD_FACE_A, ...SANTA_TORSO_IDLE, ...SANTA_LEGS_WALK_B]),
  walk2: compose32([...SANTA_HEAD_TOP, ...SANTA_HEAD_FACE_A, ...SANTA_TORSO_IDLE, ...SANTA_LEGS_WALK_C]),
  walk3: compose32([...SANTA_HEAD_TOP, ...SANTA_HEAD_FACE_A, ...SANTA_TORSO_IDLE, ...SANTA_LEGS_WALK_B]),
  hop0: compose32([...SANTA_HEAD_TOP, ...SANTA_HEAD_FACE_A, ...SANTA_TORSO_WAVE, ...SANTA_LEGS_HOP]),
  tet0: compose32(TET_LIXI_A),
  tet1: compose32(TET_LIXI_B),
  ghost0: compose32(GHOST_A),
  ghost1: compose32(GHOST_B),
};
