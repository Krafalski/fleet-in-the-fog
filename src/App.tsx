// The whole app: which screen is showing, which day and difficulty are being played.
// Navigation is one piece of state (`view`), not a router, because the game lives inside a Reddit post.
import { useEffect, useLayoutEffect, useState } from 'react';
import { api } from './api';
import { IntroModal } from './components/IntroModal';
import { DevBar } from './components/DevBar';
import { answerTrial, devTools } from './config';
import { dateKeyFor, isPractice } from './game/game';
import type { Mode } from './game/game';
import { Fleet } from './screens/Fleet';
import { GameScreen } from './screens/GameScreen';
import { HarborLog } from './screens/HarborLog';
import { HowToPlay } from './screens/HowToPlay';
import { TopBar } from './components/TopBar';
import { formatDate } from './game/dates';
import { watchLook } from './look';
import { noteWins } from './tips';
import './theme.css';
import './app.css';

type View = 'game' | 'log' | 'fleet' | 'help';

export function App() {
  const today = dateKeyFor(new Date());
  const [view, setView] = useState<View>('game');
  // Which creature or boat to show when Your fleet opens from a win-screen card.
  const [fleetFocus, setFleetFocus] = useState<string | undefined>(undefined);
  const [dateKey, setDateKey] = useState(today); // the puzzle on screen; changes when a past day is picked
  const [mode, setMode] = useState<Mode>('easy');
  // The welcome card: only when today's puzzle hasn't been touched in either mode.
  const [intro, setIntro] = useState<false | 'front' | 'rules'>(false);
  // Light / Dark / Auto: Auto follows the device when it switches (look.ts).
  // Every new screen (game, fleet, harbor log) opens at its top, not at the old screen's scroll position.
  // A layout effect, so it runs before the fleet's own "scroll to this sighting" step.
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [view]);
  useEffect(() => watchLook(), []);
  // Total wins decide whether the explanation lines still show (tips.ts).
  useEffect(() => { api.loadStats().then((s) => noteWins(s.you.easy.solved + s.you.hard.solved)); }, []);
  useEffect(() => {
    Promise.all([api.loadDay(today), api.loadGame(today, 'easy'), api.loadGame(today, 'hard')]).then(([day, easy, hard]) => {
      const touched = day.easy || day.hard || [easy, hard].some((g) => g.guesses.length > 0 || g.rounds > 1);
      setIntro(touched ? false : 'front');
    });
  }, [today]);

  // The top bar is the same on every screen: the title goes home to the board, the icons open each screen.
  const nav = {
    onHome: () => { setFleetFocus(undefined); setView('game'); },
    onOpenLog: () => setView('log'),
    onOpenFleet: () => { setFleetFocus(undefined); setView('fleet'); },
    onOpenHelp: () => setView('help'),
  };

  // The line under the title: the day you're playing on the board (with "Today →" on a past day), Practice
  // waters in Practice, and on the other screens a few words on what that screen is for.
  const onBoard = view === 'game';
  const pastDay = onBoard && !isPractice(mode) && dateKey !== today;
  const SCREEN_LINE = { help: 'Instructions', log: 'Play past games', fleet: 'Achievements' } as const;
  const subtitle = !onBoard ? SCREEN_LINE[view as 'help' | 'log' | 'fleet'] : isPractice(mode) ? 'Practice waters' : formatDate(dateKey, !pastDay);
  const onToday = pastDay ? () => { setDateKey(today); setMode(mode === 'hard' ? 'hard' : 'easy'); } : undefined;

  return (
    <>
      {devTools && <DevBar today={today} />}
      {answerTrial && <div className="trial-ribbon" role="status">Testing · not saved</div>}
      {/* One top bar, drawn once, the same on every screen: only the lit icon and the line under the title change. */}
      <div className="app-frame">
        <div className="app-bar">
          <TopBar
            here={view === 'game' ? undefined : view}
            onHome={view === 'game' ? undefined : nav.onHome}
            onOpenHelp={nav.onOpenHelp} onOpenLog={nav.onOpenLog} onOpenFleet={nav.onOpenFleet}
            subtitle={subtitle}
            onToday={onToday}
          />
        </div>
        {screen()}
      </div>
      {intro && (
        <IntroModal
          key={intro}
          today={today}
          startOn={intro}
          // From the welcome card, Play goes to today's game. From How to play it closes, and "Back to the game"
          // means it: opened from Harbor log or Your fleet, it goes back to the board.
          onPlay={() => { if (intro === 'front') { setView('game'); setDateKey(today); } else setView('game'); setIntro(false); }}
        />
      )}
    </>
  );

  function screen() {
  if (view === 'log') {
    return (
      <HarborLog
        today={today}
        onPick={(picked, pickedMode) => { setDateKey(picked); setMode(pickedMode); setView('game'); }}
      />
    );
  }
  if (view === 'fleet') return <Fleet today={today} focus={fleetFocus} />;
  if (view === 'help') return <HowToPlay today={today} onBack={nav.onHome} />;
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
    />
  );
  }
}

export default App; // Vite's main.tsx imports App as a default export
