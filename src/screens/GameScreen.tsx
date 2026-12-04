// The main screen: title bar, difficulty switch, the fog, Log guess, the board, the picker.
// When the game is over, the board, picker and Hint give way to the day's numbers (DayPanel).
// The finished board is one tap away ("Show my guesses"), shown locked so it can't be mistaken for a live game.
// Practice is different: a random fleet that never counts, with New game, Give up and a feedback toggle,
// and the board stays on screen when it ends.
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { api, newPracticeKey } from '../api';
import { loadPrefs, savePrefs } from '../prefs';
import { descriptionsShown } from '../tips';
import { NoteFlag } from '../components/NoteFlag';
import type { Outcome, SpyglassCheck } from '../api';
import { Board, END_HOLD_MS } from '../components/Board';
import { LegendKeys } from '../components/LegendKeys';
import { solvedLine } from '../game/share';
import { DayPanel } from '../components/DayPanel';
import { FogCard } from '../components/FogCard';
import { BinocularsIcon, CheckIcon, DotsIcon, SpyglassLineIcon } from '../components/DockIcons';
import { Creature, CREATURE_LADDER } from '../Creature';
import { Scenery } from '../Scenery';
import { ShipPicker } from '../components/ShipPicker';
import { SHIP_KINDS, SHIP_NAMES } from '../Boat';
import { BookShape, ButtonIcon, LighthouseShape, WavesShape } from '../components/TopBar';
import { testGame } from '../config';
import { MODES, MODE_LIST, SPYGLASS_COST, gameScore, isPractice } from '../game/game';
import { FLAG_TAP } from '../config';
import type { DailyMode, Mode, Ship, PracticeMode } from '../game/game';
import { alreadyGuessed, canLogGuess, flaggedOut, newGame, reducer, totalGuesses } from '../game/reducer';
import type { Action } from '../game/reducer';

// Boats shrink a little as rows get longer.
const BOAT_SIZE: Record<Mode, number> = { easy: 1.25, hard: 0.95, 'practice-easy': 1.25, 'practice-hard': 0.95 };
// The moment a game ends: pegs light up, the fog lifts, a banner shows, then the day's results take over.
// The end animation, then the result popup. A win turns quickly (0.25s) and sails slowly home (1.8s);
// a loss shrinks into the fog faster.
const END_FADE_MS = 220; // the finished board fades out this long before the results come in
const ENDING_MS = { won: 2700, lost: 1900 } as const; // after the board has held still for END_HOLD_MS
// How long the albatross note floats over the fog card before it fades away.
const ALBATROSS_MS = 6000;
// Keyboard letters, in ship order: Yellow fisher, Purple junk, Red mailboat, Green schooner, Blue tug, Coral yacht.
const SHIP_KEYS = ['y', 'p', 'r', 'g', 'b', 'c'];
// How long "Already played" stays on the Log guess button.
const ALREADY_PLAYED_MS = 2000;
// How long a ✕ flag has to stay put before its ship greys out in the tray.
const X_FLAG_GREY_MS = 1200;

type Props = {
  dateKey: string;  // the puzzle being played
  today: string;
  mode: Mode;
  onMode: (mode: Mode) => void;
  onOpenLog: () => void;
  onOpenFleet: (focus?: string) => void;
  onPlayDay: (dateKey: string, mode: DailyMode) => void;
};

// App gives this component a `key` of date + mode, so it starts fresh whenever either changes.
export function GameScreen({ dateKey, today, mode, onMode, onOpenLog, onOpenFleet, onPlayDay }: Props) {
  // Start from the saved game when the store can hand it over right away, so switching modes
  // never flashes an empty board before the saved one loads.
  const [initial] = useState(() => api.peekGame?.(dateKey, mode) ?? newGame(dateKey, mode));
  const [state, dispatch] = useReducer(reducer, initial);
  // A game that was already finished when this screen opened shows its results without the slide-in.
  const [overAtOpen] = useState(() => initial.status !== 'playing');
  const [loaded, setLoaded] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [askReplay, setAskReplay] = useState(false);
  const [showGuesses, setShowGuesses] = useState(false); // the finished board, in place of the results
  const [ending, setEnding] = useState(false);            // true for a few seconds right after the last guess
  const [repeat, setRepeat] = useState(false);            // true while "Already played" shows
  const endTimer = useRef<number | undefined>(undefined);
  // The hand-off from the finished board to the results: the board, key and ship tray fade out first (fading),
  // then the results come in and the fog card glides up to its new spot instead of jumping (see the layout effect).
  const [fading, setFading] = useState(false);
  const fadeTimer = useRef<number | undefined>(undefined);
  const fogLineRef = useRef<HTMLDivElement | null>(null);
  const fogTopBefore = useRef<number | null>(null);
  function finishEnding() {
    window.clearTimeout(endTimer.current);
    if (fadeTimer.current !== undefined) return; // already on its way out
    setFading(true);
    fadeTimer.current = window.setTimeout(() => {
      fadeTimer.current = undefined;
      fogTopBefore.current = fogLineRef.current?.getBoundingClientRect().top ?? null;
      setFading(false); setEnding(false); setEndPopup(practice);
    }, END_FADE_MS);
  }
  const [endPopup, setEndPopup] = useState(false); // the result popup after the end animation
  const repeatTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => { window.clearTimeout(endTimer.current); window.clearTimeout(repeatTimer.current); window.clearTimeout(fadeTimer.current); }, []);
  const [optionsOpen, setOptionsOpen] = useState(false); // the Game options panel (Replay, New game, Give up)
  const [carry, setCarry] = useState(() => loadPrefs().carry);
  // The albatross note: how many the player has sighted. null = no note; 0 = a Practice albatross (shown, not counted).
  // Stays until the next guess is logged.
  const [albatross, setAlbatross] = useState<number | null>(null);
  const [lobster, setLobster] = useState<number | null>(null); // that albatross was the first guess: a lobster (how many)
  const albatrossTimer = useRef<number | undefined>(undefined);
  const practice = isPractice(mode);
  // Practice sizes: remembered, so the Practice button goes back to the last one used.
  function openPractice(size: PracticeMode) {
    savePrefs({ ...loadPrefs(), practice: size });
    onMode(size);
  }

  // Load the saved game once, then save after every change.
  useEffect(() => {
    let cancelled = false;
    api.loadGame(dateKey, mode).then((saved) => {
      if (cancelled) return;
      dispatch({ type: 'LOAD', state: saved });
      setLoaded(true);
    });
    return () => { cancelled = true; };
  }, [dateKey, mode]);

  useEffect(() => {
    if (loaded) api.saveGame(state);
  }, [loaded, state]);

  const over = state.status !== 'playing';
  const replaying = state.rounds > 1 && !practice; // the whole board goes grey during a replay, so it's clear it doesn't count
  const trying = (state.tries ?? []).length > 0; // Keep trying: the board turns a little grey

  async function logGuess() {
    if (!canLogGuess(state)) return;
    if (alreadyGuessed(state)) {
      // Same row as one already played: say so for a moment, and don't log it.
      setRepeat(true);
      window.clearTimeout(repeatTimer.current);
      repeatTimer.current = window.setTimeout(() => setRepeat(false), ALREADY_PLAYED_MS);
      return;
    }
    const guess = state.current as Ship[];
    const result = await api.submitGuess(state, guess);
    const { albatross: sawAlbatross, lobster: sawLobster, ...scored } = result;
    setLobster(sawLobster ?? null);
    const action: Action = { type: 'GUESS_SCORED', guess, ...scored, carry: carry && state.perSpot };
    setAlbatross(sawAlbatross ?? null);
    if (sawAlbatross !== undefined && sawAlbatross !== null) {
      window.clearTimeout(albatrossTimer.current);
      albatrossTimer.current = window.setTimeout(() => setAlbatross(null), ALBATROSS_MS);
    }
    setSpyNote('');
    dispatch(action);
    if (result.status !== 'playing') {
      setEnding(true);
      // Daily games end straight on the results card (one end screen); Practice has no results card, so it gets the popup.
      endTimer.current = window.setTimeout(finishEnding, END_HOLD_MS + ENDING_MS[result.status === 'won' ? 'won' : 'lost']);
      if (!practice) setOutcome(await api.recordResult(reducer(state, action), today));
    }
  }

  // Hints run out once every ship that isn't in the fleet is greyed out.
  // Ask ahead (asking changes nothing) so the button can grey out the moment the last one is used.
  const [hintsLeft, setHintsLeft] = useState(true);
  useEffect(() => {
    let live = true;
    api.askHint(state).then((ship) => { if (live) setHintsLeft(ship !== null); });
    return () => { live = false; };
  }, [state.ruledOut.length, state.dateKey, state.mode]);

  // The spyglass (Hard, and Practice with totals only): asked ahead, like the hint, so the button shows what it would cost.
  const [spy, setSpy] = useState<SpyglassCheck | null>(null);
  const [spyNote, setSpyNote] = useState('');
  useEffect(() => {
    let live = true;
    api.checkSpyglass(state).then((check) => { if (live) setSpy(check); });
    return () => { live = false; };
  }, [state.guesses.length, state.locked?.join(','), state.status, state.perSpot, state.rounds, state.dateKey, state.mode]);

  async function useSpyglass() {
    if (!spy?.available) return;
    const used = await api.useSpyglass(state, today);
    if (!used) return;
    dispatch({ type: 'SPYGLASS', spot: used.spot, ship: used.ship, cost: used.cost });
    // A note in the fog card. When the last golden one is gone, it also says when more come.
    const left = used.golden ? spy.goldenLeft - 1 : 0;
    const more = spy.nextBoat
      ? `Next golden Spyglass comes with the ${spy.nextBoat.name.toLowerCase()}, in ${spy.nextBoat.days} ${spy.nextBoat.days === 1 ? 'day' : 'days'}.`
      : 'You have every boat, so no more golden ones.';
    setSpyNote(used.golden
      ? `Spyglass: spot ${used.spot + 1} locked in, free. ${left > 0 ? `${left} golden left.` : `That was your last golden Spyglass. ${more}`}`
      : `Spyglass: spot ${used.spot + 1} locked in, +${used.cost} to your score.${practice || state.rounds > 1 ? '' : ` No golden ones left. ${more}`}`);
  }

  const spyglassButton = spy?.allowed && (
    <button
      type="button"
      className={`outline-btn spyglass-btn${spy.golden ? ' spyglass-btn--golden' : ''}`}
      onClick={useSpyglass}
      disabled={!spy.available}
      aria-label={`Spyglass, ${spy.golden ? `golden, free, ${spy.goldenLeft} left` : `adds ${SPYGLASS_COST} to your score`}${spy.available ? '' : ', needs a ship in the right spot first'}`}
    >
      <SpyglassLineIcon />
      Spyglass <small>{spy.golden ? 'free' : `+${SPYGLASS_COST}`}</small>
      {/* How many golden ones are left: a small gold circle on the corner, only while there are any */}
      {spy.golden && <span className="spyglass-btn__count" aria-hidden="true">{spy.goldenLeft}</span>}
    </button>
  );

  async function useHint() {
    if (!hintsLeft) return;
    const ship = await api.askHint(state);
    if (ship === null) return;
    dispatch({ type: 'HINT_GIVEN', ship });
    // Make it noticeable: the ship's button lights up for a moment, and a line says what happened.
    setJustOut(ship);
    window.setTimeout(() => setJustOut(null), 800);
    setSpyNote(`Lookout: no ${SHIP_NAMES[SHIP_KINDS[ship]].toLowerCase()} out there. +1 to your score.`);
  }
  const [justOut, setJustOut] = useState<Ship | null>(null);

  // Ships greyed in the tray: ruled out by ✕ flags (see flaggedOut), plus long-pressed ones; a long press also
  // brings a flag-greyed ship back, without touching the flags. Greying from a flag waits a moment (so tapping
  // through the flags doesn't flicker the tray); coming back is instant.
  const xShips = flaggedOut(state).join(',');
  const [settledX, setSettledX] = useState(xShips);
  useEffect(() => {
    const now = new Set(xShips ? xShips.split(',') : []);
    setSettledX((prev) => (prev ? prev.split(',') : []).filter((x) => now.has(x)).join(',')); // back right away
    const t = window.setTimeout(() => setSettledX(xShips), X_FLAG_GREY_MS);
    return () => window.clearTimeout(t);
  }, [xShips]);
  const keptIn = state.markedIn ?? [];
  const noted = [...new Set([...(settledX ? settledX.split(',').map(Number) : []).filter((x) => !keptIn.includes(x)), ...(state.markedOut ?? [])])];

  // The albatross (or lobster) note: it takes over the fog card for a moment, then drifts back into the fog.
  const albatrossSighting = albatross === null ? null : (
    <>
      {lobster !== null
        ? <Creature kind={state.mode === 'hard' ? 'bluelobster' : 'lobster'} size={0.85} />
        : <Scenery kind="albatross" size={0.85} />}
      {lobster !== null
        ? <p><strong>{lobster > 1 ? 'Another' : 'A'} {state.mode === 'hard' ? 'blue' : 'red'} lobster!</strong> Every ship right, every spot wrong, on your very first guess.{lobster > 1 ? ` That's ${lobster} in your fleet.` : " It's in your fleet now."}</p>
        : albatross === 0
        ? <p><strong>An albatross!</strong> Every ship right, every spot wrong. Practice ones are just for fun.</p>
        : albatross === 1
        ? <p><strong>An albatross!</strong> Every ship right, every spot wrong. It's in your fleet now.</p>
        : <p><strong>Another albatross!</strong> Every ship right, every spot wrong. That's {albatross} in your fleet.</p>}
    </>
  );
  const [notesOpen, setNotesOpen] = useState(false);
  const [notesTipSeen, setNotesTipSeen] = useState(() => loadPrefs().notesTip);
  const anyFlag = Object.keys(state.notes ?? {}).length > 0;
  useEffect(() => {
    if (anyFlag && !notesTipSeen) { setNotesTipSeen(true); savePrefs({ ...loadPrefs(), notesTip: true }); }
  }, [anyFlag, notesTipSeen]);
  // The one-time Notes tip also shows in the fog card, so it doesn't push the buttons down.
  // Quiet view (Fleet → Settings → Descriptions, or after 4 wins) hides it too, without counting it as seen.
  const showNotesTip = !notesTipSeen && descriptionsShown() && !state.perSpot && state.guesses.length > 0 && !over;
  const dismissNotesTip = () => { setNotesTipSeen(true); savePrefs({ ...loadPrefs(), notesTip: true }); };
  // The Lookout / Spyglass note shows in the fog card too (it used to sit under the board and push the buttons down).
  const [lead, ...rest] = spyNote.split(': ');
  const sighting = albatrossSighting ?? (spyNote ? (
    <p>{rest.length ? <><strong>{lead}:</strong> {rest.join(': ')}</> : spyNote}</p>
  ) : showNotesTip ? (
    <p><strong>Tip:</strong> {FLAG_TAP === 'double' ? 'double tap' : 'tap'} a ship in a finished row to raise a note flag.</p>
  ) : null);
  const closeSighting = () => { if (albatross !== null) setAlbatross(null); else if (spyNote) setSpyNote(''); else dismissNotesTip(); };

  // While the finished board holds and the ships leave, any tap or key skips straight to the results.
  useEffect(() => {
    if (!ending) return;
    const skip = () => finishEnding();
    const t = window.setTimeout(() => { window.addEventListener('pointerdown', skip); window.addEventListener('keydown', skip); }, 300);
    return () => { window.clearTimeout(t); window.removeEventListener('pointerdown', skip); window.removeEventListener('keydown', skip); };
  }, [ending]);

  // The fog card glides from where it sat over the board to its place above the results (no jump).
  useLayoutEffect(() => {
    const before = fogTopBefore.current, el = fogLineRef.current;
    fogTopBefore.current = null;
    if (ending || before === null || !el || typeof el.animate !== 'function') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const shift = before - el.getBoundingClientRect().top;
    if (Math.abs(shift) > 1) el.animate([{ transform: `translateY(${shift}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }, [ending]);

  function replay() {
    setEndPopup(false);
    setAskReplay(false);
    setAlbatross(null);
    setSpyNote('');
    setOutcome(null);
    setShowGuesses(false);
    setEnding(false);
    window.clearTimeout(endTimer.current);
    window.clearTimeout(fadeTimer.current); fadeTimer.current = undefined; setFading(false);
    dispatch({ type: 'REPLAY' });
  }

  // Keyboard play (desktop): Y P R G B C place ships, ← → choose a spot, Enter logs a full row,
  // Backspace/Delete clears the chosen spot (or takes the last ship off).
  // Ignored while any popup is open, once the game is over, with Cmd/Ctrl/Alt held, or while typing in a field.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || state.status !== 'playing' || ending) return;
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'TEXTAREA' || target.isContentEditable
        || (target.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'range'].includes((target as HTMLInputElement).type)));
      if (typing) return; // switches and buttons don't count: after tapping one, the letters still play
      if (document.querySelector('[aria-modal="true"], [role="alertdialog"]')) return;
      const key = e.key.toLowerCase();
      const ship = SHIP_KEYS.indexOf(key);
      if (ship !== -1 && ship < MODES[mode].ships) {
        e.preventDefault();
        dispatch({ type: 'PICK_SHIP', ship: ship as Ship, advance: true });
      } else if (e.key === 'Enter') {
        if (!canLogGuess(state)) return;
        e.preventDefault();
        logGuess();
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        dispatch({ type: 'BACKSPACE' });
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        dispatch({ type: 'MOVE_CURSOR', by: e.key === 'ArrowLeft' ? -1 : 1 });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // After a loss: 10 more rows under the old ones. Guesses and note flags stay; the day's result doesn't change.
  function keepTrying() {
    setEndPopup(false);
    setAlbatross(null);
    setSpyNote('');
    setShowGuesses(false);
    setEnding(false);
    window.clearTimeout(endTimer.current);
    window.clearTimeout(fadeTimer.current); fadeTimer.current = undefined; setFading(false);
    dispatch({ type: 'KEEP_TRYING', carry: carry && state.perSpot });
  }

  // Practice: a new random fleet. The feedback toggle carries over.
  function newPractice() {
    setEndPopup(false);
    setOptionsOpen(false);
    setAlbatross(null);
    setSpyNote('');
    setEnding(false);
    window.clearTimeout(endTimer.current);
    window.clearTimeout(fadeTimer.current); fadeTimer.current = undefined; setFading(false);
    dispatch({ type: 'LOAD', state: { ...newGame(newPracticeKey(), mode), perSpot: state.perSpot } });
  }

  async function giveUp() {
    setOptionsOpen(false);
    dispatch({ type: 'GAVE_UP', answer: await api.revealAnswer(state) });
  }

  // Daily games always ask first ("Are you sure?"). Practice never counts, so there it just starts over.
  function tapReplay() {
    if (practice) return replay();
    setAskReplay(true);
  }

  // During a replay, count only this round's guesses.
  const shown = replaying ? state.guesses.length : totalGuesses(state);
  // Score = guesses + hints. Shown with the hints, so it's clear where the extra points came from.
  const scoreLine = (guesses: number) =>
    solvedLine(guesses, state.hintsUsed, state.spyglasses ?? 0, state.spyglassPoints ?? 0, gameScore(guesses, state.hintsUsed, state.spyglassPoints ?? 0));


  // The result popup, after the fleet sails home (win) or shrinks away (loss). Close it to look at the board.
  const closePopup = () => setEndPopup(false);
  // No "Look at the board" button: the ✕ shows the board (Practice), or the results, where "Show my guesses" is one tap away.
  const endModal = endPopup && over && (
    <div className="notes-modal" role="dialog" aria-modal="true" aria-label="Result" onClick={closePopup}>
      <div className={`notes-modal__card end-card end-card--${state.status}`} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="end-card__x" aria-label="Close" onClick={closePopup}>✕</button>
        {/* Practice wins show the creature this score would sight: just the picture, nothing counted.
            Two columns: the animal centered in its own half, the words and the button lined up in the other,
            so every animal (long dolphin, round octopus, tall seal) sits right. */}
        {practice && state.status === 'won' ? (() => {
          // Practice win: "Fleet found!", the animal this score would sight (gently bobbing), and under it a gold
          // pill that says why: the guesses, then one line per kind of help with its icon (so the icons' names
          // are learned along the way), then the score. The pill's space is always the size of the longest
          // version, so the card is the same height every time; the pill grows in the middle of it.
          // Phones: stacked. Wide screens: the animal and pill on the left, the title and button on the right.
          const guesses = state.guesses.length;
          const lookouts = state.hintsUsed;
          const spyCount = state.spyglasses ?? 0;
          const spyPoints = state.spyglassPoints ?? 0;
          const points = gameScore(guesses, lookouts, spyPoints);
          const helped = lookouts > 0 || spyCount > 0;
          const kind = (CREATURE_LADDER.find((c) => c.score === Math.min(points, 8)) ?? CREATURE_LADDER[0]).kind;
          return (
            <div className="win-card">
              <h2 className="win-card__title">Fleet found!</h2>
              <div className="win-card__sight">
                <span className="win-card__animal"><Creature kind={kind} size={2.1} /></span>
                <div className="win-card__pill-space">
                  <div className="win-card__pill">
                    <strong>Solved in {guesses}</strong>
                    {lookouts > 0 && <span className="win-card__help"><BinocularsIcon /> {lookouts} {lookouts === 1 ? 'Lookout' : 'Lookouts'} <b>+{lookouts}</b></span>}
                    {spyCount > 0 && <span className="win-card__help"><SpyglassLineIcon /> {spyCount} {spyCount === 1 ? 'Spyglass' : 'Spyglasses'} <b>+{spyPoints}</b></span>}
                    {helped && <span className="win-card__score">Score {points}</span>}
                  </div>
                </div>
              </div>
              <button type="button" className="primary-btn primary-btn--small win-card__btn" onClick={() => { closePopup(); newPractice(); }}>New game</button>
            </div>
          );
        })() : (
          <>
            <h2>{state.status === 'won' ? (replaying ? 'Replay solved!' : 'Fleet found!') : 'The fleet slipped away'}</h2>
            <p>{state.status === 'won' ? scoreLine(practice ? state.guesses.length : shown) : state.revealed ? 'Out of guesses. This one got away.' : 'Out of guesses. The fleet is still lost in the fog. Keep trying adds 10 more rows.'}</p>
          </>
        )}
        {!(practice && state.status === 'won') && <div className="end-card__buttons">
          {state.status === 'lost' && !state.revealed ? (
            <>
              <button type="button" className="primary-btn primary-btn--small" onClick={keepTrying}>Keep trying</button>
              <button type="button" className="outline-btn" onClick={() => { closePopup(); dispatch({ type: 'REVEAL' }); }}>Reveal the fleet</button>
              {practice && <button type="button" className="outline-btn" onClick={() => { closePopup(); newPractice(); }}>New game</button>}
            </>
          ) : practice ? (
            <button type="button" className="primary-btn primary-btn--small" onClick={() => { closePopup(); newPractice(); }}>New game</button>
          ) : (
            <button type="button" className="primary-btn primary-btn--small" onClick={closePopup}>See the day's results</button>
          )}
        </div>}
      </div>
    </div>
  );

  const replayConfirm = askReplay && (
    <div className="confirm" role="alertdialog" aria-label="Replay this puzzle?">
      <p><strong>Are you sure?</strong> Only the first game will count.</p>
      <div className="confirm__buttons">
        <button type="button" className="outline-btn" onClick={() => setAskReplay(false)}>Back</button>
        <button type="button" className="primary-btn primary-btn--small" onClick={replay}>Replay</button>
      </div>
    </div>
  );

  // The game's main button: Log guess while playing; in Practice, Keep trying / New game once it's over.
  // Drawn twice: above the board on wide screens ('top'), and in the phone dock ('dock'). CSS shows one of them.
  const mainButton = (where: 'top' | 'dock') => {
    const cls = `primary-btn main-btn main-btn--${where}`;
    if (ending) return <button type="button" className={`${cls} actions--holding`} aria-hidden="true" tabIndex={-1}>Log guess</button>;
    if (practice && state.status === 'lost' && !state.revealed) return <button type="button" className={cls} onClick={keepTrying}>Keep trying · 10 more rows</button>;
    if (practice && over) {
      return (
        <button type="button" className={cls} onClick={newPractice}>
          {state.status === 'won' ? `Solved in ${state.guesses.length}! · New game` : 'New game'}
        </button>
      );
    }
    return (
      <button type="button" className={`${cls}${repeat ? ' primary-btn--repeat' : ''}`} onClick={logGuess} disabled={!canLogGuess(state)}>
        {!repeat && <CheckIcon />}
        <span>{repeat ? 'Already played' : 'Log guess'}</span>
      </button>
    );
  };

  // Phones: one dock at the bottom of the screen, above the ship buttons, so everything a thumb needs is in reach.
  // Left to right: Options, Lookout, Spyglass, then the main button. Wide screens hide it (the usual buttons show).
  const dockBar = (
    <div className={`dock__bar${ending ? ' actions--holding' : ''}`} aria-hidden={ending || undefined}>
      <button type="button" className="dock-hint" onClick={() => setOptionsOpen(true)} aria-label="Game options"><DotsIcon /></button>
      {!over && (
        <button type="button" className="dock-hint" onClick={useHint} disabled={!hintsLeft} aria-label={hintsLeft ? 'Lookout, adds 1 to your score' : 'No lookouts left'}>
          <BinocularsIcon /><small>{hintsLeft ? '+1' : '0 left'}</small>
        </button>
      )}
      {!over && spy?.allowed && (
        <button type="button" className={`dock-hint${spy.golden ? ' dock-hint--golden' : ''}`} onClick={useSpyglass} disabled={!spy.available}
          aria-label={`Spyglass, ${spy.golden ? `golden, free, ${spy.goldenLeft} left` : `adds ${SPYGLASS_COST} to your score`}${spy.available ? '' : ', needs a ship in the right spot first'}`}>
          <SpyglassLineIcon /><small>{spy.golden ? 'free' : `+${SPYGLASS_COST}`}</small>
          {spy.golden && <span className="spyglass-btn__count" aria-hidden="true">{spy.goldenLeft}</span>}
        </button>
      )}
      {practice && state.status === 'lost' && !state.revealed && (
        <button type="button" className="dock-hint dock-hint--text" onClick={() => dispatch({ type: 'REVEAL' })}>Reveal</button>
      )}
      {mainButton('dock')}
    </div>
  );

  // Game options: the actions that end or restart a game, kept behind one deliberate tap. It slides up from the
  // bottom; Resume, tapping outside or Escape closes it. Every choice in it ends this game, so they're all red,
  // and opening the panel is the only "are you sure?".
  useEffect(() => {
    if (!optionsOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOptionsOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [optionsOpen]);
  const optionsPanel = (items: { label: string; note: string; go: () => void }[]) => optionsOpen && (
    <div className="options" role="dialog" aria-modal="true" aria-label="Game options" onClick={() => setOptionsOpen(false)}>
      <div className="options__panel" onClick={(e) => e.stopPropagation()}>
        <h2>Game options</h2>
        <button type="button" className="primary-btn options__resume" onClick={() => setOptionsOpen(false)} autoFocus>Resume</button>
        {items.map((it) => (
          <button key={it.label} type="button" className="options__item" onClick={() => { setOptionsOpen(false); it.go(); }}>
            <strong>{it.label}</strong><span>{it.note}</span>
          </button>
        ))}
      </div>
    </div>
  );

  // The legend matches how feedback is drawn right now.
  // The legend sits between the fog card and Log guess (so the board lines up with the ship tray), with the
  // score so far beside it: every guess, Lookout and paid Spyglass
  // adds to it as you go, so you see what a hint costs before the end.
  const scoreSoFar = gameScore(totalGuesses(state), state.hintsUsed, state.spyglassPoints ?? 0);
  // Tap the score: what it's made of, e.g. "3 guesses + 1 Lookout + 2 Spyglass = 6". Any tap closes it.
  const [scoreOpen, setScoreOpen] = useState(false);
  useEffect(() => {
    if (!scoreOpen) return;
    const close = () => setScoreOpen(false);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [scoreOpen]);
  const guessCount = totalGuesses(state);
  const spyPoints = state.spyglassPoints ?? 0;
  const scoreParts = [
    `${guessCount} ${guessCount === 1 ? 'guess' : 'guesses'}`,
    state.hintsUsed ? `${state.hintsUsed} ${state.hintsUsed === 1 ? 'Lookout' : 'Lookouts'}` : '',
    spyPoints ? `${spyPoints} for ${spyPoints > 2 ? 'Spyglasses' : 'a Spyglass'}` : '',
  ].filter(Boolean);
  const scoreBreakdown = scoreParts.length > 1 ? `${scoreParts.join(' + ')} = ${scoreSoFar}` : `${scoreParts[0]} so far. Lookouts add 1, paid Spyglasses add 2.`;
  // The score tile. Daily games on phones show a small copy of it beside the fog card ('fog'); CSS shows one.
  const scoreTile = (where: 'main' | 'fog') => (
    <div className={`legend__score-wrap legend__score-wrap--${where}`}>
      <button type="button" className="legend__score" onClick={(e) => { e.stopPropagation(); setScoreOpen((o) => !o); }} aria-expanded={scoreOpen} aria-label={`Score ${scoreSoFar}. Tap for the breakdown.`}>
        <small>Score</small><strong aria-live={where === 'main' ? 'polite' : undefined}>{scoreSoFar}</strong>
      </button>
      {scoreOpen && <p className="legend__breakdown" role="status">{scoreBreakdown}</p>}
    </div>
  );

  const legend = (
    <div className="legend legend--top">
      <div className="legend__keys">
        <LegendKeys perSpot={!!state.perSpot} />
        <button type="button" className="legend__notes" onClick={() => setNotesOpen(true)}>Notes ⓘ</button>
      </div>
      {/* Stays after the game ends, showing the final score (in Practice too) */}
      {scoreTile('main')}
    </div>
  );

  // Note flags. The popup explains them; a one-time tip (Hard and totals-only Practice, where notes help most)
  // shows once a row is logged, until the first flag goes up.
  const notesModal = notesOpen && (
    <div className="notes-modal" role="dialog" aria-modal="true" aria-label="Notes" onClick={() => setNotesOpen(false)}>
      <div className="notes-modal__card" onClick={(e) => e.stopPropagation()}>
        <h2>Notes</h2>
        <p>Keep track of what you've worked out: {FLAG_TAP === 'double' ? 'double tap' : 'tap'} any ship in a finished row to raise a flag, and again to change it.</p>
        <ul className="notes-modal__key">
          <li><NoteFlag kind="exact" /> Sure it's right, right here</li>
          <li><NoteFlag kind="near" /> In the fleet, but somewhere else</li>
          <li><NoteFlag kind="no" /> Not in the fleet</li>
          <li><span style={{ width: 20 }} /> {FLAG_TAP === 'double' ? 'Double tap' : 'Tap'} once more to take the flag down</li>
        </ul>
        <p>A ✕ also greys that ship out in the ship panel. You can grey one out (or back in) yourself too: press and hold its button.</p>
        <p>These are just your notes: the game never checks them, so use them however you like.</p>
        <button type="button" className="primary-btn primary-btn--small" onClick={() => setNotesOpen(false)}>Got it</button>
      </div>
    </div>
  );
  // Carry right-spot ships into the next row (Easy, and Practice with marks under each ship).
  // Lives at the very bottom: set-and-forget, found later by people who want it off.
  // Shown while playing; during the end banner it stays (hidden by actions--holding) so the page keeps its height.
  // Practice keeps its place (invisible) once the game is over, so the page doesn't shrink and jump.
  const carryToggle = state.perSpot && (!over || ending || practice) && (
    <label className="carry-toggle">
      <input type="checkbox" checked={carry} onChange={() => { setCarry(!carry); savePrefs({ ...loadPrefs(), carry: !carry }); }} />
      <span className="carry-toggle__switch" aria-hidden="true" />
      Keep ships that are in the right spot for the next row
    </label>
  );

  return (
    <main className={`screen game game--${mode}${testGame ? ' is-test' : ''}${replaying ? ' is-replay' : ''}${fading ? ' is-fading' : ''}${trying ? ' is-trying' : ''}`}>
      {endModal}
      {/* The top bar is App's now: one bar, drawn once, the same on every screen. */}

      <div className="segmented" role="group" aria-label="Difficulty">
        {MODE_LIST.map((m) => (
          <button key={m} type="button" className={m === mode ? 'is-on' : undefined} aria-pressed={m === mode} onClick={() => onMode(m)}>
            {MODES[m].label} · {MODES[m].slots}
          </button>
        ))}
        <button type="button" className={practice ? 'is-on' : undefined} aria-pressed={practice} onClick={() => onMode(loadPrefs().practice)}>
          Practice
        </button>
      </div>

      {/* One line saying how this mode's feedback works. In Practice it holds the Feedback choice instead,
          up here so it never moves when the board below changes size. */}
      {practice ? (
        // Phones: both Practice choices share one row, the same height as the daily games' mode line,
        // so the key, fog and board sit at the same height in every mode. (Wide screens: unchanged.)
        <div className="practice-switches">
        <div className="feedback-toggle feedback-toggle--top" role="group" aria-label="Feedback">
          <span>Feedback</span>
          <button type="button" className={state.perSpot ? 'is-on' : undefined} aria-pressed={state.perSpot} onClick={() => dispatch({ type: 'SET_PER_SPOT', perSpot: true })}>Under each ship</button>
          <button type="button" className={!state.perSpot ? 'is-on' : undefined} aria-pressed={!state.perSpot} onClick={() => dispatch({ type: 'SET_PER_SPOT', perSpot: false })}>Totals only</button>
        </div>
        {/* Phones: Practice's size choice sits up here, so the fog card can sit right over the board as in the daily games. */}
        <div className="size-switch" role="group" aria-label="Practice size">
          <button type="button" className={mode === 'practice-easy' ? 'is-on' : undefined} aria-pressed={mode === 'practice-easy'} onClick={() => openPractice('practice-easy')}>Bay · {MODES['practice-easy'].slots}</button>
          <button type="button" className={mode === 'practice-hard' ? 'is-on' : undefined} aria-pressed={mode === 'practice-hard'} onClick={() => openPractice('practice-hard')}>Open Sea · {MODES['practice-hard'].slots}</button>
        </div>
        </div>
      ) : (
        <p className="mode-line">
          {mode === 'easy'
            ? 'Bay (easy): an anchor under each ship tells you about that ship. Ships can repeat.'
            : 'Open Sea (hard): the anchors at the end of each row count how many are right. Ships can repeat.'}
        </p>
      )}


      {/* Practice puts its two sizes beside the fog card, so the board starts at the same height as in the daily games. */}
      {practice ? (
        <div className={`fog-row${state.perSpot ? ' fog-row--spots' : ''}`} role="group" aria-label="Practice size">
          {scoreTile('fog')}
          <button type="button" className={`size-side${mode === 'practice-easy' ? ' is-on' : ''}`} aria-pressed={mode === 'practice-easy'} onClick={() => openPractice('practice-easy')}>
            <span>Bay</span><small>{MODES['practice-easy'].slots} ships</small>
          </button>
          <FogCard state={state} boatSize={BOAT_SIZE[mode]} sighting={sighting} onSightingTap={closeSighting} />
          <button type="button" className={`size-side${mode === 'practice-hard' ? ' is-on' : ''}`} aria-pressed={mode === 'practice-hard'} onClick={() => openPractice('practice-hard')}>
            <span>Open Sea</span><small>{MODES['practice-hard'].slots} ships</small>
          </button>
        </div>
      ) : (
        // Phones: while playing, the fog sits right over the board, its ghost ships lined up over the ship
        // columns, with a small score tile above the row numbers. Wide screens: just the fog card, as before.
        <div ref={fogLineRef} className={`fog-line${over && !ending ? '' : ' fog-line--play'}${state.perSpot ? '' : ' fog-line--totals'}`}>
          {!(over && !ending) && scoreTile('fog')}
          <FogCard state={state} boatSize={BOAT_SIZE[mode]} sighting={sighting} onSightingTap={closeSighting} />
        </div>
      )}

      {practice ? (
        <>
          {legend}
          {mainButton('top')}

          {/* Phones: the ships sit pinned to the bottom of the screen. Wide screens: a column beside the board. */}
          <div className="play-area play-area--practice">
            <div className="play-area__board">
              <Board state={state} boatSize={BOAT_SIZE[mode]} onTapSlot={(slot) => dispatch({ type: 'TAP_SLOT', slot })} onMoveShip={(from, to) => dispatch({ type: 'MOVE_SHIP', from, to })} onNote={(row, spot) => dispatch({ type: 'NOTE', row, spot })} lastRow={ending ? state.status : undefined} onClearRow={() => dispatch({ type: 'CLEAR_ROW' })} practice={practice} />
              {notesModal}
            {/* The buttons sit right under the board (on a wide screen too, not under the ship tray). */}
            {/* While the win/loss banner shows, the buttons stay in place but hidden: removing them made the
                page shorter, and the browser jumped the board down to fill the gap. */}
            {(
              <div className={`actions${ending ? ' actions--holding' : ''}`} aria-hidden={ending || undefined}>
                <div className="actions__left">
                  {!over && (
                    <button type="button" className="outline-btn" onClick={useHint} disabled={!hintsLeft}>
                      {!hintsLeft ? 'No lookouts left' : <><BinocularsIcon />Lookout <small>+1</small></>}
                    </button>
                  )}
                  {!over && spyglassButton}
                  {state.status === 'lost' && !state.revealed && (
                    <button type="button" className="outline-btn" onClick={() => dispatch({ type: 'REVEAL' })}>Reveal the fleet</button>
                  )}
                </div>
                <button type="button" className="outline-btn options-btn" onClick={() => setOptionsOpen(true)} aria-label="Game options"><DotsIcon /></button>
                {optionsPanel([
                  { label: 'Replay', note: 'Clear the board and start this fleet again. Your guesses so far still count in your score.', go: tapReplay },
                  ...(state.status !== 'won' && !(over && state.revealed) ? [{ label: 'New game', note: 'A brand-new fleet to find.', go: newPractice }] : []),
                  ...(!over ? [{ label: 'Give up', note: 'Lift the fog and show the fleet.', go: giveUp }] : []),
                ])}
              </div>
            )}
            <div className={ending ? 'actions--holding' : over ? 'is-gone' : undefined} aria-hidden={ending || over || undefined}>{carryToggle}</div>
            </div>
            <div className="dock">
              {dockBar}
              {/* Phones, once a Practice game is over: the ship buttons make way for where to go next. */}
              {over && !ending && (
                <div className="dock__next" role="group" aria-label="Keep playing">
                  <button type="button" className="dock-next" onClick={() => onPlayDay(today, 'easy')}><ButtonIcon><WavesShape /></ButtonIcon>Today's Bay</button>
                  <button type="button" className="dock-next" onClick={onOpenLog}><ButtonIcon><BookShape /></ButtonIcon>Harbor log</button>
                  <button type="button" className="dock-next" onClick={() => onOpenFleet()}><ButtonIcon><LighthouseShape /></ButtonIcon>Your fleet</button>
                </div>
              )}
              <div className={over && !ending ? 'dock__ships dock__ships--done' : 'dock__ships'}>
                <ShipPicker ships={MODES[mode].ships} ruledOut={state.ruledOut} disabled={over} onPick={(ship) => dispatch({ type: 'PICK_SHIP', ship })}
                  noted={noted} onToggleNoted={(ship) => dispatch({ type: 'TOGGLE_OUT', ship, greyed: noted.includes(ship) })} justOut={justOut} />
              </div>
            </div>
          </div>

          {/* After a Practice game: the same "Keep playing" row as the day's results, in the same order. */}
          {over && !ending && (
            <section className="day-panel day-panel--still practice-next" aria-label="Keep playing">
              <div className="day-panel__group">
                <h3 className="day-panel__label">Keep playing</h3>
                <div className="day-panel__row">
                  <button type="button" className="outline-btn with-icon" onClick={() => onPlayDay(today, 'easy')}><ButtonIcon><WavesShape /></ButtonIcon>Today's Bay</button>
                  <button type="button" className="outline-btn with-icon" onClick={onOpenLog}><ButtonIcon><BookShape /></ButtonIcon>Harbor log</button>
                  <button type="button" className="outline-btn with-icon" onClick={() => onOpenFleet()}><ButtonIcon><LighthouseShape /></ButtonIcon>Your fleet</button>
                </div>
              </div>
            </section>
          )}
        </>
      ) : over && !ending ? (
        <>
          {showGuesses ? (
            <section className="board-final" aria-label="Finished board">
              <button type="button" className="outline-btn" onClick={() => { setAskReplay(false); setShowGuesses(false); }}>Back to the day's results</button>
              <p className="board-final__tag">Finished board · {state.status === 'won' ? 'solved' : 'slipped away'} · can't be changed</p>
              <Board state={state} boatSize={BOAT_SIZE[mode]} onTapSlot={() => {}} />
              {legend}
              {notesModal}
            </section>
          ) : (
            <>
              <DayPanel state={state} outcome={outcome} today={today} still={overAtOpen && outcome === null} onMode={onMode} onOpenLog={onOpenLog} onOpenFleet={onOpenFleet}
                onReveal={() => dispatch({ type: 'REVEAL' })} onKeepTrying={keepTrying} onPlayDay={onPlayDay}
                onShowGuesses={() => { setAskReplay(false); setShowGuesses(true); }} />
            </>
          )}
          {/* On the finished board the bottom button just goes back (left); Replay lives on the day's results,
              on the right, where Options sits during a game. */}
          <div className="actions">
            {!showGuesses && replayConfirm}
            <div className={`actions__left${showGuesses ? '' : ' actions__left--end'}`}>
              {showGuesses
                ? <button type="button" className="outline-btn" onClick={() => setShowGuesses(false)}>Back</button>
                : <button type="button" className="outline-btn replay-btn" onClick={tapReplay}>Replay</button>}
            </div>
          </div>
        </>
      ) : (
        <>
          {legend}
          {mainButton('top')}

          {testGame && <p className="test-tag">Test game: the answer is all junks</p>}
          {/* Phones: the ships sit pinned to the bottom of the screen. Wide screens: a column beside the board. */}
          <div className="play-area">
            <div className="play-area__board">
              <Board state={state} boatSize={BOAT_SIZE[mode]} onTapSlot={(slot) => dispatch({ type: 'TAP_SLOT', slot })} onMoveShip={(from, to) => dispatch({ type: 'MOVE_SHIP', from, to })} onNote={(row, spot) => dispatch({ type: 'NOTE', row, spot })} lastRow={ending ? state.status : undefined} onClearRow={() => dispatch({ type: 'CLEAR_ROW' })} practice={practice} />
              {notesModal}
            {/* The buttons sit right under the board (on a wide screen too, not under the ship tray). */}
            {/* While the win/loss banner shows, the buttons stay in place but hidden: removing them made the
                page shorter, and the browser jumped the board down to fill the gap. */}
            {(
              <div className={`actions${ending ? ' actions--holding' : ''}`} aria-hidden={ending || undefined}>
                {replayConfirm}
                <div className="actions__left">
                  <button type="button" className="outline-btn" onClick={useHint} disabled={!hintsLeft}>
                    {!hintsLeft ? 'No lookouts left' : <><BinocularsIcon />Lookout <small>+1</small></>}
                  </button>
                  {spyglassButton}
                </div>
                <button type="button" className="outline-btn options-btn" onClick={() => setOptionsOpen(true)} aria-label="Game options"><DotsIcon /></button>
                {optionsPanel([
                  { label: 'Replay', note: "Clear the board and start today's fleet again. Your guesses so far still count in your score.", go: tapReplay },
                ])}
              </div>
            )}
            <div className={ending ? 'actions--holding' : undefined} aria-hidden={ending || undefined}>{carryToggle}</div>
            </div>
            <div className="dock">
              {dockBar}
              <ShipPicker ships={MODES[mode].ships} ruledOut={state.ruledOut} disabled={over} onPick={(ship) => dispatch({ type: 'PICK_SHIP', ship })}
                noted={noted} onToggleNoted={(ship) => dispatch({ type: 'TOGGLE_OUT', ship, greyed: noted.includes(ship) })} justOut={justOut} />
            </div>
          </div>

        </>
      )}
    </main>
  );
}
