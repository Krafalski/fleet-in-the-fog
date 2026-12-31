// Every small line icon, in one place.
// The shapes (…Shape) are the inside of a 24 x 24 line drawing: ui/IconButton.tsx draws the frame around them.
// The …Icon ones are complete little drawings. All use currentColor, so they follow the button's text color.

// A message in a bottle: Help, and the Descriptions setting. The log book: Harbor log. The lighthouse: Your fleet.
// A message in a bottle: Help (top bar) and the Descriptions setting.
export function BottleShape() {
  return (
    <>
      <rect x="10" y="2.5" width="4" height="2.5" rx="0.6" />
      <path d="M10.5 5 V8 C7.5 9 6.5 11 6.5 13.5 V19 A2 2 0 0 0 8.5 21 H15.5 A2 2 0 0 0 17.5 19 V13.5 C17.5 11 16.5 9 13.5 8 V5" />
      <rect x="9" y="12.5" width="6" height="5" rx="1" />
      <line x1="10.6" y1="14.4" x2="13.4" y2="14.4" />
      <line x1="10.6" y1="15.9" x2="12.6" y2="15.9" />
    </>
  );
}

export function BookShape() {
  return (
    <>
      <path d="M5 18 V5 A2 2 0 0 1 7 3 H19 V17 H7 A2 2 0 0 0 5 19 A2 2 0 0 0 7 21 H19 V17" />
      <line x1="9" y1="7.5" x2="15" y2="7.5" />
      <line x1="9" y1="10.5" x2="13" y2="10.5" />
    </>
  );
}

export function LighthouseShape() {
  return (
    <>
      <path d="M8.5 6 L12 3 L15.5 6" />
      <rect x="9.5" y="6" width="5" height="3.5" />
      <path d="M9.8 9.5 L8.8 20 H15.2 L14.2 9.5" />
      <line x1="9.3" y1="14.5" x2="14.7" y2="14.5" />
      <line x1="6" y1="20.5" x2="18" y2="20.5" />
    </>
  );
}

// Practice: a little sailboat (sail, mast, hull).
export function SailboatShape() {
  return (
    <>
      <path d="M12 3 V16" />
      <path d="M12 4 L18 14 H12" />
      <path d="M12 7 L7.5 14 H12" />
      <path d="M4.5 17 H19.5 L17.5 20.5 H6.5 Z" />
    </>
  );
}

// Today's Bay: two little waves.
export function WavesShape() {
  return (
    <>
      <path d="M3 10 Q5.25 7.5 7.5 10 T12 10 T16.5 10 T21 10" />
      <path d="M3 15.5 Q5.25 13 7.5 15.5 T12 15.5 T16.5 15.5 T21 15.5" />
    </>
  );
}

// The three games: a calm sail for the Bay, a compass for the Open Sea, a life ring for Practice.
// On the mode tabs and the Up next buttons, so you can find a game without reading.
export function GameIcon({ game, size = 18 }: { game: 'easy' | 'hard' | 'practice'; size?: number }) {
  return (
    <svg className="game-icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      {game === 'easy' ? (
        <>
          <path d="M4 17 Q8 15 12 17 T20 17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 4 V14 M12 5 L17 13 H12 M11 6 L7 13 H11" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        </>
      ) : game === 'hard' ? (
        <>
          <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 5 L14 12 L12 19 L10 12 Z" fill="currentColor" />
        </>
      ) : (
        <>
          {/* The ring in four pieces, with gaps where the bands go. */}
          <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="7 3.996" strokeDashoffset="5.5" />
          <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="7 3.996" strokeDashoffset="0" opacity="0.45" />
        </>
      )}
    </svg>
  );
}

// The tray: Options (dots), Lookout (binoculars), Spyglass, and the check on Log guess.
export function DotsIcon() {
  return (
    <svg width="24" height="20" viewBox="0 0 24 20" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="10" r="2.2" /><circle cx="12" cy="10" r="2.2" /><circle cx="19" cy="10" r="2.2" />
    </svg>
  );
}

// The Lookout: a pair of binoculars.
export function BinocularsIcon() {
  return (
    <svg width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6.5" cy="13" r="5" /><circle cx="19.5" cy="13" r="5" />
      <path d="M10 11 Q13 9 16 11" />
      <path d="M3.5 9 L6 3 H9.5 L10.5 9 M22.5 9 L20 3 H16.5 L15.5 9" />
    </svg>
  );
}

// The Spyglass, drawn as a plain line so the tray stays quiet next to the colorful ships.
export function SpyglassLineIcon() {
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M3 12.5 L22 5.5 L23.6 9.8 L4.6 16.8 Z" />
      <path d="M9.5 10.2 L10.9 14.2 M16 7.8 L17.4 11.8" />
      <path d="M22.6 6.2 L25.4 5.2 L26.4 7.9 L23.5 9" />
      <path d="M10 17 L8 19 M14 15.5 L16 19" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 13.5 L11 18.5 L20 8" />
    </svg>
  );
}

// The Poster look's main button: a ship's bell, rung to log the row.
export function BellIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 17 V11 A6 6 0 0 1 18 11 V17 Z" /><line x1="4" y1="17" x2="20" y2="17" /><circle cx="12" cy="20" r="1.4" /><line x1="12" y1="3" x2="12" y2="5" />
    </svg>
  );
}
