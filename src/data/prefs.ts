// Player settings that belong to this browser, not to a game: kept in localStorage.
// (On Devvit these could move to the server later; for now they're just conveniences.)
import { STORE } from './storeName';
import type { MentorPrefs, Prefs } from '../model/settings';
import { checkSaved } from '../model/validate';
import { NO_TIPS_YET } from '../rules/harborTeaching';

const KEY = `${STORE}:prefs`;

// Mentor starts off, with everything it can show turned on (Reset to defaults puts these back, keeping on/off).
export const MENTOR_DEFAULTS: MentorPrefs = { on: false, fleetsLeft: true, known: true, sure: true, out: true };
const DEFAULTS: Prefs = { carry: true, notesTip: false, look: 'auto', shareKeyFor: '', descriptions: 'auto', winsSeen: 0, harborTips: NO_TIPS_YET, animalMoves: true, trainingWelcome: 0, flagFill: true, posterUnlocked: false, mentor: MENTOR_DEFAULTS };

// Training's welcome card opens this many times, then stays away (unless Settings brings it back).
export const WELCOME_TIMES = 3;
export const welcomeOn = (prefs: Prefs) => prefs.trainingWelcome < WELCOME_TIMES;

// One copy in memory, read once: the same object comes back until a save, so React can tell when it changed.
let current: Prefs | null = null;
const listeners = new Set<() => void>();

export function loadPrefs(): Prefs {
  if (current) return current;
  let saved: unknown = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { saved = {}; }
  current = { ...DEFAULTS, ...goodPrefs(saved) };
  return current;
}

// Only the saved settings that pass their check (model/validate.ts) are used; a bad or unknown one falls back to
// its default, so one broken setting never takes the others with it.
export function goodPrefs(saved: unknown): Partial<Prefs> {
  if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return {};
  const good: Record<string, unknown> = {};
  for (const name of Object.keys(DEFAULTS)) {
    const value = (saved as Record<string, unknown>)[name];
    if (value !== undefined && checkSaved(KEY, { [name]: value }).length === 0) good[name] = value;
  }
  return good as Partial<Prefs>;
}
export function savePrefs(prefs: Prefs) {
  current = { ...DEFAULTS, ...prefs };
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* storage unavailable: setting just won't stick */ }
  listeners.forEach((hear) => hear());
}
// Hear about every save (usePrefs uses this, so screens update the moment a setting changes).
export function subscribePrefs(hear: () => void): () => void {
  listeners.add(hear);
  return () => { listeners.delete(hear); };
}
