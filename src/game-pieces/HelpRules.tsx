// The rules list, shared by the welcome card (its Help page) and the Help screen.
import type { ReactNode } from 'react';
import { NoteFlag } from '../art/NoteFlag';
import { LegendKeys } from './LegendKeys';
import { MODES } from '../rules/game';
import { KEEP_TRYING_ROWS } from '../rules/reducer';

// The Help list, shared by this card (from the welcome card's "Help") and the Help screen.
export function HelpRules() {
  return (
    <ol className="intro__rules">
          {/* Each item: a short lead, then one idea per line (like the anchor keys), so it scans at a glance. */}
          <li>
            A fleet is crossing the infamous Foggy Harbor: {MODES.easy.slots} ships in the <b>Bay</b> (easy), {MODES.hard.slots} on the <b>Open Sea</b> (hard).
            <Line>Help them through safely: name each ship and its place in the fleet.</Line>
            <Line><b>Ships can repeat</b>, even all of one kind.</Line>
          </li>
          <li>
            Tap a ship to place it.
            <Line>Tap it again to take it back, or drag it to another spot.</Line>
            <Line>Fill every spot, then press <b>Log guess</b>.</Line>
          </li>
          <li>
            <b>Bay:</b> anchors under your ships tell you:
            <LegendKeys perSpot size={20} keyClass="intro__key" />
          </li>
          <li>
            <b>Open Sea:</b> the same marks, but only as totals at the end of the row. They count how many are right. Work out which ones with your next guesses:
            <LegendKeys perSpot={false} keyClass="intro__key" />
          </li>
          <li>
            You have {MODES.easy.maxGuesses} guesses ({MODES.hard.maxGuesses} on the Open Sea).
            <Line>A new fleet comes in every day.</Line>
          </li>
          <li>
            Out of guesses? <b>Keep trying</b> adds {KEEP_TRYING_ROWS} more rows.
            <Line>Only your first result counts, so it's a safe way to learn.</Line>
          </li>
          <li>
            <b>Hints</b> add to your score (lower is better):
            <Line><b>Lookout</b> rules out a ship (+1). It may name one you've already greyed out.</Line>
            <Line><b>Spyglass</b>, Open Sea only, finds a ship in its right spot (+2, or free with a golden one).</Line>
          </li>
          <li>
            <b>Notes</b>, just for you. Tap a ship in a finished row to flag it:
            <span className="intro__key"><span className="intro__flag"><NoteFlag kind="exact" size={0.7} /></span><span>Right here</span></span>
            <span className="intro__key"><span className="intro__flag"><NoteFlag kind="near" size={0.7} /></span><span>Somewhere else</span></span>
            <span className="intro__key"><span className="intro__flag"><NoteFlag kind="no" size={0.7} /></span><span>Not in the fleet</span></span>
            <Line>Press and hold a ship in the tray to grey it out (it stays pickable).</Line>
          </li>
          <li className="intro__keys">
            Keyboard:
            <Line><kbd>B</kbd> <kbd>C</kbd> <kbd>G</kbd> <kbd>P</kbd> <kbd>R</kbd> <kbd>Y</kbd> place ships</Line>
            <Line><kbd>←</kbd> <kbd>→</kbd> pick a spot</Line>
            <Line><kbd>Enter</kbd> logs the guess</Line>
            <Line><kbd>Backspace</kbd> clears a spot</Line>
          </li>
    </ol>
  );
}

// One idea on its own line under a Help item. The inner span keeps bold words and keys inline with the text.
function Line({ children }: { children: ReactNode }) {
  return <span className="intro__key"><span>{children}</span></span>;
}
