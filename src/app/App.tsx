// The whole app: which screen is showing, which day and difficulty are being played.
// Navigation is one piece of state (`view`), not a router, because the game lives inside a Reddit post.
import { useEffect, useLayoutEffect, useState } from 'react';
import { api } from '../data/api';
import { WelcomeCard } from './WelcomeCard';
import { DevBar } from '../dev/DevBar';
import { isCurrentBoard, isPractice } from '../rules/game';
import { todayKey } from '../data/today';
import { FleetScreen } from '../screens/fleet/FleetScreen';
import { GameScreen } from '../screens/game/GameScreen';
import { HarborLogScreen } from '../screens/harbor-log/HarborLogScreen';
import { HelpScreen } from '../screens/help/HelpScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { TrainingScreen } from '../screens/training/TrainingScreen';
import { TopBar } from './TopBar';
import { formatDate } from '../rules/dates';
import { useHarborLight } from './harborLight';
import { noteWins } from '../data/tips';
import '../styles.css';
import { answerTrial, devTools } from '../dev/flags';
import { harborPlay, playsBoard, playsNote } from '../dev/harborPlays';
import { manualAsked } from '../dev/manual';
import { ManualDialog } from '../dev/ManualDialog';
import type { Mode } from '../model/ids';
import type { ReviewBoard } from '../rules/review';

type View = 'game' | 'log' | 'fleet' | 'help' | 'training' | 'settings';
// Review with the pilot: which game, and the screen it was opened from (where Back goes).
type Review = { board: ReviewBoard; from: 'game' | 'log' };

export function App() {
  const today = todayKey();
  const [view, setView] = useState<View>('game');
  // Which creature or boat to show when Your fleet opens from a win-screen card.
  const [fleetFocus, setFleetFocus] = useState<string | undefined>(undefined);
  const [review, setReview] = useState<Review | null>(null);
  // The puzzle on screen; changes when a past day is picked. ?harbor-plays opens on the board it filled.
  const [dateKey, setDateKey] = useState(() => (harborPlay ? playsBoard(today).dateKey : today));
  const [mode, setMode] = useState<Mode>(() => (harborPlay ? playsBoard(today).mode : 'easy'));
  const [playsProblem, setPlaysProblem] = useState(() => playsNote?.problem ?? null);
  const [manual, setManual] = useState(manualAsked); // ?manual: every test address (dev/manual.ts)
  // The welcome card: only when today's puzzle hasn't been touched in either mode.
  const [intro, setIntro] = useState<false | 'front' | 'rules'>(false);
  // Light / Dark / Auto: Auto follows the device when it switches (harborLight.ts).
  // Every new screen (game, fleet, harbor log) opens at its top, not at the old screen's scroll position.
  // A layout effect, so it runs before the fleet's own "scroll to this sighting" step.
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [view]);
  useHarborLight();
  // Total wins decide whether the explanation lines still show (tips.ts).
  useEffect(() => { api.loadStats().then((s) => noteWins(s.you.easy.solved + s.you.hard.solved)); }, []);
  // The welcome card is decided once the saves are read. If the player has already tapped or typed by then
  // (a fast first click), it stays away: it never pops up over something they've started doing.
  useEffect(() => {
    let acted = false;
    const act = () => { acted = true; };
    window.addEventListener('pointerdown', act, true);
    window.addEventListener('keydown', act, true);
    let live = true;
    Promise.all([api.loadDay(today), api.loadGame(today, 'easy'), api.loadGame(today, 'hard')]).then(([day, easy, hard]) => {
      if (!live) return;
      const touched = day.easy || day.hard || [easy, hard].some((g) => g.guesses.length > 0 || g.rounds > 1);
      setIntro(touched || acted ? false : 'front');
    });
    return () => { live = false; window.removeEventListener('pointerdown', act, true); window.removeEventListener('keydown', act, true); };
  }, [today]);

  // The top bar is the same on every screen: the title goes home to the board, the icons open each screen.
  const nav = {
    onHome: () => { setFleetFocus(undefined); setView('game'); },
    onOpenLog: () => setView('log'),
    onOpenFleet: () => { setFleetFocus(undefined); setView('fleet'); },
    onOpenHelp: () => setView('help'),
    onOpenSettings: () => setView('settings'),
    onReview: (board: ReviewBoard, from: Review['from']) => { setReview({ board, from }); setView('training'); },
  };
  // The line under the title: the day you're playing on the board (with "Today →" on a past day), Practice
  // waters in Practice, and on the other screens a few words on what that screen is for.
  const onBoard = view === 'game';
  const pastDay = onBoard && !isPractice(mode) && !isCurrentBoard(dateKey, mode, today);
  const SCREEN_LINE = { help: 'How to play', log: 'Harbor log', fleet: 'Your fleet', settings: 'Settings' } as const;
  const subtitle = view === 'training' ? reviewLine(review) : view !== 'game' ? SCREEN_LINE[view as 'help' | 'log' | 'fleet' | 'settings'] : isPractice(mode) ? 'Practice waters' : formatDate(dateKey, !pastDay);
  const onToday = pastDay ? () => { setDateKey(today); setMode(mode === 'hard' || mode === 'hard-noon' ? 'hard' : 'easy'); } : undefined;

  return (
    <>
      {devTools && <DevBar today={today} />}
      {answerTrial && <div className="trial-ribbon" role="status">Testing · not saved{playsNote ? ` · ${playsNote.board} · ${playsNote.play}` : ''}</div>}
      {manual && <ManualDialog onClose={() => setManual(false)} />}
      {playsProblem && (
        <div className="plays-note" role="alert">
          <p>{playsProblem}</p>
          <button type="button" className="outline-btn" onClick={() => setPlaysProblem(null)}>OK</button>
        </div>
      )}
      {/* One top bar, drawn once, the same on every screen: only the lit icon and the line under the title change. */}
      <div className="app-frame">
        <div className="app-bar">
          <TopBar
            here={view === 'game' || view === 'training' ? undefined : view}
            onHome={view === 'game' ? undefined : nav.onHome}
            onOpenHelp={nav.onOpenHelp} onOpenLog={nav.onOpenLog} onOpenFleet={nav.onOpenFleet} onOpenSettings={nav.onOpenSettings}
            subtitle={subtitle}
            onToday={onToday}
          />
        </div>
        {screen()}
      </div>
      {intro && (intro === 'rules' || view === 'game') && (
        <WelcomeCard
          key={intro}
          today={today}
          startOn={intro}
          // From the welcome card, Play goes to today's game. From Help it closes, and "Back to the game"
          // means it: opened from Harbor log or Your fleet, it goes back to the board.
          onPlay={() => { if (intro === 'front') { setView('game'); setDateKey(today); } else setView('game'); setIntro(false); }}
        />
      )}
    </>
  );

  function screen() {
  if (view === 'log') {
    return (
      <HarborLogScreen
        today={today}
        onPick={(picked, pickedMode) => { setDateKey(picked); setMode(pickedMode); setView('game'); }}
        onReview={(board) => nav.onReview(board, 'log')}
      />
    );
  }
  if (view === 'fleet') return <FleetScreen today={today} focus={fleetFocus} />;
  if (view === 'help') return <HelpScreen today={today} onBack={nav.onHome} />;
  if (view === 'settings') return <SettingsScreen />;
  if (view === 'training' && review) {
    return (
      <TrainingScreen
        board={review.board}
        backLabel={review.from === 'log' ? 'Back to Harbor log' : 'Back to the game'}
        onBack={() => setView(review.from)}
      />
    );
  }
  return (
    <GameScreen
      key={isPractice(mode) ? mode : `${dateKey}:${mode}`}
      dateKey={dateKey}
      today={today}
      mode={mode}
      onMode={setMode}
      onOpenLog={() => setView('log')}
      onOpenFleet={(focus?: string) => { setFleetFocus(focus); setView('fleet'); }}
      onPlayDay={(day, dayMode) => { setDateKey(day); setMode(dayMode); }}
      onReview={(board) => nav.onReview(board, 'game')}
    />
  );
  }
}

// The line under the title on the review: "Review · Dec 25 · Open Sea", with "at noon" for the noon board.
function reviewLine(review: Review | null): string {
  if (!review) return 'Review';
  return `Review · ${formatDate(review.board.dateKey, false)} · Open Sea${review.board.mode === 'hard-noon' ? ' at noon' : ''}`;
}

export default App; // Vite's main.tsx imports App as a default export
