import type { BaseMode, CreatureKind } from '../../model/ids';
// What the fleet screen's sections are handed.

// One spot on a game's sightings ladder (rules/sightings.ts): how many were seen. The same animal can be on both
// ladders (the whale), so `id` names the spot: '<harbor>-<kind>'.
export type Sighting = { id: string; kind: CreatureKind; harbor: BaseMode; name: string; how: string; count: number; got: boolean };
// A boat, in words: earned or not, what it's called, what it needs, when it came.
export type BoatDetail = { got: boolean; name: string; how: string; note: string; status: string };
