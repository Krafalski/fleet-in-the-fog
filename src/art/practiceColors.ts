// Practice's crossover animals (rules/sightings.ts: crossoverIn) in colors of their own, so a daily player never
// mistakes one for the other harbor's: pastels with marks under each ship, deep jewels with totals only (Karo, Dec 24).
// Each swaps a drawing's colors (art/Creature.tsx) one for one; the eyes keep theirs.
import type { BaseMode, CreatureKind } from '../model/ids';

export type ColorSwap = Record<string, string>;

export const PRACTICE_COLORS: Record<BaseMode, Partial<Record<CreatureKind, ColorSwap>>> = {
  easy: { // pastels: the Open Sea's animals in practice under each ship
    jellyfish: { '#C98BD9': '#6CCFC0', '#E3A6EC': '#93DDD2', '#EBC7F2': '#BDEDE5', '#F2B8F0': '#A7E5DB', '#F3D6F7': '#D3F4EE' }, // mint
    turtle: { '#8A5A3C': '#49B46E', '#E3B98F': '#CDF3EA', '#3F6E68': '#B48AD0', '#F1E6CC': '#E6F7EC' }, // green shell, lilac flippers
    anglerfish: { '#5B4A6B': '#B3AA52', '#473A57': '#958C3E', '#2A2236': '#5E5826', '#7A6A8C': '#D6CF7E' }, // olive
  },
  hard: { // jewels: the Bay's animals in practice with totals only
    octopus: { '#B5543B': '#2F4BB8' }, // sapphire
    babyturtle: { '#3E6634': '#0B4D35', '#4A7A3E': '#0F6644', '#5E8F4E': '#178257', '#8DAA5E': '#2FA36E' }, // emerald
    dumbo: { // purple jam
      '#F9C2B0': '#9C5BB0', '#F7B9A6': '#924FA6', '#F4A28C': '#7E3D93', '#E88A74': '#6C3181', '#EE9E88': '#7E3D93',
      '#EE8E7A': '#D27BC4', '#FCE0D5': '#C79AD6', '#B5655A': '#4A1E58',
    },
  },
};
