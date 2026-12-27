// Which games can be reviewed with the pilot: finished Open Sea daily games (docs/TRAINING-PLAN.md).
// The Bay and Practice have no review. The helpers' math lives in rules/solver/ (coming in the math step).
import type { Mode } from '../model/ids';

export type ReviewMode = 'hard' | 'hard-noon';
export type ReviewBoard = { dateKey: string; mode: ReviewMode };

// The three helpers you can compare with (docs/TRAINING-PLAN.md). Names are placeholders until the words step.
export type Helper = 'knuth' | 'steady' | 'explorer';
export const HELPERS: { id: Helper; name: string; style: string }[] = [
  { id: 'knuth', name: 'Knuth', style: 'the fewest steps in the worst case' },
  { id: 'steady', name: 'Steady', style: 'safe, steady guesses' },
  { id: 'explorer', name: 'Explorer', style: 'the most to learn from each row' },
];
export const helperName = (id: Helper) => HELPERS.find((h) => h.id === id)!.name;

export function canReview(mode: Mode): mode is ReviewMode {
  return mode === 'hard' || mode === 'hard-noon';
}

// The review's steps, in order: the summary, one per row, the same opener, then our solutions.
export type ReviewStep = { kind: 'summary' } | { kind: 'row'; row: number } | { kind: 'opener' } | { kind: 'solutions' };

export function reviewSteps(rows: number): ReviewStep[] {
  return [
    { kind: 'summary' },
    ...Array.from({ length: rows }, (_, row) => ({ kind: 'row' as const, row })),
    { kind: 'opener' },
    { kind: 'solutions' },
  ];
}

export function stepLabel(step: ReviewStep): string {
  switch (step.kind) {
    case 'summary': return 'Summary';
    case 'row': return `Row ${step.row + 1}`;
    case 'opener': return 'Same opener';
    case 'solutions': return 'Our solutions';
  }
}
