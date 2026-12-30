// Training's treasures (docs/TRAINING-PLAN.md, docs/mockups/training-treasure-drawings.html):
// what a review finds, kept in the treasure chest. In an 80 × 80 drawing, each with its own natural edge color
// (theme.css: --treasure-*), soft on light cards and pale on Storm's.
import { useId, type ReactElement } from 'react';
import type { Treasure } from '../rules/treasures';

// Each helper's pearl in its own clam (docs/mockups/helper-treasures.html): Knuth's white pearl with a steel-blue
// sheen in the purple clam, Steady's pink pearl in a gray one, Explorer's gray-purple "black" pearl in a pink one.
type Clam = { edge: string; outer: string; inner: string; rays: string; lower: string; ridges: string };
type PearlColors = { body: string; ring: string; sheen: [string, string, string]; shine: string };
const CLAMS: Record<'purple' | 'gray' | 'pink', Clam> = {
  purple: { edge: 'var(--treasure-pearl-edge)', outer: '#B9A3DA', inner: '#EAE1F6', rays: '#D3C3EA', lower: '#CDBCE6', ridges: '#B9A3DA' },
  gray: { edge: 'var(--treasure-gray-clam-edge)', outer: '#A8AEBA', inner: '#E8EAEE', rays: '#C9CDD5', lower: '#BCC2CC', ridges: '#9BA2AF' },
  pink: { edge: 'var(--treasure-pink-clam-edge)', outer: '#EFA3B6', inner: '#FCE4EA', rays: '#F4C3CF', lower: '#F5B8C6', ridges: '#E68FA6' },
};
const PEARLS: Record<'white' | 'pink' | 'black', PearlColors> = {
  white: { body: '#EEF2F6', ring: '#5C7A99', sheen: ['#D6E4F0', '#B9CCE0', '#E9F1F7'], shine: '#FFFFFF' },
  pink: { body: '#F7B9C4', ring: '#C9607A', sheen: ['#FFD9C9', '#F49AAE', '#FBD0DA'], shine: '#FFF4F6' },
  black: { body: '#7D7690', ring: '#4E4862', sheen: ['#8FC7B8', '#A99AD6', '#B7A6C9'], shine: '#EEEAF6' },
};

function Pearl({ clam, pearl }: { clam: Clam; pearl: PearlColors }) {
  const sheen = useId();
  return (
    <>
      <defs><linearGradient id={sheen} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={pearl.sheen[0]}/><stop offset="0.5" stopColor={pearl.sheen[1]}/><stop offset="1" stopColor={pearl.sheen[2]}/></linearGradient></defs>
      <path d="M40 54 L8 40 Q8 14 40 8 Q72 14 72 40 Z" fill={clam.outer} stroke={clam.edge} strokeWidth="2.5" strokeLinejoin="round"/>
      <path d="M40 52 L13 39 Q14 18 40 13 Q66 18 67 39 Z" fill={clam.inner}/>
      <path d="M40 52 L16 26 Q26 16 34 14 Z" fill="#DDF1EA" opacity="0.8"/><path d="M40 52 L46 14 Q56 16 62 23 Z" fill="#F6E0EC" opacity="0.9"/>
      <path d="M40 52 L22 20 M40 52 L40 14 M40 52 L58 20 M40 52 L15 30 M40 52 L65 30" stroke={clam.rays} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="40" cy="43" r="10.5" fill={pearl.body} stroke={pearl.ring} strokeWidth="2.4"/>
      <path d="M32.5 46 A9 9 0 0 1 44 34.5" stroke={`url(#${sheen})`} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.95"/>
      <circle cx="36.5" cy="39.5" r="2.6" fill={pearl.shine}/>
      <path className="treasure__glint" d="M49 33 L50.2 36.3 L53.5 37.5 L50.2 38.7 L49 42 L47.8 38.7 L44.5 37.5 L47.8 36.3 Z" fill="#fff" stroke={clam.outer} strokeWidth="0.8"/>
      <path d="M10 50 Q14 47 18 51 Q22 47 26 51 Q30 47 34 51 Q38 47 42 51 Q46 47 50 51 Q54 47 58 51 Q62 47 66 51 Q70 48 71 50 Q68 66 40 70 Q12 66 10 50 Z" fill={clam.lower} stroke={clam.edge} strokeWidth="2.5" strokeLinejoin="round"/>
      <path d="M22 54 Q28 62 34 66 M40 54 V68 M58 54 Q52 62 46 66" stroke={clam.ridges} strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M20 56 Q30 62 38 63" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.4"/>
    </>
  );
}

// Steady's coral: a short vine whose tips end in round clusters of little bumps, in his own red.
const POMPOM_STEMS = 'M40 62 Q38 50 30 42 Q26 36 22 26 M38 50 Q40 32 38 16 M40 54 Q50 44 56 22 M44 48 Q56 44 64 36 M32 46 Q22 44 16 40';
const POMPOM_TIPS: [number, number][] = [[22, 26], [38, 16], [56, 22], [64, 36], [16, 40]];
const BUMPS: [number, number][] = [[-3, -2], [2.5, -3], [3, 2], [-2.5, 3], [0, 0]];
function PompomCoral() {
  return (
    <>
      <path d={POMPOM_STEMS} stroke="var(--treasure-pompom-edge)" strokeWidth="6" fill="none" strokeLinecap="round"/>
      <path d={POMPOM_STEMS} stroke="#D9534F" strokeWidth="3" fill="none" strokeLinecap="round"/>
      {POMPOM_TIPS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="7.5" fill="#D9534F" stroke="var(--treasure-pompom-edge)" strokeWidth="2"/>
          {BUMPS.map(([dx, dy]) => <circle key={`${dx}-${dy}`} cx={x + dx} cy={y + dy} r="2.1" fill="#F2897C"/>)}
        </g>
      ))}
      <path d="M26 68 Q28 60 40 60 Q52 60 54 68 Z" fill="#A9B6BB" stroke="var(--treasure-ink)" strokeWidth="2.5" strokeLinejoin="round"/>
    </>
  );
}

// Explorer's coral: a low mound of round teal bulbs, the bigger ones in front.
const BULBS: [number, number, number][] = [[24, 44, 9], [40, 38, 10], [56, 44, 9], [32, 50, 9], [48, 50, 9], [16, 54, 7], [64, 54, 7], [40, 54, 9]];
function BubbleCoral() {
  return (
    <>
      {BULBS.map(([x, y, r]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={r} fill="#5DB3A0" stroke="var(--treasure-bubble-edge)" strokeWidth="2"/>
          <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.3} fill="#B6E5D8" opacity="0.85"/>
        </g>
      ))}
      <path d="M10 66 Q12 59 40 59 Q68 59 70 66 Z" fill="#A9B6BB" stroke="var(--treasure-ink)" strokeWidth="2.5" strokeLinejoin="round"/>
    </>
  );
}

const DRAWINGS: Record<Treasure, () => ReactElement> = {
  pearl: () => <Pearl clam={CLAMS.purple} pearl={PEARLS.white} />,
  'pearl-steady': () => <Pearl clam={CLAMS.gray} pearl={PEARLS.pink} />,
  'pearl-explorer': () => <Pearl clam={CLAMS.pink} pearl={PEARLS.black} />,
  'coral-steady': PompomCoral,
  'coral-explorer': BubbleCoral,
  coral: () => (
    <>
      <g stroke="var(--treasure-coral-edge)" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M40 62 V40 M40 48 Q28 44 25 30 M25 36 Q16 34 15 24 M40 44 Q52 40 55 26 M55 32 Q63 30 66 20 M40 40 Q39 30 41 18 M25 30 Q27 22 23 16"/></g>
      <g stroke="#F08A6E" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M40 62 V40 M40 48 Q28 44 25 30 M25 36 Q16 34 15 24 M40 44 Q52 40 55 26 M55 32 Q63 30 66 20 M40 40 Q39 30 41 18 M25 30 Q27 22 23 16"/></g>
      <g fill="#F7B39E"><circle cx="15" cy="24" r="3.5"/><circle cx="23" cy="16" r="3.5"/><circle cx="41" cy="18" r="3.5"/><circle cx="66" cy="20" r="3.5"/><circle cx="55" cy="26" r="3"/></g>
      <path d="M26 66 Q28 58 40 58 Q52 58 54 66 Z" fill="#A9B6BB" stroke="var(--treasure-ink)" strokeWidth="2.5" strokeLinejoin="round"/>
    </>
  ),
  conch: () => (
    <>
      <g transform="translate(5 12) scale(.84)"><path d="M34.3 22.2 Q55.3 37.0 77.4 61.1 L76.4 63.4 Q45.6 66.7 20.3 57.6 Q24.4 38.6 34.3 22.2 Z" fill="#E8CFA6" stroke="var(--treasure-conch-edge)" strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M40.4 35.7 Q40.2 47.8 35.0 53.6" stroke="#C9A577" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      <path d="M50.8 41.3 Q51.0 52.6 46.6 56.7" stroke="#C9A577" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      <path d="M61.3 46.9 Q61.8 57.4 58.1 59.9" stroke="#C9A577" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      <circle cx="32.0" cy="50.8" r="1.5" fill="#C9A577"/>
      <circle cx="40.1" cy="57.7" r="1.5" fill="#C9A577"/>
      <circle cx="53.0" cy="57.9" r="1.5" fill="#C9A577"/>
      <circle cx="39.8" cy="48.7" r="1.5" fill="#C9A577"/>
      <path d="M5.0 30.0 L11.3 29.5 Q12.2 33.2 8.8 35.0 L5.0 30.0 Q6.4 30.6 5.0 30.0 Z" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M11.3 29.5 L17.3 29.5 Q17.2 35.4 12.8 39.5 L8.8 35.0 Q11.5 32.9 11.3 29.5 Z" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M17.3 29.5 L23.6 29.0 Q22.3 37.7 16.7 44.5 L12.8 39.5 Q16.5 35.1 17.3 29.5 Z" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M23.6 29.0 L31.5 28.6 Q28.8 40.6 21.7 50.6 L16.7 44.5 Q21.6 37.4 23.6 29.0 Z" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M8.5 28.8 L12.2 25.5 L12.1 30.4 Z" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M14.6 28.8 L18.8 24.2 L18.2 30.4 Z" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M20.8 28.3 L25.6 22.3 L24.4 29.9 Z" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M6.8 33.7 Q7.1 37.8 10.4 35.3" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M10.8 38.3 Q10.7 43.3 14.4 39.9" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M14.6 43.3 Q14.1 49.3 18.2 44.9" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M16.1 45.9 Q16.5 52.6 12.0 62.7 Q18.6 55.7 24.8 55.2 Q21.4 49.3 16.1 45.9 Z" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M34.2 24.4 Q42.3 -1.6 64.0 5.9 Q92.4 19.6 76.1 58.3 Q55.8 43.8 34.2 24.4 Z" fill="#FBE4DF" stroke="var(--treasure-conch-edge)" strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M39.4 24.5 Q46.4 6.8 62.6 12.9 Q84.5 23.8 72.2 53.3 Q54.8 40.1 39.4 24.5 Z" fill="#F6B8B8"/>
      <path d="M72.2 45.6 Q65.1 22.8 52.2 17.0 Q44.5 14.7 42.4 21.5 Q40.6 29.4 48.1 33.8 Q60.3 41.4 72.2 45.6 Z" fill="#E2798A"/>
      <path d="M56.7 14.7 Q63.6 14.5 70.0 19.5" stroke="#FFF3F0" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M25.3 27.0 Q31.3 23.1 36.2 12.1 Q35.0 22.6 37.7 28.1 Q31.5 28.6 25.3 27.0 Z" fill="#E8CFA6" stroke="#C9A577" strokeWidth="2" strokeLinejoin="round"/>
      </g>
    </>
  ),
  glass: () => (
    <>
      <path d="M16.5 35.0 Q16 28 22.0 24.5 L34.0 17.5 Q40 14 46.1 17.4 L55.9 22.6 Q62 26 62.6 33.0 L63.4 43.0 Q64 50 58.0 53.5 L46.0 60.5 Q40 64 33.6 61.1 L24.4 56.9 Q18 54 17.5 47.0 Z" fill="#9DD3C1" stroke="var(--treasure-glass-edge)" strokeWidth="2.5" strokeLinejoin="round"/>
      <path d="M26.4 36.0 Q26 30 31.2 27.0 L34.8 25.0 Q40 22 45.4 24.7 L48.6 26.3 Q54 29 54.4 35.0 L54.6 39.0 Q55 45 49.9 48.1 L45.1 50.9 Q40 54 34.7 51.2 L32.3 49.8 Q27 47 26.6 41.0 Z" fill="#B3DFD0" opacity="0.7"/>
      <path d="M25 31 Q32 25 40 22.5 Q47 24 51 27" stroke="#E6F6F0" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
    </>
  ),
};

export function TreasureDrawing({ kind, size = 40 }: { kind: Treasure; size?: number }) {
  const Drawing = DRAWINGS[kind];
  return <svg className={`treasure treasure--${kind}`} width={size} height={size} viewBox="0 0 80 80" aria-hidden="true"><Drawing /></svg>;
}

// The chest the treasures are kept in (Training's top bar).
export function ChestDrawing({ size = 22 }: { size?: number }) {
  return (
    <svg className="chest" width={size} height={size * 0.85} viewBox="0 0 40 34" aria-hidden="true">
      <path d="M4 14 Q4 4 20 4 Q36 4 36 14 Z" fill="#B07D4F" stroke="var(--treasure-ink)" strokeWidth="2.5" />
      <rect x="4" y="14" width="32" height="17" rx="2" fill="#C99A4B" stroke="var(--treasure-ink)" strokeWidth="2.5" />
      <rect x="17" y="11" width="6" height="8" rx="1.5" fill="#E2B65A" stroke="var(--treasure-ink)" strokeWidth="1.5" />
    </svg>
  );
}

// A coin from the Bay galleon's chest: an old, slightly uneven coin stamped with the fleet's schooner riding a wave
// (docs/mockups/training-treasure-drawings.html; gold, or the same coin in silver).
const COIN = {
  gold: { face: '#E2B65A', mark: '#B8902F', shine: '#F6DDA0', rim: '#A8832A' },
  silver: { face: '#D5DCE3', mark: '#8C97A3', shine: '#F4F7FA', rim: '#6E7A86' },
};
export function CoinDrawing({ metal, size = 24 }: { metal: 'gold' | 'silver'; size?: number }) {
  const c = COIN[metal];
  return (
    <svg className={`coin coin--${metal}`} width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      <path d="M40 10 Q60 9 68 26 Q74 44 64 58 Q52 72 34 69 Q16 66 11 48 Q7 30 18 18 Q27 10 40 10 Z" fill={c.face} stroke={c.rim} strokeWidth="3.5" />
      <path d="M40 17 Q56 16 62 30 Q66 44 58 54 Q49 63 35 61 Q21 58 18 45 Q15 31 24 23 Q31 17 40 17 Z" fill="none" stroke={c.mark} strokeWidth="2" />
      <g transform="translate(19 21) scale(1.05)">
        <g transform="translate(40 0) scale(-1 1)" fill={c.mark}>
          <line x1="14" y1="4" x2="14" y2="22" stroke={c.mark} strokeWidth="1.6" /><line x1="25" y1="2" x2="25" y2="22" stroke={c.mark} strokeWidth="1.6" />
          <path d="M15.5 5.5 L15.5 20.5 L23 20.5 Z" /><path d="M26.5 3.5 L26.5 20.5 L35 20.5 Z" /><path d="M12.5 8.5 L12.5 20.5 L6 20.5 Z" /><path d="M3 22 H37 L33 28 H7 Z" />
        </g>
        <path d="M4 31 Q9 29 14 31 T24 31 T34 31" stroke={c.mark} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
      <path d="M22 26 Q27 18 36 15" stroke={c.shine} strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// A loose pearl (no shell): pale pink with a soft sheen and a white highlight.
export function LoosePearlDrawing({ size = 16 }: { size?: number }) {
  const sheen = useId();
  return (
    <svg className="loose-pearl" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <defs><radialGradient id={sheen} cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#F7E1E8" /><stop offset="1" stopColor="#E3C6D8" /></radialGradient></defs>
      <circle cx="10" cy="10" r="7.5" fill={`url(#${sheen})`} stroke="var(--treasure-pearl-edge)" strokeWidth="1.4" />
      <circle cx="7.4" cy="7.2" r="1.6" fill="#FFFFFF" />
    </svg>
  );
}

// The chest the Bay galleon carries, with a lid that swings open (TreasureSpill).
export function OpeningChestDrawing({ size = 30 }: { size?: number }) {
  return (
    <svg className="opening-chest" width={size} height={size * 0.85} viewBox="0 0 40 34" overflow="visible" aria-hidden="true">
      <g className="opening-chest__lid"><path d="M4 14 Q4 4 20 4 Q36 4 36 14 Z" fill="#B07D4F" stroke="var(--treasure-ink)" strokeWidth="2.5" /></g>
      <rect x="4" y="14" width="32" height="17" rx="2" fill="#C99A4B" stroke="var(--treasure-ink)" strokeWidth="2.5" />
      <rect x="17" y="11" width="6" height="8" rx="1.5" fill="#E2B65A" stroke="var(--treasure-ink)" strokeWidth="1.5" />
    </svg>
  );
}
