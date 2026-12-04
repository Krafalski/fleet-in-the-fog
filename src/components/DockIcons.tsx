// Small line icons for the phone dock (the bar above the ship buttons): Options, Lookout, Spyglass and the
// check on Log guess. They use currentColor, so they follow the button's text color in both looks.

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

// The Spyglass, drawn as a plain line so the dock stays quiet next to the colorful ships.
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
