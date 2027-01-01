// The game screen, for the Bay, the Open Sea and Practice. This file holds what happens when (logging a guess,
// Replay, Keep trying, New game) and the page order; the pieces live next to it (board/, tray/, dialogs/,
// results/) and the moving parts in hooks/ (saving, the end of a game, the fog's notes, the helpers, the keys).
// When a daily game is over, the day's results take the board's place; the finished board is one tap away
// ("Show my guesses"). Practice keeps its board when it ends.
import { useEffect, useRef, useState } from 'react';
import { AlbatrossFlight } from './board/AlbatrossFlight';
import { FogAnimal, FogAnimalLine } from './board/FogAnimal';
import { LobsterClimb } from './board/LobsterClimb';
import { api, newPracticeKey } from '../../data/api';
import { loadPrefs, savePrefs } from '../../data/prefs';
import { Board } from './board/Board';
import { ResultsPanel } from './results/ResultsPanel';
import { FogCard } from './FogCard';
import { WavesShape } from '../../art/icons';
import { ShipPicker } from './tray/ShipPicker';
import { MODES, NOON_ON, atNoon, baseOf, currentNoonDay, isCurrentBoard, isNoon, isPractice } from '../../rules/game';
import { alreadyGuessed, canLogGuess, newGame, reducer, setupOf, slotsOf, totalGuesses } from '../../rules/reducer';
import { canReview, type ReviewBoard } from '../../rules/review';
import { anyHints, hintsAt, hintsInAll } from '../../rules/hintCount';
import type { PracticeSetup } from '../../rules/practice';
import type { Action } from '../../rules/reducer';
import { testGame } from '../../dev/flags';
import { ModeSwitch } from './ModeSwitch';
import { BoardSwitch } from './BoardSwitch';
import { PracticeSwitches } from './PracticeSwitches';
import { Legend } from './Legend';
import { ScoreTile } from './ScoreTile';
import { CarryToggle } from './CarryToggle';
import { Tray } from './tray/Tray';
import { TrayTools } from './tray/TrayTools';
import { MainButton } from './tray/MainButton';
import { EndDialog } from './dialogs/EndDialog';
import { NotesDialog } from './dialogs/NotesDialog';
import { OptionsDialog } from './dialogs/OptionsDialog';
import { ReplayConfirm } from './dialogs/ReplayConfirm';
import { KeepPlaying } from '../../game-pieces/KeepPlaying';
import { useSavedGame } from './hooks/useSavedGame';
import { useEndSequence } from './hooks/useEndSequence';
import { useFogNotes } from './hooks/useFogNotes';
import { useHelpers } from './hooks/useHelpers';
import { useFlagFill } from './hooks/useFlagFill';
import { MentorPanel } from './mentor/MentorPanel';
import { MentorButton } from './mentor/MentorButton';
import { useMentor } from './mentor/useMentor';
import type { MentorPrefs } from '../../model/settings';
import { PosterScene } from './PosterScene';
import { shownLook } from '../../data/look';
import { usePrefs } from '../../data/usePrefs';
import { useGreyedShips } from './hooks/useGreyedShips';
import { useGameKeys } from './hooks/useGameKeys';
import { gameHeading, rowNote } from './gameWords';
import type { DailyMode, Mode, Ship } from '../../model/ids';
import type { GameState } from '../../model/game';
import type { Outcome } from '../../model/views';
import { Description } from '../../game-pieces/Description';
import { useDialogOpen } from '../../ui/Dialog';
import { cx } from '../../ui/cx';

// Boats shrink a little as rows get longer.
// How big the ships are drawn, by how many spots the board has (more spots, smaller ships).
const BOAT_SIZE: Record<number, number> = { 4: 1.25, 5: 0.95, 6: 0.85, 7: 0.75, 8: 0.68 };
const boatSizeOf = (state: GameState) => BOAT_SIZE[slotsOf(state)] ?? BOAT_SIZE[5];
// How long "Already played" stays on the Log guess button.
const ALREADY_PLAYED_MS = 2000;

type Props = {
  dateKey: string;  // the puzzle being played
  today: string;
  mode: Mode;
  onMode: (mode: Mode) => void;
  onOpenLog: () => void;
  onOpenFleet: (focus?: string) => void;
  onPlayDay: (dateKey: string, mode: DailyMode) => void;
  onReview: (board: ReviewBoard) => void; // Review with the pilot, from the results
};

// App gives this component a `key` of date + mode, so it starts fresh whenever either changes.
export function GameScreen({ dateKey, today, mode, onMode, onOpenLog, onOpenFleet, onPlayDay, onReview }: Props) {
  const practice = isPractice(mode);
  const { state, dispatch, overAtOpen } = useSavedGame(dateKey, mode);
  const end = useEndSequence(practice);
  const fog = useFogNotes(state, state.status !== 'playing');
  const helpers = useHelpers(state, today, practice, dispatch, fog.say);
  const flagTap = useFlagFill(dispatch);
  const prefs = usePrefs();
  const poster = shownLook(prefs.look) === 'poster'; // the Poster look's sunset scene under the switches
  const noted = useGreyedShips(state);
  // Morning / Noon. From the current board, go to the other kind's current board (before noon, the current noon board
  // is yesterday's: it lasts 24 hours). From a past day, the same day's other board.
  function switchBoard(noon: boolean) {
    const next = atNoon(baseOf(mode as DailyMode), noon);
    if (isCurrentBoard(dateKey, mode, today)) onPlayDay(noon ? currentNoonDay(today) : today, next);
    else onMode(next);
  }

  const [outcome, setOutcome] = useState<Outcome | null>(null); // what a finished daily game earned
  const [askReplay, setAskReplay] = useState(false);            // "Are you sure?" before a daily Replay
  const [showGuesses, setShowGuesses] = useState(false);        // the finished board, in place of the results
  const [repeat, setRepeat] = useState(false);                  // true while "Already played" shows
  const repeatTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(repeatTimer.current), []);
  const [optionsOpen, setOptionsOpen] = useState(false);        // Game options (Replay, New game, Give up)
  const [notesOpen, setNotesOpen] = useState(false);
  const [carry, setCarry] = useState(() => loadPrefs().carry);  // keep right-spot ships for the next row

  const over = state.status !== 'playing';
  // Practice's Mentor (docs/MENTOR-PLAN.md): with totals only. While a Mentor game is under way its panel takes the
  // setup's place (Game setup brings the setup back); the finished board keeps its counts and marks.
  const mentorAllowed = practice && !state.perSpot;
  const mentorOn = mentorAllowed && prefs.mentor.on;
  const [setupShown, setSetupShown] = useState(false);
  // The panel comes back with a new game and with each logged row.
  useEffect(() => setSetupShown(false), [state.dateKey, state.guesses.length]);
  const mentorPanel = mentorOn && state.guesses.length > 0 && !over && !setupShown;
  const saveMentor = (next: MentorPrefs) => savePrefs({ ...loadPrefs(), mentor: next });
  // Mentor on with a row logged: this game keeps no find, for good (rules/reducer.ts MENTOR_USED).
  useEffect(() => {
    if (mentorOn && state.guesses.length > 0 && !over && !state.mentored) dispatch({ type: 'MENTOR_USED' });
  }, [mentorOn, state.guesses.length, over, state.mentored]);
  const mentor = useMentor(state, mentorOn);
  const mentorBoard = mentor ? { rows: mentor.rows, show: prefs.mentor } : null;
  // A pick fills the row being built; tapping the same pick again puts back the row from before it.
  const [beforePick, setBeforePick] = useState<(Ship | null)[] | null>(null);
  const activePick = (['steady', 'knuth'] as const).find((h) => {
    const pick = mentor?.picks[h]?.guess;
    return pick && pick.every((ship, i) => ship === state.current[i]);
  }) ?? null;
  const onPick = (helper: 'steady' | 'knuth') => {
    const pick = mentor?.picks[helper];
    if (!pick) return;
    if (activePick === helper) { dispatch({ type: 'FILL_ROW', row: beforePick ?? state.current.map(() => null) }); return; }
    if (!activePick) setBeforePick(state.current);
    dispatch({ type: 'FILL_ROW', row: pick.guess });
  };
  const replaying = state.rounds > 1 && !practice; // the whole board goes grey during a replay, so it's clear it doesn't count
  const trying = (state.tries ?? []).length > 0;  // Keep trying: the board turns a little grey


  // A guess is on its way to be scored: a second tap (or Enter plus a tap) in that moment is ignored,
  // so the same row is never logged twice.
  const logging = useRef(false);
  async function logGuess() {
    if (logging.current || !canLogGuess(state)) return;
    if (alreadyGuessed(state)) {
      // Same row as one already played: say so for a moment, and don't log it.
      setRepeat(true);
      window.clearTimeout(repeatTimer.current);
      repeatTimer.current = window.setTimeout(() => setRepeat(false), ALREADY_PLAYED_MS);
      return;
    }
    const guess = state.current as Ship[];
    logging.current = true;
    try { await scoreGuess(guess); } finally { logging.current = false; }
  }
  async function scoreGuess(guess: Ship[]) {
    const result = await api.submitGuess(state, guess);
    const { albatross, lobster, ...scored } = result;
    const action: Action = { type: 'GUESS_SCORED', guess, ...scored, carry: carry && state.perSpot, flagFill: loadPrefs().flagFill };
    fog.sawAlbatross(albatross, lobster);
    fog.say('');
    const finished = reducer(state, action);
    // A practice win's animal goes in the practice chest before the board changes, so the chest has it when it's drawn.
    if (practice && result.status === 'won') await api.recordResult(finished, today);
    dispatch(action);
    if (result.status !== 'playing') {
      // Daily games end straight on the results; Practice has no results, so it gets the pop-up.
      end.start(result.status);
      if (!practice) setOutcome(await api.recordResult(finished, today));
    }
  }
  const dialogOpen = useDialogOpen(); // any pop-up, here or the app's (the welcome card)
  useGameKeys(state, mode, end.ending || dialogOpen || askReplay, dispatch, logGuess);

  // Back to a game in progress: no pop-up, no note, no timers left running.
  function backToPlay() {
    end.reset();
    fog.clear();
    setShowGuesses(false);
  }
  function replay() {
    backToPlay();
    setAskReplay(false);
    setOutcome(null);
    dispatch({ type: 'REPLAY' });
  }
  // After a loss: 10 more rows under the old ones. Guesses and note flags stay; the day's result doesn't change.
  function keepTrying() {
    backToPlay();
    dispatch({ type: 'KEEP_TRYING', carry: carry && state.perSpot });
  }
  // Practice: a new random fleet. setup: its marks and spots (the picker); left out, the same as this game's.
  function newPractice(setup: PracticeSetup = setupOf(state)) {
    backToPlay();
    setOptionsOpen(false);
    dispatch({ type: 'LOAD', state: newGame(newPracticeKey(), mode, [], setup) });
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
  const { ending, fading } = end;

  // The board and tray are on screen while playing, during the end banner, and always in Practice.
  // Once a daily game is over, the day's results take their place.
  const showPlay = practice || !over || ending;
  const optionItems = practice ? [
    { label: 'Replay', note: 'Clear the board and start this fleet again. Your guesses so far still count in your score.', go: tapReplay },
    ...(state.status !== 'won' && !(over && state.revealed) ? [{ label: 'New game', note: 'A brand-new fleet to find.', go: () => newPractice() }] : []),
    ...(!over ? [{ label: 'Give up', note: 'Lift the fog and show the fleet.', go: giveUp }] : []),
  ] : [
    { label: 'Replay', note: "Clear the board and start today's fleet again. Your guesses so far still count in your score.", go: tapReplay },
  ];

  // Top to bottom, in the order it's seen: mode switch, the mode's line (or Practice's choices), the key, the fog
  // with the score, then the play area: the board, and the tray (tools, ships, Log guess).
  const replayAsk = askReplay && <ReplayConfirm onBack={() => setAskReplay(false)} onReplay={replay} />;
  const mainButton = ending ? <MainButton kind="holding" />
    : practice && state.status === 'lost' && !state.revealed ? <MainButton kind="keep-trying" onKeepTrying={keepTrying} />
    : practice && over ? <MainButton kind="new-game" solvedIn={state.status === 'won' ? state.guesses.length : null} onNewGame={() => newPractice()} />
    : <MainButton kind="log" canLog={canLogGuess(state)} repeat={repeat} onLog={logGuess} />;
  // Carry correct ships to the next row: only where marks sit under each ship.
  // It keeps its place (hidden) during the end banner, and in Practice once the game is over, so nothing jumps.
  const carryShown = state.perSpot && (!over || ending || practice);
  const carryHeld = ending || (practice && over);
  // The finished board: its hints at the end of each row (when it used any), and a way into the review.
  const finishedHints = showGuesses && anyHints(hintsInAll(state)) ? state.guesses.map((_, row) => hintsAt(state, row)) : null;
  const reviewMode = showGuesses && canReview(state.mode) ? state.mode : null;

  return (
    <main data-spots={slotsOf(state)} className={cx('screen', 'game', `game--${mode}`, !state.perSpot && 'game--totals', testGame && 'is-test', replaying && 'is-replay', fading && 'is-fading', trying && 'is-trying')}>
      {end.endPopup && over && (
        <EndDialog state={state} practice={practice} replaying={replaying} shown={shown} onClose={end.closePopup}
          onNewGame={() => newPractice()} onKeepTrying={keepTrying} onReveal={() => dispatch({ type: 'REVEAL' })} />
      )}
      <h2 className="visually-hidden">{gameHeading(state, today)}</h2>
      <p className="visually-hidden" role="status">{rowNote(state)}</p>

      {/* The head of the game: which game, how its marks work, and the key to them. */}
      <div className={cx('game__head', NOON_ON && 'game__head--noon')}>
        <ModeSwitch mode={mode} onMode={(m) => onMode(atNoon(m, isNoon(mode)))} onPractice={() => onMode('practice')} />
        {NOON_ON && !practice && <BoardSwitch noon={isNoon(mode)} onNoon={switchBoard} />}
        {mentorPanel ? (
          <MentorPanel prefs={prefs.mentor} onChange={saveMentor} onSetup={() => setSetupShown(true)}
            mentor={mentor!} row={state.guesses.length + 1} active={activePick} onPick={onPick} />
        ) : practice ? (
          <PracticeSwitches setup={setupOf(state)} locked={state.guesses.length > 0 && !over} finished={over} onSetup={newPractice} onNewGame={() => newPractice()}
            onMentor={mentorOn && setupShown && state.guesses.length > 0 && !over ? () => setSetupShown(false) : undefined} />
        ) : (
          <Description className="mode-line">
            {baseOf(mode as DailyMode) === 'easy'
              ? 'Bay (easy): an anchor under each ship tells you about that ship.'
              : 'Open Sea (hard): the anchors at the end of each row count how many are right.'}
          </Description>
        )}

        {poster && <PosterScene today={today} />}
        {showPlay && <Legend perSpot={!!state.perSpot} onNotes={() => setNotesOpen(true)} />}
      </div>

      {/* The fog sits right on top of the board, its ghost ships over the ship columns, with the score beside it.
          Once a daily game is over it shows the fleet, above the day's results. */}
      {/* The one on its way, and one fading out because the next row came before it landed. */}
      {[...(fog.leaving ? [{ ...fog.leaving, done: undefined, leaving: true }] : []), ...(fog.flight ? [{ ...fog.flight, leaving: false }] : [])].map((f) => (
        f.lobster
          ? <LobsterClimb key={f.key} lobster={f.lobster} rows=".play-area__board .row" landOn=".fog-animal__art" onDone={f.done} leaving={f.leaving} />
          : <AlbatrossFlight key={f.key} landOn=".fog-animal__art" onDone={f.done} leaving={f.leaving} />
      ))}
      <div ref={end.fogLineRef} className="fog-line">
        {showPlay && <ScoreTile state={state} />}
        <FogCard state={state} boatSize={boatSizeOf(state)} sighting={fog.note} onSightingTap={fog.close} />
        {fog.animal && <FogAnimal key={fog.animal.key} art={fog.animal.art} arriving={fog.animal.arriving} />}
      </div>
      {fog.animal && <FogAnimalLine note={fog.animal.note} arriving={fog.animal.arriving} />}

      {showPlay ? (
        <>
          {testGame && <p className="test-tag">Test game: the answer is all junks</p>}
          <div className={cx('play-area', practice && 'play-area--practice')}>
            <div className="play-area__board">
              {replaying && <p className="play-area__replay-note">Playing again, just for fun: only your first game counts.</p>}
              <Board state={state} boatSize={boatSizeOf(state)} onTapSlot={(slot) => dispatch({ type: 'TAP_SLOT', slot })} onMoveShip={(from, to) => dispatch({ type: 'MOVE_SHIP', from, to })} onNote={flagTap} lastRow={ending ? state.status : undefined} onClearRow={() => dispatch({ type: 'CLEAR_ROW' })} practice={practice} mentor={mentorBoard} />
              {replayAsk}
              <div className={cx('play-area__carry', carryHeld && 'is-holding')} inert={carryHeld}>
                {carryShown && <CarryToggle checked={carry} onChange={(on) => { setCarry(on); savePrefs({ ...loadPrefs(), carry: on }); }} />}
              </div>
            </div>
            <Tray
              tools={<TrayTools holding={ending} playing={!over} hintsLeft={helpers.hintsLeft} spy={helpers.spy}
                canReveal={practice && state.status === 'lost' && !state.revealed}
                onOptions={() => setOptionsOpen(true)} onLookout={helpers.useLookout} onSpyglass={helpers.useSpyglass} onReveal={() => dispatch({ type: 'REVEAL' })} />}
              middle={practice && over && !ending
                ? <KeepPlaying variant="tray" first={{ label: "Today's Bay", icon: <WavesShape />, onClick: () => onPlayDay(today, 'easy') }} onOpenLog={onOpenLog} onOpenFleet={() => onOpenFleet()} />
                : <ShipPicker ships={MODES[mode].ships} ruledOut={state.ruledOut} disabled={over} onPick={(ship) => dispatch({ type: 'PICK_SHIP', ship })}
                    noted={noted} onToggleNoted={(ship) => dispatch({ type: 'TOGGLE_OUT', ship, greyed: noted.includes(ship) })} justOut={helpers.justOut} />}
              mainButton={mainButton}
              extra={mentorAllowed ? <MentorButton on={prefs.mentor.on} onToggle={() => { setSetupShown(false); saveMentor({ ...prefs.mentor, on: !prefs.mentor.on }); }} /> : null}
            />
          </div>
        </>
      ) : showGuesses ? (
        <section className="board-final" aria-label="Finished board">
          <button type="button" className="outline-btn" onClick={() => { setAskReplay(false); setShowGuesses(false); }}>Back to the day's results</button>
          <p className="board-final__tag">Finished board · {state.status === 'won' ? 'solved' : 'slipped away'} · can't be changed</p>
          <Board state={state} boatSize={boatSizeOf(state)} onTapSlot={() => {}} hints={finishedHints} />
          <Legend perSpot={!!state.perSpot} onNotes={() => setNotesOpen(true)} />
          {reviewMode && <button type="button" className="primary-btn board-final__review" onClick={() => onReview({ dateKey: state.dateKey, mode: reviewMode })}>Review with Knuth →</button>}
          {/* A long board scrolls: the way back is at the bottom too (left, where Replay sits on the right). */}
          <div className="end-actions end-actions--back">
            <button type="button" className="outline-btn" onClick={() => { setAskReplay(false); setShowGuesses(false); }}>Back</button>
          </div>
        </section>
      ) : (
        <>
          <ResultsPanel state={state} outcome={outcome} today={today} still={overAtOpen && outcome === null} onMode={onMode} onOpenLog={onOpenLog} onOpenFleet={onOpenFleet} onReview={onReview}
            onReveal={() => dispatch({ type: 'REVEAL' })} onKeepTrying={keepTrying} onPlayDay={onPlayDay}
            onShowGuesses={() => { setAskReplay(false); setShowGuesses(true); }} />
          {/* Replay sits on the right, where Options sits during a game. */}
          <div className="end-actions">
            {replayAsk}
            <button type="button" className="outline-btn replay-btn" onClick={tapReplay}>Replay</button>
          </div>
        </>
      )}
      {optionsOpen && <OptionsDialog items={optionItems} onClose={() => setOptionsOpen(false)} />}
      {notesOpen && <NotesDialog onClose={() => setNotesOpen(false)} />}
    </main>
  );
}
