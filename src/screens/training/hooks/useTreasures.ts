// Opening a review collects its treasures, once per game (data/chest.ts): they're measured against Knuth's own game on
// the same fleet, whichever helper you're comparing with.
import { useEffect, useState } from 'react';
import { playGame } from '../../../data/solver';
import { chestCounts, keepTreasures, loadChest } from '../../../data/chest';
import { treasuresFor, type Treasure } from '../../../rules/treasures';
import type { GameState } from '../../../model/game';

export type Treasures = {
  found: Treasure[] | null;        // this game's treasures, or null while Knuth plays
  chest: Record<Treasure, number>; // everything in the treasure chest
};

export function useTreasures(game: GameState | null | undefined, key: string): Treasures {
  const [found, setFound] = useState<Treasure[] | null>(null);
  const [chest, setChest] = useState(loadChest);
  useEffect(() => {
    if (!game) return;
    playGame('knuth', game).then((rows) => {
      const treasures = treasuresFor(game, rows.length);
      setChest(keepTreasures(key, treasures));
      setFound(treasures);
    });
  }, [game, key]);
  return { found, chest: chestCounts(chest) };
}
