// The Poster look's sunset scene: a band under the game's switches, where the sky meets the sea. A sun sinking at the
// left, low clouds, the day's visiting boat from the streak fleet (rules/posterBoat.ts) and the striped lighthouse
// at the right with its sweeping beam. The sky above it is the page's background (theme.css), which ends at this
// band's sea line: the band tells the page where that is (--poster-horizon). Scrolling moves the layers at
// different speeds and drifts the boat; reduced motion keeps everything still.
import { useEffect, useRef } from 'react';
import { Boat } from '../../art/Boat';
import { posterVisitor } from '../../rules/posterBoat';
import { BADGES } from '../../rules/badges';

export function PosterScene({ today }: { today: string }) {
  const band = useRef<HTMLDivElement>(null);
  const visitor = posterVisitor(today);
  const name = BADGES.find((b) => b.kind === visitor.kind)?.name ?? '';

  useEffect(() => {
    const el = band.current;
    if (!el) return;
    const root = document.documentElement;
    const place = () => root.style.setProperty('--poster-horizon', `${Math.round(el.getBoundingClientRect().bottom + window.scrollY) - 8}px`);
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const scroll = () => el.style.setProperty('--scrolled', String(Math.min(window.scrollY, 400)));
    place();
    const watch = new ResizeObserver(place);
    watch.observe(document.body);
    if (!still) window.addEventListener('scroll', scroll, { passive: true });
    return () => { watch.disconnect(); window.removeEventListener('scroll', scroll); root.style.removeProperty('--poster-horizon'); };
  }, []);

  return (
    <div ref={band} className="poster-scene" role="img" aria-label={`Sunset over the harbor, a ${name.toLowerCase()} sailing past the lighthouse`}>
      <div className="poster-scene__sun" />
      <svg className="poster-scene__clouds" viewBox="0 0 1200 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path d="M-20 44 Q40 24 110 36 Q170 16 250 34 Q330 20 400 38 L400 60 H-20 Z" />
        <path d="M520 48 Q600 32 680 44 Q760 28 860 46 L860 60 H520 Z" opacity="0.8" />
        <path d="M900 52 Q980 40 1060 50 Q1140 38 1220 48 L1220 60 H900 Z" opacity="0.7" />
      </svg>
      <div className="poster-scene__boat"><Boat kind={visitor.kind} look={visitor.look} size={1.5} /></div>
      <svg className="poster-scene__lighthouse" viewBox="0 0 90 150" width="54" height="90" aria-hidden="true">
        <defs>
          <linearGradient id="poster-beam" x1="1" x2="0" y1="0" y2="0">
            <stop offset="0" stopColor="#FFF1C8" stopOpacity="0.55" /><stop offset="1" stopColor="#FFF1C8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="poster-scene__beam" d="M45 25 L-320 -4 L-320 54 Z" fill="url(#poster-beam)" />
        <path d="M8 150 L16 124 Q30 112 48 118 Q66 110 84 126 L90 150 Z" fill="#14303A" />
        <path d="M33 124 L37 40 H53 L57 124 Z" fill="#FBF3E4" />
        <path d="M35.6 70 H54.4 L55.1 84 H34.9 Z M34.3 98 H55.7 L56.4 112 H33.6 Z M36.9 44 H53.1 L53.6 56 H36.4 Z" fill="#C8463A" />
        <rect x="31" y="34" width="28" height="6" fill="#14303A" />
        {/* the lamp room: warm glass in a dark frame, so the light shines from inside it */}
        <circle cx="45" cy="25" r="9" fill="#FFE7A3" opacity="0.55" />
        <rect x="36" y="18" width="18" height="16" fill="#FFE29A" fillOpacity="0.8" stroke="#14303A" strokeWidth="2" />
        <line x1="42" y1="18" x2="42" y2="34" stroke="#14303A" strokeWidth="1.2" /><line x1="48" y1="18" x2="48" y2="34" stroke="#14303A" strokeWidth="1.2" />
        <circle cx="45" cy="26" r="3.2" fill="#FFF6D8" />
        <path d="M33 18 L45 8 L57 18 Z" fill="#14303A" />
      </svg>
      <svg className="poster-scene__sea" viewBox="0 0 1200 16" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 6 Q30 0 60 6 T120 6 T180 6 T240 6 T300 6 T360 6 T420 6 T480 6 T540 6 T600 6 T660 6 T720 6 T780 6 T840 6 T900 6 T960 6 T1020 6 T1080 6 T1140 6 T1200 6 V16 H0 Z" />
      </svg>
    </div>
  );
}
