// One nav (the main menu): title in the middle, icon buttons either side: the message in a bottle (Help) and the log book (past
// puzzles) on the left; on the right, the day's visiting boat (Your fleet) and the lighthouse (Settings). The boat is a
// different one of the streak fleet each day (rules/posterBoat.ts): a peek at boats still to earn.
import { BottleShape, BookShape, LighthouseShape } from '../art/icons';
import { IconButton } from '../ui/IconButton';
import { Boat } from '../art/Boat';
import { posterVisitor } from '../rules/posterBoat';
import { todayKey } from '../data/today';

// onToday: shown on a past day, in the date line (so the header is the same height on every day).
// The same bar is on every screen. `here` lights the icon of the screen you're on (none on the board itself),
// and onHome makes the title a button back to the board (left out on the board, where you already are).
type Here = 'log' | 'fleet' | 'help' | 'settings';
type Props = {
  subtitle: string; onOpenLog: () => void; onOpenFleet: () => void; onOpenSettings: () => void; onOpenHelp?: () => void; onToday?: () => void;
  here?: Here; onHome?: () => void;
};

export function TopBar({ subtitle, onOpenLog, onOpenFleet, onOpenSettings, onOpenHelp, onToday, here, onHome }: Props) {
  const title = <>Fleet in <em>the Fog</em></>;
  const visitor = posterVisitor(todayKey());
  return (
    <header className="topbar">
      <nav className="topbar__nav" aria-label="Main menu">
      <div className="topbar__side">
        {onOpenHelp && (
          <IconButton label="How to play" onClick={onOpenHelp} motion="bob" here={here === 'help'}>
            <BottleShape />
          </IconButton>
        )}
        <IconButton label="Harbor log" onClick={onOpenLog} motion="bob" here={here === 'log'}>
          <BookShape />
        </IconButton>
      </div>
      <div className="topbar__title">
        <h1>{onHome ? <button type="button" className="topbar__home" onClick={onHome} aria-label="Fleet in the Fog: back to the game">{title}</button> : title}</h1>
        <p>{subtitle}{onToday && <> · <button type="button" className="topbar__today" onClick={onToday}>Today →</button></>}</p>
      </div>
      <div className="topbar__side topbar__side--right">
        <button type="button" className="topbar__visitor" onClick={() => onOpenFleet()} aria-label="Your fleet" aria-current={here === 'fleet' ? 'page' : undefined}>
          <Boat kind={visitor.kind} look={visitor.look} size={0.9} />
        </button>
        <IconButton label="Settings" onClick={onOpenSettings} motion="beacon" here={here === 'settings'}>
          <LighthouseShape />
        </IconButton>
      </div>
      </nav>
    </header>
  );
}

