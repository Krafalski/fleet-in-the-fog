import type { CreatureKind } from '../../model/ids';
// What the fleet screen's sections are handed.

// One animal on the sightings ladder: how many were seen in each game.
export type Sighting = { kind: CreatureKind; name: string; how: string; easy: number; hard: number; got: boolean };
// A boat, in words: earned or not, what it's called, what it needs, when it came.
export type BoatDetail = { got: boolean; name: string; how: string; note: string; status: string };
