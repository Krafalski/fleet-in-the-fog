// Opening a review collects its treasures, once per game (data/chest.ts): each helper's pearl or coral is measured
// against that helper's own game on the same fleet, whichever helper you're comparing with.
import { useEffect, useState } from 'react';
import { playGame } from '../../../data/solver';
import { keepTreasures, loadChest, type Chest } from '../../../data/chest';
import { treasuresFor, type Treasure } from '../../../rules/treasures';
import { HELPERS } from '../../../rules/review';
import type { GameState } from '../../../model/game';

export type Treasures = {
  found: Treasure[] | null;        // this game's treasures, or null while Knuth plays
  chest: Chest;                    // everything in the treasure chest, by game
};

export function useTreasures(game: GameState | null | undefined, key: string): Treasures {
  const [found, setFound] = useState<Treasure[] | null>(null);
  const [chest, setChest] = useState(loadChest);
  useEffect(() => {
    if (!game) return;
    Promise.all(HELPERS.map((h) => playGame(h.id, game))).then((games) => {
      const treasures = treasuresFor(game, Object.fromEntries(HELPERS.map((h, i) => [h.id, games[i].length])));
      setChest(keepTreasures(key, treasures));
      setFound(treasures);
    });
  }, [game, key]);
  return { found, chest };
}
