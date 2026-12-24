// The buoy beside the next boat on the results (Karo, Dec 24): a plain channel buoy with a rounded bottom, in
// neutral sand and stone, showing how many more days or wins the boat is (rules/boatCards.ts: nextBoatCard).
// x, y: where it goes inside a bigger drawing (the harbor), else it's its own picture.
export function Buoy({ toGo, size = 1, x, y }: { toGo: number; size?: number; x?: number; y?: number }) {
  const digits = String(toGo).length;
  return (
    <svg className="buoy" x={x} y={y} viewBox="0 0 26 40" width={26 * size} height={40 * size} role="img" aria-label={`${toGo} to go`}>
      <circle cx="13" cy="4" r="2.6" fill="#CFC8BC" />
      <rect x="11" y="5.5" width="4" height="6" rx="1" fill="#9A9186" />
      <path d="M8.4 11 H17.6 L21.6 31 Q21.8 37.6 13 37.6 Q4.2 37.6 4.4 31 Z" fill="#CFC8BC" />
      <rect x="6.6" y="16" width="12.8" height="5" fill="#9A9186" />
      <text x="13" y={digits > 2 ? 31.4 : 32} textAnchor="middle" fontSize={digits > 2 ? 7.2 : 9} fontWeight="600" fill="#3A342E"
        fontFamily="system-ui, sans-serif">{toGo}</text>
    </svg>
  );
}
