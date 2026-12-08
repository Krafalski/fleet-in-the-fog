// One nav (the main menu): title in the middle, icon buttons either side: the message in a bottle (Help) and the log book (past
// puzzles) on the left, the lighthouse (your fleet) on the right. A settings gear would fit on the right later.
import { BottleShape, BookShape, LighthouseShape } from '../art/icons';
import { IconButton } from '../ui/IconButton';

// onToday: shown on a past day, in the date line (so the header is the same height on every day).
// The same bar is on every screen. `here` lights the icon of the screen you're on (none on the board itself),
// and onHome makes the title a button back to the board (left out on the board, where you already are).
type Here = 'log' | 'fleet' | 'help';
type Props = {
  subtitle: string; onOpenLog: () => void; onOpenFleet: () => void; onOpenHelp?: () => void; onToday?: () => void;
  here?: Here; onHome?: () => void;
};

export function TopBar({ subtitle, onOpenLog, onOpenFleet, onOpenHelp, onToday, here, onHome }: Props) {
  const title = <>Fleet in <em>the Fog</em></>;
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
        <IconButton label="Your fleet" onClick={() => onOpenFleet()} motion="beacon" here={here === 'fleet'}>
          <LighthouseShape />
        </IconButton>
      </div>
      </nav>
    </header>
  );
}

