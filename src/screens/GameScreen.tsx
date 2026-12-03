/* Layout and component styles. Colors come from theme.css. */
body { margin: 0; background: var(--fog); color: var(--ink); font-family: var(--font-body); }
/* Fog wisps: soft white bands across the page. One small SVG, no image files. It repeats down the page and
   scales with the width. To turn it off, delete this rule.
   To tune the bands, edit --fog-wisps below: opacity='0.92' on the <g> (0 to 1, was 0.85) sets how white they are;
   ry= on each ellipse sets how tall each band is (was 36-42); stdDeviation='27' sets how soft the edges are (was 30);
   fill='%23DFECF1' on the first rect is the page color between the bands (was %23E4F0F4). */
body { background: var(--fog-wisps) top center / 100% auto repeat-y, var(--fog); }
/* Paper grain: its own layer, behind everything, so its strength is one number.
   --grain: 0 = none, 0.07 = the old subtle grain, 0.5 = very strong. */
:root { --grain: 0.2; }
[data-look="dusk"] { --grain: 0; }
body::before { content: ''; position: fixed; inset: 0; z-index: -1; pointer-events: none; opacity: var(--grain);
  background: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%22300%22%20height%3D%22300%22%3E%3Cfilter%20id%3D%22n%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.85%22%20numOctaves%3D%223%22%20stitchTiles%3D%22stitch%22/%3E%3CfeColorMatrix%20values%3D%220%200%200%200%200.24%20%200%200%200%200%200.35%20%200%200%200%200%200.5%20%200%200%200%201%200%22/%3E%3C/filter%3E%3Crect%20width%3D%22300%22%20height%3D%22300%22%20filter%3D%22url%28%23n%29%22/%3E%3C/svg%3E") repeat; }
:root { --fog-wisps: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='800' viewBox='0 0 400 800'%3E%3Cfilter id='b' x='-50%' y='-50%' width='200%' height='200%'%3E%3CfeGaussianBlur stdDeviation='27'/%3E%3C/filter%3E%3Crect width='400' height='800' fill='%23DFECF1'/%3E%3Cg filter='url(%23b)' fill='white' opacity='0.92'%3E%3Cellipse cx='60' cy='120' rx='190' ry='56'/%3E%3Cellipse cx='340' cy='330' rx='200' ry='53'/%3E%3Cellipse cx='80' cy='560' rx='210' ry='58'/%3E%3Cellipse cx='330' cy='740' rx='190' ry='51'/%3E%3C/g%3E%3C/svg%3E"); }
button, textarea { font-family: inherit; color: inherit; }
button { cursor: pointer; }
button:disabled { cursor: default; }
h1, h2, p { margin: 0; }
.serif, h1, .day__date, .fleet__name, .row__num, .stats strong, .log__range, .log__empty { font-family: var(--font-display); font-weight: 500; }

/* ---------- shared ---------- */
.screen { box-sizing: border-box; max-width: 420px; min-height: 100vh; margin: 0 auto; padding: 8px 14px 16px; display: flex; flex-direction: column; gap: 12px; }
.screen-head { display: flex; align-items: center; justify-content: space-between; min-height: 56px; padding-left: 6px; }
.screen-head--end { justify-content: flex-end; }
.screen-head h1 { font-size: 24px; }
.screen-head p { font-size: 13px; color: var(--ink-soft); margin-top: 2px; }
.icon-btn { width: 44px; height: 44px; border: 0; border-radius: 12px; background: transparent; display: flex; align-items: center; justify-content: center; font-size: 20px; }
.icon-btn:disabled { opacity: 0.35; }
.primary-btn { height: 52px; border: 0; border-radius: 14px; background: var(--ink); color: var(--on-ink); font-size: 16px; font-weight: 600; }
.primary-btn:disabled { background: var(--disabled); color: var(--ink); }
.primary-btn--small { height: 44px; padding: 0 18px; border-radius: 12px; font-size: 14px; }
.outline-btn { min-height: 44px; padding: 0 14px; border-radius: 12px; border: 1px solid var(--outline); background: transparent; font-size: 14px; font-weight: 600; }
.outline-btn:disabled { opacity: 0.5; }
.link-btn { min-height: 44px; padding: 0 8px; border: 0; background: transparent; font-size: 13px; text-decoration: underline; }
.link-btn:disabled { opacity: 0.5; }
.segmented { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 4px; padding: 4px; border-radius: 14px; background: var(--track); }
.segmented button { min-height: 40px; border: 0; border-radius: 10px; background: transparent; font-size: 13px; font-weight: 600; }
.segmented .is-on { background: var(--ink); color: var(--on-ink); }
.pills { display: flex; gap: 8px; }
.pills button { min-height: 44px; padding: 0 16px; border-radius: 12px; border: 1px solid var(--outline-soft); background: transparent; font-size: 14px; font-weight: 500; }
.pills .is-on { background: var(--ink); border-color: var(--ink); color: var(--on-ink); }
.pills button:disabled { opacity: 0.5; }
.eyebrow { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-muted); }

/* ---------- top bar ---------- */
.topbar { display: grid; grid-template-columns: 88px 1fr 88px; align-items: center; min-height: 56px; }
.topbar__side { display: flex; }
.topbar__side--right { justify-content: flex-end; }
.topbar__title { text-align: center; }
.topbar__title h1 { font-size: 22px; line-height: 1.1; }
.topbar__title p { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-muted); margin-top: 2px; }

/* ---------- slot sizes per difficulty ---------- */
.game--easy, .game--practice-easy { --slot-w: 56px; --slot-h: 46px; --slot-gap: 8px; }
.game--hard, .game--practice-hard { --slot-w: 48px; --slot-h: 44px; --slot-gap: 6px; }

/* ---------- fog card ---------- */
.fog-card { position: relative; overflow: hidden; background: var(--panel); border-radius: 18px; padding: 10px 10px 12px; }
.fog-card__label { font-size: 12px; font-weight: 500; color: var(--ink-muted); text-align: center; }
.fog-card__row { display: flex; justify-content: center; gap: var(--slot-gap); padding: 14px 0 6px; }
.fog-spot { width: var(--slot-w); height: var(--slot-h); border-radius: 12px; display: flex; align-items: center; justify-content: center; background: var(--fog-spot); box-shadow: 0 0 14px 6px var(--fog-glow); }
.fog-spot--shown { background: var(--lantern-pale); box-shadow: 0 0 0 2px var(--lantern); }
/* A faint ship shape while the fleet is hidden. It fades in each time the shape changes. */
.fog-spot__shape { display: flex; filter: grayscale(1) blur(0.4px); opacity: 0.3; animation: shapeIn 1200ms ease both; }
.fog-card .cloud { top: 30px; height: 64px; opacity: 0.78; }
.fog-card .cloud--left { left: -12%; animation: fogDrift 9s ease-in-out infinite; }
.fog-card .cloud--right { right: -12%; animation: fogDrift 11s ease-in-out infinite reverse; }
.fog-card--lifting .cloud { top: -30%; height: 160%; }

/* ---------- board ---------- */
.board { display: flex; flex-direction: column; gap: 2px; padding: 6px 4px; margin: -6px -4px; } /* no inner scroll: the page does all the scrolling */
.row { display: flex; align-items: center; gap: 8px; padding: 2px 6px; border-radius: 14px; }
.row--current { background: var(--row-current); box-shadow: 0 0 0 2px var(--lantern), 0 0 16px var(--lantern-glow-row); }
.row__num { width: 18px; text-align: center; font-style: italic; font-size: 14px; color: var(--ink-muted); }
.row__slots { flex: 1; display: flex; justify-content: center; gap: var(--slot-gap); }

/* One strip of water per row. Back layer, then the ships, then the front layer on top. */
.sea { position: relative; overflow: hidden; display: flex; gap: var(--slot-gap); padding: 0 6px; border-radius: 12px; }
.sea__back { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.sea__front { position: absolute; left: -8px; bottom: 0; width: calc(100% + 16px); height: 8px; pointer-events: none; }
.sea--current { background: var(--sea-current); }
.sea--current .sea__back path { fill: var(--wave-current-back); }
.sea--current .sea__front path { fill: var(--wave-current-front); }
.sea--past .sea__back path { fill: var(--wave-past-back); }
.sea--past .sea__front path { fill: var(--wave-past-front); }
.sea--empty .sea__back path { fill: var(--wave-empty-back); }
.sea--empty .sea__front path { fill: var(--wave-empty-front); }

.slot { position: relative; width: var(--slot-w); height: var(--slot-h); padding: 0; border: 0; border-radius: 10px; background: transparent; display: flex; align-items: center; justify-content: center; }
.slot--next::after { content: ''; position: absolute; left: 22%; right: 22%; top: 5px; height: 3px; border-radius: 2px; background: var(--lantern-deep); opacity: 0.7; } /* where the next ship lands */
.slot__boat { display: flex; transform: translateY(1px); animation: sailIn 380ms cubic-bezier(0.2, 0.9, 0.3, 1) both; } /* translateY = how deep the ship sits */
.slot__bob { display: flex; }

/* The current row is alive: ships bob, each a little out of step, and the front wave rocks. */
.row--current .slot__bob { animation: bob 2600ms ease-in-out infinite; animation-delay: calc(var(--i) * -450ms); }
.row--current .sea__front { animation: swell 3400ms ease-in-out infinite; }
@keyframes sailIn { from { opacity: 0; transform: translate(-16px, 1px); } to { opacity: 1; transform: translate(0, 1px); } }
@keyframes bob { 0%, 100% { transform: translateY(0) rotate(-1.5deg); } 50% { transform: translateY(-2px) rotate(1.5deg); } }
@keyframes swell { 0%, 100% { transform: translateX(-6px); } 50% { transform: translateX(6px); } }
@keyframes shapeIn { from { opacity: 0; } to { opacity: 0.3; } }

.pegs { display: grid; grid-template-columns: repeat(2, 10px); gap: 4px; width: 24px; }
.pegs--wide { grid-template-columns: repeat(3, 10px); width: 38px; }
.peg { display: inline-block; box-sizing: border-box; width: 10px; height: 10px; border-radius: 50%; }
.peg--exact { background: var(--ink); }
.peg--near { border: 2px solid var(--ink); }
.peg--miss { background: var(--peg-miss); }
.peg--blank { background: var(--peg-blank); }
/* Newest row: dots pop in one after another. --i is the dot's position, set in Board.tsx. */
.peg--reveal { animation: pegIn 240ms ease-out both; animation-delay: calc(var(--i) * 130ms); }
@keyframes pegIn { from { opacity: 0; transform: scale(0.2); } 70% { transform: scale(1.25); } to { opacity: 1; transform: scale(1); } }

.legend { display: flex; align-items: center; gap: 14px; padding: 0 4px; font-size: 12px; color: var(--ink-soft); }
.legend span { display: flex; align-items: center; gap: 6px; }
.legend strong { margin-left: auto; font-weight: 600; }

/* ---------- picker ---------- */
.picker { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
.picker__btn { min-height: 62px; padding: 2px 0 4px; border: 2px solid transparent; border-radius: 12px; background: var(--paper); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.picker__btn:active:not(:disabled) { transform: scale(0.94); background: var(--lantern-pale); }
.picker__btn--out { background: var(--ruled-out); }
.picker__btn--out .picker__name { text-decoration: line-through; }
.picker__name { font-size: 11px; }
.actions { position: relative; display: flex; align-items: center; justify-content: space-between; }
.actions__left { display: flex; gap: 8px; }
/* The "are you sure" bubble sits above the buttons, so a quick second tap still lands on Replay. */
.confirm { position: absolute; left: 0; right: 0; bottom: calc(100% + 8px); z-index: 2; padding: 12px 14px; border-radius: 14px; background: var(--paper); box-shadow: 0 0 0 1px var(--disabled), 0 8px 24px var(--shadow); display: flex; flex-direction: column; gap: 10px; font-size: 14px; }
.confirm__buttons { display: flex; justify-content: flex-end; gap: 8px; }

/* ---------- end of the day ---------- */
.day-panel { display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: 16px; background: var(--panel); animation: shipIn 500ms ease both; }
.day-panel--still { animation: none; } /* opened already finished: no slide-in when switching modes */
.day-panel h2 { font-family: var(--font-display); font-weight: 500; font-size: 24px; text-align: center; }
.day-panel__note { font-size: 12px; text-align: center; color: var(--ink-soft); }

/* The finished board: dashed frame, tag on top, and no taps. It should not look like a live game. */
.board-final { display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 16px; border: 2px dashed var(--line-dashed); background: var(--panel); }
.board-final__tag { text-align: center; font-size: 12px; font-weight: 600; letter-spacing: 0.04em; color: var(--ink-muted); }
.board-final .board { pointer-events: none; }
/* What this game earned: creature on the left, streak boat on the right. A spot lights up when earned. */
.earned { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.earned__slot { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 8px; border-radius: 14px; border: 2px dashed var(--line-dashed); text-align: center; color: var(--ink-soft); }
.earned__slot.is-lit { border: 2px solid var(--lantern); background: var(--lantern-pale); color: var(--ink); box-shadow: 0 0 14px var(--lantern-glow); }
.earned__slot strong { font-family: var(--font-display); font-weight: 500; font-size: 17px; }
.earned__slot p { font-size: 12px; line-height: 1.3; }
.day-panel__links { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }

/* ---------- streak repair (RepairCard) ---------- */
.repair { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 8px; border-radius: 14px; border: 2px dashed var(--line-dashed); text-align: center; color: var(--ink-soft); }
.repair.is-lit { border: 2px solid var(--lantern); background: var(--lantern-pale); color: var(--ink); box-shadow: 0 0 14px var(--lantern-glow); }
.repair__text { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.repair strong { font-family: var(--font-display); font-weight: 500; font-size: 17px; color: var(--ink); }
.repair p { font-size: 12px; line-height: 1.3; }
.repair button { margin-top: 5px; }
.repair--wide { flex-direction: row; gap: 14px; padding: 14px 16px; border-radius: 16px; border: 0; background: var(--paper); text-align: left; }
.repair--wide.is-lit { border: 0; background: var(--lantern-pale); box-shadow: 0 0 0 2px var(--lantern), 0 0 14px var(--lantern-glow); }
.repair--wide .repair__text { align-items: flex-start; }
.repair--wide svg { flex-shrink: 0; }

/* ---------- test game (config.ts) ---------- */
.is-test .board { background: var(--test-board); border-radius: 16px; }
.is-test .row__num { color: var(--test-light); }
.is-test .peg--blank, .is-test .peg--miss { background: var(--test-peg); }
.is-test .peg--exact { background: var(--test-light); }
.is-test .peg--near { border-color: var(--test-light); }
.test-tag { align-self: center; padding: 2px 10px; border-radius: 999px; background: var(--test-board); color: var(--test-light); font-size: 12px; font-weight: 600; }

/* ---------- harbor log ---------- */
.log__filters { display: flex; justify-content: space-between; }
.log__week { display: flex; align-items: center; gap: 6px; }
.log__range { flex: 1; text-align: center; font-size: 17px; padding: 14px 8px; border-radius: 14px; background: var(--paper); }
.log__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.day { min-height: 104px; padding: 8px 4px; border: 2px solid transparent; border-radius: 14px; background: var(--paper); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
.day__weekday { font-size: 12px; color: var(--ink-muted); }
.day__date { font-size: 20px; line-height: 1.15; }
.day__status { margin-top: 4px; font-size: 12px; font-weight: 600; }
.day__mode { font-size: 11px; color: var(--ink-muted); white-space: nowrap; }
.day__date + .day__mode { margin-top: 4px; }
.day__mode b { font-weight: 600; }
.day__mode.is-done { color: var(--ink); font-weight: 600; }
.day--today { background: var(--lantern-pale); border-color: var(--lantern); box-shadow: 0 0 14px var(--lantern-glow); }
.day--today .day__status, .day--perfect .day__status { color: var(--gold-text); }
.day--none { background: var(--day-empty); border: 2px dashed var(--line-dashed); opacity: 0.7; }
.log__empty { text-align: center; padding: 28px 12px; font-style: italic; font-size: 17px; color: var(--ink-muted); }

/* ---------- fleet ---------- */
.averages { width: 100%; border-collapse: collapse; border-radius: 16px; background: var(--paper); font-size: 13px; }
.averages caption { padding: 0 6px 6px; text-align: left; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-muted); }
.averages th, .averages td { padding: 8px 12px; text-align: left; font-weight: 500; }
.averages thead th { font-size: 12px; color: var(--ink-soft); }
.averages tbody tr { border-top: 1px solid var(--line); }
.averages strong { font-family: var(--font-display); font-weight: 500; font-size: 20px; }
.averages span { font-size: 12px; color: var(--ink-soft); }
.sightings { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; padding: 8px; border-radius: 18px; background: var(--water); }
.sighting { padding: 4px 0 6px; border: 2px solid transparent; border-radius: 14px; background: transparent; display: flex; flex-direction: column; align-items: center; gap: 2px; }
.sighting.is-on { background: var(--picked); border-color: var(--lantern-deep); }
.sighting__counts { display: flex; gap: 4px; }
.sighting__counts i { min-width: 20px; height: 20px; padding: 0 5px; box-sizing: border-box; border-radius: 10px; background: var(--paper); font-style: normal; font-size: 11px; font-weight: 600; line-height: 20px; text-align: center; }
.sighting__counts i + i { background: var(--ink); color: var(--on-ink); }
.harbor { position: relative; width: 100%; height: 515px; margin: 0 auto; overflow: hidden; border-radius: 18px; background: var(--water); }
.harbor__boat { position: absolute; width: 72px; height: 64px; padding: 0; border: 2px solid transparent; border-radius: 14px; background: transparent; display: flex; align-items: center; justify-content: center; }
.harbor__boat.is-on { background: var(--picked); border-color: var(--lantern-deep); }
.fleet__detail { background: var(--paper); border-radius: 16px; padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; }
.fleet__detail-top, .fleet__item { display: flex; align-items: center; gap: 14px; }
.fleet__icon { flex-shrink: 0; width: 62px; height: 56px; border-radius: 12px; background: var(--water); display: flex; align-items: center; justify-content: center; }
.fleet__icon--big { width: 80px; height: 70px; border-radius: 14px; }
.fleet__name { font-size: 19px; line-height: 1.2; }
.fleet__how { font-size: 13px; color: var(--ink-soft); white-space: nowrap; }
.fleet__note { font-size: 13px; line-height: 1.35; margin-top: 4px; }
.fleet__status { font-size: 12px; font-weight: 600; margin-top: 4px; color: var(--ink-soft); }
.fleet__status.is-earned { color: var(--gold-text); }
.fleet__tip { font-size: 12px; font-style: italic; text-align: center; color: var(--ink-soft); }
.fleet__years { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding-top: 10px; border-top: 1px solid var(--line); }
.fleet__years .is-on { border-radius: 10px; background: var(--lantern-pale); box-shadow: 0 0 0 1px var(--lantern); color: var(--ink); } /* the colorway in use */
.fleet__years > * { border: 0; background: transparent; font: inherit; cursor: pointer; padding: 4px 0; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 12px; color: var(--ink-soft); }
.fleet__list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.fleet__item { background: var(--paper); border-radius: 14px; padding: 10px 12px; }
.fleet__item-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
/* Boats: the requirement goes on its own line under the name and wraps inside the card. */
.fleet__item-head--stacked { flex-direction: column; align-items: flex-start; gap: 2px; }
.fleet__item-head--stacked .fleet__how { white-space: normal; }

/* ---------- results ---------- */
.stats { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; padding: 14px 4px; border-radius: 16px; background: var(--paper); text-align: center; }
.stats div { padding: 0 4px; display: flex; flex-direction: column; gap: 2px; font-size: 12px; color: var(--ink-soft); }
.stats div + div { border-left: 1px solid var(--line); }
.stats strong { font-size: 28px; line-height: 1; color: var(--ink); margin-bottom: 4px; }

/* ---------- replay: everything grey, so it's clear this game doesn't count ---------- */
.is-replay .fog-card, .is-replay .board, .is-replay .picker, .is-replay .legend .peg { filter: grayscale(1); }
.is-replay.is-test .board { background: var(--replay-board); }
.is-replay .replay-btn { font-weight: 800; border-width: 2px; border-color: var(--ink); }
.day-panel__replay { margin-top: -6px; text-align: center; font-size: 14px; font-weight: 600; color: var(--ink-muted); }

/* ---------- dev bar (localhost only) ---------- */
.devbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; padding: 6px 8px; background: var(--soot); color: var(--on-ink); font-size: 12px; }
.devbar a { color: var(--on-ink); font-weight: 700; }
.devbar__note { flex-basis: 100%; text-align: center; opacity: 0.8; }
.devbar button { padding: 4px 10px; border-radius: 8px; border: 1px solid var(--on-ink); background: transparent; color: var(--on-ink); font-size: 12px; font-weight: 600; }

/* ---------- the moment a game ends ---------- */
/* The winning row lights up gold once its pegs are in, and its ships do a little hop. */
.row--found { animation: foundGlow 1600ms ease 700ms both; }
.row--found .slot__bob { animation: hop 700ms ease-in-out 2; animation-delay: calc(900ms + var(--i) * 120ms); }
.row--missed { animation: missedFade 900ms ease 700ms both; }
@keyframes foundGlow {
  0%   { background: transparent; box-shadow: none; }
  40%  { background: var(--lantern-pale); box-shadow: 0 0 0 2px var(--lantern), 0 0 22px var(--lantern-glow); }
  100% { background: var(--lantern-pale); box-shadow: 0 0 0 2px var(--lantern), 0 0 14px var(--lantern-glow); }
}
@keyframes hop { 0%, 100% { transform: translateY(0); } 40% { transform: translateY(-6px) rotate(-3deg); } }
@keyframes missedFade { to { opacity: 0.6; } }

/* The banner where Log guess was. */
.end-banner { box-sizing: border-box; height: 52px; flex: none; padding: 4px 14px; border: 0; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; animation: bannerIn 600ms cubic-bezier(.2, 1.4, .4, 1) 600ms both; }
.end-banner strong { font-family: var(--font-display); font-weight: 500; font-size: 19px; line-height: 1.1; }
.end-banner span { font-size: 12px; line-height: 1.2; }
.end-banner--won { background: var(--lantern-pale); box-shadow: 0 0 0 2px var(--lantern), 0 0 18px var(--lantern-glow); color: var(--ink); }
.end-banner--lost { background: var(--panel); color: var(--ink); box-shadow: 0 0 0 1px var(--line-dashed); }
@keyframes bannerIn { from { opacity: 0; transform: scale(0.85); } to { opacity: 1; transform: scale(1); } }

/* "Already played": a short shake and a different color, then it goes back to Log guess. */
.primary-btn--repeat { background: var(--peach); color: var(--peach-ink); animation: shake 380ms ease; } /* "Already played": burnt peach */
@keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }

/* ---------- feedback under each ship (Easy, and Practice when chosen) ---------- */
/* The marks sit on the water at the bottom of the row, one under each spot. */
.spot-marks { position: absolute; left: 0; right: 0; bottom: 2px; display: flex; gap: var(--slot-gap); padding: 0 6px; pointer-events: none; z-index: 2; }
.spot-marks__cell { width: var(--slot-w); display: flex; justify-content: center; }
.peg--small { width: 8px; height: 8px; }
.peg--near.peg--small { border-width: 2px; }
.spot-marks .peg--miss { width: 5px; height: 5px; margin-top: 1.5px; background: var(--ink); opacity: 0.3; }
.legend .peg--miss.peg--small { width: 5px; height: 5px; background: var(--ink); opacity: 0.3; }
.pegs--none { width: 0; }
.legend__note { margin-top: -4px; text-align: center; font-size: 12px; color: var(--ink-muted); }

/* Easy has 5 ships, so the picker has 5 columns. */
.picker--5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }

/* Practice: the feedback toggle under the mode switch. */
.feedback-toggle { display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 12px; color: var(--ink-muted); }
.feedback-toggle button { padding: 5px 10px; border-radius: 999px; border: 1px solid var(--outline-soft); background: transparent; color: var(--ink); font-size: 12px; font-weight: 600; }
.feedback-toggle button.is-on { background: var(--ink); border-color: var(--ink); color: var(--on-ink); }

/* ---------- anchors under each ship (Easy, and Practice "Under each ship") ---------- */
.spot-marks { bottom: 0; }
.spot-anchor { display: flex; }
.spot-anchor--reveal { animation: anchorDrop 320ms cubic-bezier(.3, 1.5, .5, 1) both; animation-delay: calc(var(--i) * 140ms); }
@keyframes anchorDrop { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
.anchor-mark--exact .anchor-mark__edge { stroke: var(--paper); }
.anchor-mark--exact .anchor-mark__body { stroke: var(--soot); }
.anchor-mark--near .anchor-mark__edge { stroke: var(--soot); }
.anchor-mark--near .anchor-mark__body { stroke: #FFFFFF; }
.legend .anchor-mark { flex: none; }
.legend__none { color: var(--ink-muted); }
/* With anchors the legend has three items; let the guess count drop to its own line instead of squeezing. */
.legend { flex-wrap: wrap; row-gap: 4px; }
.legend span, .legend strong { white-space: nowrap; }
.legend strong { margin-left: auto; }

/* ---------- Hard: small anchors in the totals grid ---------- */
.pegs { grid-template-columns: repeat(2, 13px); }
.pegs--wide { grid-template-columns: repeat(3, 13px); }
.pegs .peg--miss, .pegs .peg--blank { width: 5px; height: 5px; margin: 4px; }
.mini-anchor { display: flex; width: 13px; height: 13px; font-style: normal; }
.mini-anchor svg { stroke-width: 3; }
.mini-anchor--exact svg { stroke: var(--soot); }
.mini-anchor__edge { display: none; }
.mini-anchor--near svg { stroke: #FFFFFF; }
.mini-anchor--near .mini-anchor__edge { display: inline; stroke: var(--soot); stroke-width: 6; }
.legend .mini-anchor { flex: none; }

/* ---------- fleet section headers ---------- */
.fleet__section-head { display: flex; flex-direction: column; gap: 2px; padding: 0 4px; }
.fleet__section-head h2 { font-family: var(--font-display); font-weight: 500; font-size: 20px; margin: 0; }
.fleet__section-head p { margin: 0; font-size: 13px; color: var(--ink-muted); }
.fleet__key { display: flex; gap: 14px; margin-top: 4px; font-size: 12px; color: var(--ink-muted); }
.fleet__key span { display: flex; align-items: center; gap: 5px; }
.fleet__key i { width: 16px; height: 16px; border-radius: 8px; background: var(--paper); box-shadow: 0 0 0 1px var(--line); }
.fleet__key i.is-hard { background: var(--ink); box-shadow: none; }

/* ---------- new colors and the Fleet Admiral cup ---------- */
.new-colors, .trophy-card { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 16px; background: var(--panel); border: 2px dashed var(--line-dashed); }
.new-colors { background: var(--lantern-pale); border: 2px solid var(--lantern); }
.new-colors__boats { display: flex; flex: none; }
.new-colors__boats > * + * { margin-left: -14px; }
.new-colors strong, .trophy-card strong { font-family: var(--font-display); font-weight: 500; font-size: 18px; }
.new-colors p, .trophy-card p { margin: 2px 0 0; font-size: 13px; color: var(--ink-muted); }
.trophy-card svg { flex: none; }
.trophy-card.is-lit { background: var(--lantern-pale); border: 2px solid var(--lantern); box-shadow: 0 0 16px var(--lantern-glow); }

/* Ship names in the picker: color on top, ship below. */
.picker__name { display: flex; flex-direction: column; align-items: center; line-height: 1.15; }
.picker__name b { font-weight: 700; }

/* One line under the mode buttons saying how feedback works. */
.mode-line { margin: -4px 0 0; text-align: center; font-size: 12px; color: var(--ink-muted); }
.share-btn { align-self: center; }

/* The key to the emoji in the copied result, right under the Copy button. */
.share-key { margin: -6px 0 0; text-align: center; font-size: 12px; color: var(--ink-muted); }

/* ---------- bigger anchors ---------- */
/* Width = columns x 16px + the gaps between them, so the third anchor isn't cut off. */
.pegs { grid-template-columns: repeat(2, 16px); gap: 3px; width: 35px; }
.pegs--wide { grid-template-columns: repeat(3, 16px); width: 54px; }
.pegs--none { width: 0; }
.mini-anchor { width: 16px; height: 16px; }
/* A dot for every spot without an anchor, so a row with no matches still shows something. */
.pegs .peg--miss, .pegs .peg--blank { margin: 5.5px; }

/* ---------- carry toggle ---------- */
.carry-toggle { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 12px; color: var(--ink-muted); cursor: pointer; }
.carry-toggle input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.carry-toggle__switch { flex: none; width: 30px; height: 18px; border-radius: 9px; background: var(--disabled); position: relative; transition: background 150ms; }
.carry-toggle__switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; transition: transform 150ms; }
.carry-toggle input:checked + .carry-toggle__switch { background: var(--ink); }
.carry-toggle input:checked + .carry-toggle__switch::after { transform: translateX(12px); }
.carry-toggle input:focus-visible + .carry-toggle__switch { outline: 2px solid var(--lantern); outline-offset: 2px; }

/* ---------- where the ships sit ---------- */
.play-area { display: flex; flex-direction: column; gap: 10px; }
.play-area__board { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
/* Phones: the picker stays on screen at the bottom, like a keyboard. */
.play-area .picker { position: sticky; bottom: 0; z-index: 5; padding: 8px 0 calc(8px + env(safe-area-inset-bottom)); background: var(--fog); box-shadow: 0 -8px 12px -8px var(--shadow); }
/* The tray runs edge to edge on phones, on the same dark color as the chosen Bay / Open Sea button; the ship
   buttons keep their own color. (Wide screens put the tray beside the board instead, see below.) */
.play-area .picker { margin-inline: calc(50% - 50vw); padding-inline: calc(50vw - 50% + 6px); background: var(--ink); box-shadow: 0 -6px 14px -6px var(--shadow); }
[data-look="dusk"] .play-area .picker { background: color-mix(in srgb, var(--fog) 40%, #16263A); }
/* Wide screens (iPad, desktop): a column of ships on the left, beside the board. */
@media (min-width: 700px) {
  .screen.game { max-width: 560px; }
  .play-area { flex-direction: row; align-items: flex-start; gap: 14px; }
  .play-area__board { flex: 1; }
  .play-area .picker { order: -1; grid-template-columns: 1fr; width: 92px; flex: none; position: sticky; top: 12px; bottom: auto; margin-inline: 0; padding: 0; box-shadow: none; background: transparent; }
  [data-look="dusk"] .play-area .picker { background: transparent; }
}

/* ---------- welcome card ---------- */
.intro { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 16px; background: var(--backdrop); backdrop-filter: blur(3px); animation: introIn 300ms ease both; transition: opacity 400ms ease; }
.intro--leaving { opacity: 0; }
@keyframes introIn { from { opacity: 0; } to { opacity: 1; } }
.intro__card { position: relative; box-sizing: border-box; width: 100%; max-width: 400px; max-height: 100%; max-height: calc(100dvh - 32px); overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 24px 20px 18px; border-radius: 22px; background: var(--paper); box-shadow: 0 12px 40px var(--shadow); text-align: center; }
.intro__date { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-muted); }
.intro h2 { margin: 0; font-family: var(--font-display); font-weight: 500; font-size: 26px; line-height: 1.15; }
.intro__fog { position: relative; overflow: hidden; width: 100%; padding: 20px 0 16px; border-radius: 18px; background: var(--panel); }
.intro__ghosts { position: relative; display: flex; justify-content: center; gap: 6px; opacity: 0.45; }
.intro__cloud { top: 18px; height: 56px; opacity: 0.8; z-index: 1; }
.intro__cloud--left { left: -14%; animation: fogDrift 9s ease-in-out infinite; }
.intro__cloud--right { right: -14%; animation: fogDrift 11s ease-in-out infinite reverse; }
.intro__ships { display: flex; justify-content: center; flex-wrap: wrap; gap: 4px; }
.intro__play { width: 100%; font-size: 18px; }
.intro__rules { margin: 0; padding-left: 20px; text-align: left; font-size: 14px; line-height: 1.45; display: flex; flex-direction: column; gap: 8px; }
.intro__key { display: flex; align-items: center; gap: 6px; margin-top: 2px; }
.intro__rules .mini-anchor { display: inline-flex; vertical-align: middle; margin: 0 1px; }

/* ---------- top bar icons: a gentle hint that they can be tapped ---------- */
/* Book and bottle float, every few seconds; the bottle a beat after the book. */
.icon-btn--bob svg { animation: iconBob 9s ease-in-out infinite; transform-origin: 50% 80%; }
.topbar__side--right .icon-btn--bob svg { animation-delay: 2.4s; }
@keyframes iconBob {
  0%, 80%, 100% { transform: translateY(0) rotate(0); }
  85% { transform: translateY(-2.5px) rotate(-4deg); }
  90% { transform: translateY(0) rotate(0); }
  95% { transform: translateY(-1px) rotate(2deg); }
}
/* The lighthouse: a warm glow swells around the lamp and fades, like a turn of the light. */
.icon-btn--beacon { position: relative; }
.icon-btn--beacon::before {
  content: ''; position: absolute; left: 50%; top: -1px; width: 34px; height: 34px; margin-left: -17px; border-radius: 50%;
  background: radial-gradient(circle, var(--lantern) 0%, var(--lantern-glow) 35%, transparent 70%);
  opacity: 0; pointer-events: none; animation: beacon 10s ease-in-out infinite 4s;
}
.icon-btn--beacon svg { position: relative; }
@keyframes beacon {
  0%, 85%, 100% { opacity: 0; transform: scale(0.6); }
  90% { opacity: 0.85; transform: scale(1); }
}
.icon-btn:hover, .icon-btn:focus-visible { background: var(--panel); }
/* People who ask their device for less motion get still icons. */
@media (prefers-reduced-motion: reduce) {
  .icon-btn--bob svg, .icon-btn--beacon::before { animation: none; }
}

/* ---------- harbor log: turning the page ---------- */
/* The ledger paper stays put; the week's rows slide in from the side you turned toward, like the next page. */
.log__list { overflow: hidden; }
.log__list--turn-next .day-row { animation: pageNext 860ms cubic-bezier(.2,.7,.3,1) both; }
.log__list--turn-prev .day-row { animation: pagePrev 860ms cubic-bezier(.2,.7,.3,1) both; }
.log__list--turn-next .day-row:nth-child(2), .log__list--turn-prev .day-row:nth-child(2) { animation-delay: 15ms; }
.log__list--turn-next .day-row:nth-child(3), .log__list--turn-prev .day-row:nth-child(3) { animation-delay: 30ms; }
.log__list--turn-next .day-row:nth-child(4), .log__list--turn-prev .day-row:nth-child(4) { animation-delay: 45ms; }
.log__list--turn-next .day-row:nth-child(5), .log__list--turn-prev .day-row:nth-child(5) { animation-delay: 60ms; }
.log__list--turn-next .day-row:nth-child(6), .log__list--turn-prev .day-row:nth-child(6) { animation-delay: 75ms; }
.log__list--turn-next .day-row:nth-child(7), .log__list--turn-prev .day-row:nth-child(7) { animation-delay: 90ms; }
.log__range--turn { animation: rangeFade 260ms ease-out both; }
@keyframes pageNext { from { opacity: 0; transform: translateX(36px); } to { opacity: 1; transform: none; } }
@keyframes pagePrev { from { opacity: 0; transform: translateX(-36px); } to { opacity: 1; transform: none; } }
@keyframes rangeFade { from { opacity: 0.2; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .log__list--turn-next .day-row, .log__list--turn-prev .day-row, .log__range--turn { animation: none; }
}

/* ---------- roomier board on phones ---------- */
/* Bigger ships in Easy (and Easy-sized Practice); Hard keeps its size to fit five across. */
.game--easy, .game--practice-easy { --slot-w: 66px; --slot-h: 54px; --slot-gap: 6px; }
/* The fog card: only as wide as its ships, and shorter. */
/* One height in every mode (Bay's), so switching Bay / Open sea / Practice never moves the page. */
.fog-card { align-self: center; min-width: 220px; padding: 6px 16px 8px; --fog-w: calc(var(--slot-w) * 0.72); --fog-h: calc(54px * 0.72); }
.fog-card__label { font-size: 11px; }
.fog-card__row { padding: 8px 0 2px; }
.fog-card .fog-spot { width: var(--fog-w); height: var(--fog-h); border-radius: 9px; }
.fog-card .cloud { top: 18px; height: 44px; }

/* ---------- win panel: Keep playing ---------- */
.day-panel__more { display: flex; flex-direction: column; align-items: center; gap: 8px; padding-top: 10px; border-top: 1px solid var(--line); }
.day-panel__more h3 { margin: 0; font-family: var(--font-display); font-weight: 500; font-size: 18px; }
.day-panel__more p { margin: 6px 0 0; font-size: 12px; color: var(--ink-muted); }

/* ---------- the albatross ---------- */
/* The albatross note floats over the fog card (no space of its own), so the board never jumps. */
.albatross-card .is-locked { filter: grayscale(1); opacity: 0.4; display: flex; }

/* Text buttons that carry a top-bar icon, so the icons up top become familiar. */
.with-icon { display: inline-flex; align-items: center; gap: 6px; }
.btn-icon { flex: none; }

/* ---------- score ---------- */
.stats__score strong { color: var(--ink); }
.stats__score span { font-weight: 700; color: var(--ink); }
.stats__note { margin: -6px 0 0; text-align: center; font-size: 12px; color: var(--ink-muted); }

/* ---------- after a loss: keep trying or reveal ---------- */
.lost-choice { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 12px; border-radius: 16px; background: var(--panel); border: 2px dashed var(--line-dashed); text-align: center; }
.lost-choice p { margin: 0; font-size: 14px; }
.lost-choice__buttons { display: flex; gap: 10px; }

/* ---------- a tapped creature's note, right under the grid ---------- */
.creature-note { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 16px; background: var(--paper); margin-top: -4px; }
.creature-note strong { font-family: var(--font-display); font-weight: 500; font-size: 18px; }
.creature-note p { margin: 2px 0 0; font-size: 13px; color: var(--ink-muted); }

/* ---------- fleet averages: guesses, hints, score, everyone ---------- */
.averages th, .averages td { padding: 8px 8px; }
.averages thead th { font-size: 11px; }
.averages__score strong { font-weight: 700; }
.averages__note { margin: -6px 0 0; padding: 0 6px; font-size: 12px; color: var(--ink-muted); }

/* ---------- spyglass ---------- */
/* A ship the spyglass spotted: a small spyglass on it, and a gold ring under it. It can't be moved. */
.slot--locked { box-shadow: inset 0 0 0 2px var(--lantern); background: var(--lantern-pale); }
.slot__spyglass { position: absolute; top: -10px; right: -12px; display: flex; pointer-events: none; }
.spyglass-btn { display: inline-flex; align-items: center; gap: 4px; padding: 0 10px 0 6px; }
.spyglass-btn small { font-weight: 500; color: var(--ink-muted); }
.spyglass-btn--golden { border: 2px solid var(--lantern); background: var(--lantern-pale); }
.spyglass-btn--golden small { color: var(--gold-text); }
.spyglass-note { margin: -4px 0 0; text-align: center; font-size: 12px; color: var(--ink-muted); }
/* Ship's stores: plain white card when there's nothing on hand, gold when there is (same as the repairs card). */
.spyglass-card { background: var(--paper); border: 2px solid transparent; }
.spyglass-card.is-lit { background: var(--lantern-pale); border: 2px solid var(--lantern); box-shadow: 0 0 16px var(--lantern-glow); }
.spyglass-btn { position: relative; }
.spyglass-btn__count { position: absolute; top: -8px; right: -8px; min-width: 20px; height: 20px; padding: 0 5px; box-sizing: border-box; border-radius: 10px; background: var(--lantern); color: var(--soot); font-size: 12px; font-weight: 800; line-height: 20px; text-align: center; box-shadow: 0 0 0 2px var(--fog); }

/* ---------- dragging ships in the current row ---------- */
.slot--movable { touch-action: none; cursor: grab; } /* so a finger drag moves the ship instead of scrolling */
.slot--dragging { z-index: 5; cursor: grabbing; }
.slot--dragging .slot__boat { pointer-events: none; animation: none; filter: drop-shadow(0 6px 6px var(--shadow)); transition: none; }
.slot--drop { box-shadow: inset 0 0 0 2px var(--lantern-deep); background: var(--lantern-pale); }
/* Nothing picked: the note keeps its space but can't be seen (so the page doesn't jump). */
.creature-note--empty { visibility: hidden; }

/* ---------- note flags (the player's own notes on finished rows) ---------- */
/* At the top right of its spot, like the mockup: in front of the ship so busy sails can't hide it.
   Rises when it changes. */
/* bottom 31.25% = the deck line (hull top is at 22 of the ship drawing's 32 units), so the pole stands on deck. */
.note-flag { position: absolute; left: 60%; bottom: 31.25%; display: flex; z-index: 2; pointer-events: none; transform-origin: bottom center; animation: flag-rise 0.35s ease-out; }
.slot--notable { cursor: pointer; }
@keyframes flag-rise { from { transform: translateY(14px) scaleY(0.4); opacity: 0; } to { transform: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .note-flag { animation: none; } }
.legend__notes { border: 0; background: none; padding: 0 2px; font: inherit; font-size: 12px; font-weight: 700; color: var(--ink-muted); text-decoration: underline dotted; text-underline-offset: 3px; cursor: pointer; }
.notes-tip { margin: 2px 0 0; text-align: center; font-size: 12px; color: var(--ink-muted); }
.notes-modal { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 20px; background: var(--backdrop); }
.notes-modal__card { width: 100%; max-width: 360px; display: flex; flex-direction: column; gap: 10px; padding: 20px; border-radius: 20px; background: var(--paper); box-shadow: 0 12px 40px var(--shadow); color: var(--ink); }
.notes-modal__card h2 { margin: 0; font-family: var(--font-display); font-weight: 500; font-size: 22px; }
.notes-modal__card p { margin: 0; font-size: 14px; }
.notes-modal__key { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; font-size: 14px; }
.notes-modal__key li { display: flex; align-items: center; gap: 10px; }
.intro__flag { display: inline-block; vertical-align: middle; margin: 0 2px; }
.outline-btn small { font-weight: 500; color: var(--ink-muted); margin-left: 2px; }
/* Keeps its space but can't be seen or tapped (during the end banner). */
.actions--holding { visibility: hidden; }

/* ---------- ship panel: your own "out" marks, and the Lookout's moment ---------- */
.picker__btn { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }
.picker__btn--noted { background: var(--ruled-out); }
.picker__btn--justout { animation: lookout-out 0.7s ease-out; }
.picker__btn--out .picker__name { text-decoration: line-through; }
@keyframes lookout-out {
  0% { box-shadow: 0 0 0 3px var(--lantern), 0 0 16px var(--lantern-glow); background: var(--lantern-pale); }
  60% { box-shadow: 0 0 0 3px var(--lantern), 0 0 16px var(--lantern-glow); }
  100% { box-shadow: none; }
}
@media (prefers-reduced-motion: reduce) { .picker__btn--justout { animation: none; } }

/* Practice Bay with totals only: the two extra rows fade in */
.row--extra { animation: row-in 0.3s ease-out; }
@keyframes row-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .row--extra { animation: none; } }
/* Practice: a dashed border around the board, so it never looks like the daily game */
/* An outline, not a border, so the board keeps its full width (a border squeezed the anchor column). */
.play-area--practice { outline: 2px dashed var(--line-dashed); outline-offset: 6px; border-radius: 18px; }

/* ---------- Bay and Open sea: the water tells you where you are ---------- */
/* Bay (easy): lighter, calmer water. */
.game--easy, .game--practice-easy {
  --wave-current-back: #C4DDDF; --wave-current-front: #95BEC3;
  --wave-past-back: #D3E3E3;    --wave-past-front: #B5CFD1;
}
/* Open sea (hard): deeper blue, but kept medium so the dark hulls and black anchors stay readable. */
.game--hard, .game--practice-hard {
  --wave-current-back: #9EBCC9; --wave-current-front: #6C93A6;
  --wave-past-back: #AFC7D1;    --wave-past-front: #86A7B7;
  --wave-empty-back: #CCD9DD;   --wave-empty-front: #BCCDD3;
}

/* Win-screen cards open Your fleet at that creature or boat */
.earned__slot--tap { cursor: pointer; }
.earned__slot--tap > div::after { content: 'See in fleet →'; display: block; margin-top: 4px; font-size: 12px; font-weight: 700; color: var(--ink-muted); }
.earned__slot--animal > div::after { content: 'See your sightings →'; }
.earned__slot--tap:active { transform: scale(0.98); }

/* After a win: the next unplayed past day */
.next-banner { display: flex; align-items: center; gap: 6px; padding: 4px 4px 4px 6px; border-radius: 14px; background: var(--lantern-pale); box-shadow: 0 0 0 2px var(--lantern); animation: row-in 0.3s ease-out; }
.next-banner__go { margin: 0; display: flex; align-items: center; flex: 1; min-height: 44px; border: 0; background: none; font: inherit; font-weight: 700; color: var(--ink); text-align: left; padding: 0 8px; cursor: pointer; }
.next-banner__close { width: 44px; height: 44px; border: 0; background: none; color: var(--ink-muted); font-size: 16px; cursor: pointer; }
.day-panel__past { margin: -6px 0 0; text-align: center; font-size: 13px; color: var(--ink-muted); }

/* ---------- end of game: the fleet sails home (win) or shrinks into the fog (loss) ---------- */
.board--sail .row .slot__bob { animation: sail-home 2.05s ease-in forwards; animation-delay: calc(var(--end-hold, 0ms) + var(--row, 0) * 70ms); }
.board--sink .row .slot__bob { animation: sink-away 0.9s ease-in forwards; animation-delay: calc(var(--end-hold, 0ms) + var(--row, 0) * 60ms); }
.row .spot-marks, .row .pegs, .note-flag { transition: opacity 0.3s; }
/* Anchors, pegs and note flags step aside while the ships leave, and come back once the popup opens. */
.board--sail .note-flag, .board--sink .note-flag,
.board--sail .spot-marks, .board--sink .spot-marks,
.board--sail .pegs, .board--sink .pegs { animation: marksOut 0.2s ease var(--end-hold, 0ms) forwards; }
@keyframes marksOut { to { opacity: 0; } }
@keyframes sail-home {
  0% { transform: none; }
  12% { transform: scaleX(-1); }             /* turn to face the harbor (~0.25s), then a slow 1.8s sail */
  100% { transform: translateX(-110vw) scaleX(-1); }
}
@keyframes sink-away {
  0% { transform: none; opacity: 1; }
  100% { transform: scale(0) translateY(10px); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) { .board--sail .row .slot__bob, .board--sink .row .slot__bob { animation: none; } }
.end-card { position: relative; text-align: center; align-items: center; }
.end-card--won { box-shadow: 0 0 0 3px var(--lantern), 0 12px 40px var(--shadow); }
.end-card__x { position: static; align-self: flex-end; margin: -12px -12px -4px 0; flex: none; width: 40px; height: 40px; border: 0; background: none; font-size: 16px; color: var(--ink-muted); cursor: pointer; }
.end-card__buttons { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 4px; }

/* ---------- Practice: sizes beside the fog card ---------- */
/* Every mode description takes two lines, so the board starts at the same height everywhere. */
.mode-line { line-height: 1.45; min-height: calc(2 * 1.45em); }
.fog-row { display: flex; align-items: center; justify-content: center; gap: 8px; align-self: center; max-width: 100%; }
.fog-row .fog-card { min-width: 0; }
.size-side { flex: 0 0 auto; width: 60px; min-height: 58px; padding: 6px 4px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  border: 1px solid var(--outline-soft); border-radius: 14px; background: transparent; color: var(--ink); font: inherit; font-size: 13px; font-weight: 600; line-height: 1.15; text-align: center; cursor: pointer; }
.size-side small { font-size: 11px; font-weight: 500; color: var(--ink-muted); }
.size-side.is-on { background: var(--ink); border-color: var(--ink); color: var(--on-ink); }
.size-side.is-on small { color: var(--on-ink); opacity: 0.85; }

/* ---------- Keep trying: 10 more rows under the old ones ---------- */
/* The whole board goes a little grey, and the earlier tries go greyer, so it's clear where the first game ended. */
.is-trying .board .row, .is-trying .picker, .is-trying .fog-card { filter: grayscale(0.2); }
.is-trying .board .row--earlier { filter: grayscale(0.5); }
.try-divider { display: flex; align-items: center; gap: 10px; margin: 6px 8px 2px; color: var(--ink-muted); font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }
.try-divider::before, .try-divider::after { content: ''; flex: 1; border-top: 1.5px solid var(--outline-soft); }

/* Practice: extra rows fade away when they're no longer needed */
.row--leaving { animation: rowOut 300ms ease forwards; pointer-events: none; }
@keyframes rowOut { to { opacity: 0; transform: translateY(-4px); } }
@media (prefers-reduced-motion: reduce) { .row--leaving { animation: none; opacity: 0; } }
.actions__left { flex-wrap: wrap; }

/* ---------- ghost ships: a slow green glow that breathes in and out (4s) ---------- */
.ghost-glow { animation: ghostBreath 4s ease-in-out infinite; }
@keyframes ghostBreath { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .ghost-glow { animation: none; opacity: 1; } }
.ghost-light ellipse { fill: #2E9C7E; } /* deeper sea-green eyes on the light ghost */

/* Two things earned on one day: flip between them on the win card */
.earned__flip { display: inline-flex; align-items: center; gap: 10px; margin-top: 6px; font-size: 14px; color: var(--ink-muted); }
.earned__flip button { width: 40px; height: 40px; padding: 0; display: grid; place-items: center; border: 1px solid var(--button-edge); border-radius: 50%; background: var(--button); color: var(--ink); box-shadow: var(--button-shadow); cursor: pointer; }
.earned__flip button:active { transform: translateY(1px); box-shadow: var(--button-shadow-pressed); }

/* How to play: the keyboard line only shows on devices with a mouse or trackpad */
.intro__keys { display: none; }
@media (hover: hover) and (pointer: fine) { .intro__keys { display: list-item; } }
kbd { display: inline-block; min-width: 1.4em; padding: 0 4px; border: 1px solid var(--outline-soft); border-bottom-width: 2px; border-radius: 5px; font: 600 0.85em var(--font-body); text-align: center; color: var(--ink); background: var(--paper); }

/* Jumping to a fleet section from a win card: leave a little room above its heading */
#fleet-creatures, #fleet-boats { scroll-margin-top: 12px; }

/* Long screens (your fleet, the harbor log): the close ✕ stays at the top right while you scroll */
.sticky-close { position: sticky; top: 8px; z-index: 30; height: 0; display: flex; justify-content: flex-end; }
.sticky-close .icon-btn { margin-top: 6px; background: var(--paper); box-shadow: 0 2px 10px var(--shadow); border-radius: 50%; }
.sticky-close + .screen-head { padding-right: 52px; }

/* ---------- Two tracks in the fleet ---------- */
.fleet__counts { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: 6px; font-size: 13px; color: var(--ink-soft); }
.fleet__counts b { color: var(--ink); }
.fleet__years--four { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.fleet__years > * small { display: block; margin-top: 2px; font-size: 11px; line-height: 1.3; color: var(--ink-muted); }
.fleet__years > .is-waiting { cursor: default; opacity: 0.85; }

/* Leave room for the sticky ✕ beside section headings in the fleet */
.fleet .fleet__section-head { padding-right: 52px; }

/* Win card flip: the boat sails out to the left and the next one sails in from the right */
.earned__slot--tap { overflow: hidden; }
.earned__sail { display: block; }
.earned__sail--out-left { animation: sailOutLeft 320ms ease-in forwards; }
.earned__sail--out-right { animation: sailOutRight 320ms ease-in forwards; }
.earned__sail--in-right { animation: sailInRight 420ms ease-out both; }
.earned__sail--in-left { animation: sailInLeft 420ms ease-out both; }
@keyframes sailOutLeft { to { transform: translateX(-70px) rotate(-3deg); opacity: 0; } }
@keyframes sailOutRight { to { transform: translateX(70px) rotate(3deg); opacity: 0; } }
@keyframes sailInRight { from { transform: translateX(70px) rotate(3deg); opacity: 0; } }
@keyframes sailInLeft { from { transform: translateX(-70px) rotate(-3deg); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .earned__sail { animation: none !important; } }

/* How to build your fleet */
.fleet__rules-link { margin-top: 4px; padding: 0; border: 0; background: none; font: inherit; font-size: 14px; font-weight: 600; color: var(--ink); text-decoration: underline dotted; text-underline-offset: 3px; cursor: pointer; }
.rules-card { position: relative; box-sizing: border-box; max-width: 420px; max-height: calc(100vh - 40px); max-height: calc(100dvh - 40px); overflow: hidden; }
/* Only the middle scrolls, so the title and "Got it" stay in view on short screens (iPad landscape). */
.rules-card__body { flex: 1 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; -webkit-overflow-scrolling: touch; }
/* Room for the scrollbar: the text stops short of it, and the bar sits out toward the card's edge. */
.rules-card__body { padding-right: 14px; margin-right: -8px; }
.rules-card__head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex: 0 0 auto; }
.rules-card > .primary-btn { flex: 0 0 auto; }
/* The compass's own spot: always the same size, so finding it moves nothing. */
.rules-card__compass { flex: 0 0 44px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 50%; }
.rules-card__compass.is-new { background: var(--lantern-pale); box-shadow: 0 0 0 2px var(--lantern), 0 0 16px var(--lantern); animation: compassGlow 1.6s ease-in-out 3; }
@keyframes compassGlow { 50% { box-shadow: 0 0 0 2px var(--lantern), 0 0 26px var(--lantern); } }
.rules-card section { display: flex; gap: 12px; align-items: flex-start; padding-top: 10px; border-top: 1px solid var(--line); }
.rules-card section > div { display: flex; flex-direction: column; gap: 6px; }
.rules-card h3 { margin: 0; font-family: var(--font-display); font-weight: 500; font-size: 17px; }
.rules-card__icon { flex: 0 0 40px; display: flex; justify-content: center; padding-top: 2px; }

/* The compass, found at the bottom of How to build your fleet */
.rules-card__found { position: absolute; left: 16px; right: 16px; bottom: 70px; margin: 0; padding: 10px 12px; border-radius: 14px; background: var(--lantern-pale); border: 2px solid var(--lantern); box-shadow: 0 6px 18px var(--shadow); font-size: 14px; pointer-events: none; animation: compassNote 4.5s ease both; }
@keyframes compassNote { 0% { opacity: 0; transform: translateY(8px); } 10%, 82% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(4px); } }
@media (prefers-reduced-motion: reduce) { .rules-card__compass.is-new { animation: none; } .rules-card__found { animation: compassNoteFade 4.5s step-end both; } }
@keyframes compassNoteFade { 100% { opacity: 0; } }
.nautilus-card .is-locked, .compass-card .is-locked { filter: grayscale(1); opacity: 0.35; }

/* The silver compass's spot beside "How to play" (same idea as the gold one in How to build your fleet). */
/* Both compasses in the fleet: the gold one on top, the silver one shut and tucked behind it. */
.compass-stack { position: relative; width: 60px; height: 52px; flex: 0 0 60px; }
.compass-stack > svg { position: absolute; }
.compass-stack > svg:first-child { left: 18px; top: -2px; opacity: 0.9; }
.compass-stack > svg:last-child { left: 0; top: 4px; }

/* A sighting (the albatross, a lobster) takes over the fog card for a moment: the hidden ships fade into the fog,
   the note comes in out of it, then drifts back and the ships return. The card keeps its size. */
.fog-card__fleet { transition: opacity 500ms ease, filter 500ms ease; }
.fog-card--sighting .fog-card__fleet { opacity: 0; filter: blur(4px); }
.fog-card--sighting.is-leaving .fog-card__fleet { opacity: 1; filter: none; }
.fog-sighting { position: absolute; inset: 0; z-index: 2; display: flex; align-items: center; gap: 8px; padding: 6px 12px; cursor: pointer; text-align: left; animation: sightingIn 700ms ease both; }
.fog-card.is-leaving .fog-sighting { animation: sightingOut 700ms ease both; }
.fog-sighting > svg { flex: 0 0 auto; }
.fog-sighting p { margin: 0; font-size: 12.5px; line-height: 1.3; color: var(--ink); }
@keyframes sightingIn { from { opacity: 0; filter: blur(6px); transform: translateX(-14px); } to { opacity: 1; filter: none; transform: none; } }
@keyframes sightingOut { from { opacity: 1; filter: none; transform: none; } to { opacity: 0; filter: blur(6px); transform: translateX(14px); } }
@media (prefers-reduced-motion: reduce) { .fog-sighting, .fog-card.is-leaving .fog-sighting { animation-duration: 1ms; } .fog-card__fleet { transition: none; } }

/* Tappable things look tappable: white buttons with a thin soft-blue edge and a soft, even drop shadow
   (Karo's pick, Nov 27: no thick bottom edge), sinking a little when pressed. Dark buttons get the same shadow. */
.outline-btn, .size-side, .feedback-toggle button { background: var(--button); border: 1px solid var(--button-edge); box-shadow: var(--button-shadow); transition: transform 80ms ease, box-shadow 80ms ease; }
.outline-btn:active:not(:disabled), .size-side:active, .feedback-toggle button:active { transform: translateY(1px); box-shadow: var(--button-shadow-pressed); }
.size-side.is-on, .feedback-toggle button.is-on { background: var(--ink); border-color: var(--ink); }
.primary-btn:not(:disabled) { box-shadow: 0 1px 2px rgba(41, 50, 65, 0.15), 0 6px 14px rgba(41, 50, 65, 0.18); }
.primary-btn:active:not(:disabled) { transform: translateY(1px); box-shadow: 0 1px 3px rgba(41, 50, 65, 0.18); }
/* Text links: their own color and a solid underline, so they don't read as plain text. */
.link-btn, .fleet__rules-link, .legend__notes { color: var(--link); text-decoration: underline solid; text-decoration-thickness: 1.5px; text-underline-offset: 3px; font-weight: 600; }

/* Creature counts in columns: Bay (light circle) and Open Sea (navy circle), lined up down the list. */
.sight-cols { display: grid; grid-template-columns: 64px 1fr 64px 64px; align-items: center; gap: 10px; }
.sight-cols > div:nth-child(2) { display: flex; flex-direction: column; gap: 2px; }
.sight-cols--head { padding: 0 14px; font-size: 12px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: var(--ink-soft); list-style: none; }
.sight-cols--head span:nth-child(n+3), .sight-cols__n { text-align: center; justify-self: center; }
.sighting__counts i.is-sea { background: var(--ink); color: var(--on-ink); }
/* Big enough to read without glasses. */
/* One rule for every count: a circle for one digit (min-width = height), a pill of the same height for more. */
.sight-cols__n i, .creature-note__count i { min-width: 34px; height: 34px; padding: 0 9px; line-height: 34px; font-size: 17px; border-radius: 17px; }
.sight-cols__n i:not(.is-sea), .creature-note__count i:not(.is-sea) { background: var(--paper); box-shadow: inset 0 0 0 1.5px var(--outline); }
.creature-note { display: grid; grid-template-columns: auto 1fr 64px 64px; align-items: center; gap: 10px; }
.creature-note__count { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.creature-note__count small { font-size: 12px; color: var(--ink-soft); }
@media (max-width: 360px) { .sight-cols, .creature-note { grid-template-columns: 52px 1fr 48px 48px; gap: 6px; } }

/* Game options: a panel that slides up from the bottom. */
.options { position: fixed; inset: 0; z-index: 50; display: flex; align-items: flex-end; justify-content: center; background: rgba(30, 40, 55, 0.35); }
.options__panel { box-sizing: border-box; width: 100%; max-width: 440px; max-height: 90dvh; overflow-y: auto; padding: 18px 16px calc(20px + env(safe-area-inset-bottom)); border-radius: 22px 22px 0 0; background: var(--paper); box-shadow: 0 -6px 24px var(--shadow); display: flex; flex-direction: column; gap: 10px; animation: sheetUp 220ms ease both; }
@keyframes sheetUp { from { transform: translateY(40px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .options__panel { animation: none; } }
.options__panel h2 { margin: 0 0 2px; text-align: center; font-size: 20px; }
.options__resume { width: 100%; }
/* Every choice here ends this game, so the names are red. */
.options__item { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 10px 14px; border-radius: 12px; border: 1px solid var(--button-edge); background: var(--button); color: var(--ink); text-align: left; box-shadow: var(--button-shadow); }
.options__item:active { transform: translateY(1px); box-shadow: var(--button-shadow-pressed); }
.options__item strong { font-size: 15px; color: var(--danger, #A2412E); }
.options__item span { font-size: 13px; color: var(--ink-muted); }

/* The button row: hints on the left, Options on the right, all on one line even on a small phone;
   Clear row (daily) drops to its own line underneath, on the right. */
.actions { flex-wrap: wrap; row-gap: 4px; }
.actions__left { flex-wrap: nowrap; }
.actions .outline-btn { white-space: nowrap; }
.options-btn { order: 2; margin-left: auto; }
.actions > .link-btn { order: 3; flex-basis: 100%; text-align: right; min-height: 32px; }
@media (max-width: 390px) { .actions .outline-btn { padding: 0 10px; font-size: 13.5px; } .actions__left { gap: 6px; } }

/* The row's ✕: replaces the row number on the row you're building, once it has a ship. Same width as the number,
   so nothing shifts; a bigger invisible tap area around it. */
.row__clear { position: relative; width: 24px; height: 24px; margin: 0 -3px; padding: 0; border: 1.5px solid var(--outline); border-radius: 50%; background: var(--paper); color: var(--ink); font-size: 11px; font-weight: 700; line-height: 1; display: grid; place-items: center; box-shadow: 0 2px 0 var(--outline); cursor: pointer; flex: 0 0 auto; }
.row__clear::after { content: ''; position: absolute; inset: -11px; }
.row__clear:active { transform: translateY(1px); box-shadow: 0 1px 0 var(--outline); }

/* The legend, between the fog card and Log guess: two small columns of keys (Right spot / Wrong spot,
   No match / Notes), and the score so far in its own tile on the right, exactly as tall as the two lines. */
.legend--top { display: flex; align-items: stretch; gap: 16px; flex-wrap: nowrap; padding: 0 2px; font-size: 13px; }
.legend__keys { display: grid; grid-auto-flow: column; grid-template-rows: 1fr 1fr; grid-template-columns: auto auto; column-gap: 28px; row-gap: 8px; align-items: center; justify-items: start; }
.legend--top .legend__notes { grid-column: 2; grid-row: 3; align-self: center; font-size: 13px; } /* bottom row, beside "No anchor" / "Dot" */
.legend__score { margin-left: auto; display: flex; align-items: center; gap: 10px; padding: 0 14px; border-radius: 12px; background: var(--paper); border: 1.5px solid var(--outline-soft); line-height: 1; }
.legend__score small { font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-muted); }
.legend__score strong { margin: 0; font-family: var(--font-display); font-size: 26px; font-weight: 600; color: var(--ink); }
@media (max-width: 390px) { .legend--top { gap: 10px; font-size: 12px; } .legend__keys { column-gap: 16px; } .legend__score { padding: 0 10px; gap: 6px; } }

/* The row's ✕ in the current row's gold: pale gold, a darker gold edge, a burnt-peach ✕. */
.row__clear { background: var(--lantern-pale); border-color: var(--lantern-deep); border-width: 1px; color: var(--peach); box-shadow: 0 1px 3px rgba(41, 50, 65, 0.18); }
.row__clear svg path { stroke-width: 2.4; }

/* Tap the score: a little note under it with what it's made of. */
.legend__score-wrap { position: relative; margin-left: auto; display: flex; }
.legend__score-wrap .legend__score { margin-left: 0; font: inherit; color: inherit; cursor: pointer; background: var(--button); border-color: var(--button-edge); box-shadow: var(--button-shadow); }
.legend__score-wrap .legend__score:active { transform: translateY(1px); box-shadow: var(--button-shadow-pressed); }
.legend__breakdown { position: absolute; right: 0; top: calc(100% + 6px); z-index: 20; margin: 0; width: max-content; max-width: 240px; padding: 8px 12px; border-radius: 12px; background: var(--paper); border: 1.5px solid var(--outline); box-shadow: 0 6px 16px var(--shadow); font-size: 13px; color: var(--ink); text-align: left; }

/* Welcome-page How to play: Back and Play side by side at the bottom. */
.rules-card__buttons { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex: 0 0 auto; }
.rules-card__buttons .primary-btn { flex: 1; }
.rules-card .intro__rules { font-size: 14.5px; }

/* The compass's spot is a fixed circle (never stretched). */
.rules-card__compass { width: 44px; height: 44px; min-width: 44px; box-sizing: border-box; }
/* The compass rolls in: a spin with a small bounce as it lands, then the needle wobbles and settles. */
.compass-roll { display: grid; place-items: center; width: 100%; height: 100%; transform-origin: 50% 50%; animation: compassRoll 900ms cubic-bezier(.3,.7,.4,1.2) both; }
.compass-roll svg { display: block; }
.compass-roll .compass__needle { transform-origin: 0 0; animation: needleSettle 900ms ease-out 650ms both; }
@keyframes compassRoll {
  0% { opacity: 0; transform: translateX(-24px) rotate(-270deg) scale(.5); }
  65% { opacity: 1; transform: translateX(2px) rotate(10deg) scale(1.06); }
  82% { transform: translateX(-1px) rotate(-4deg) scale(.98); }
  100% { opacity: 1; transform: none; }
}
@keyframes needleSettle { 0% { transform: rotate(-40deg); } 35% { transform: rotate(28deg); } 60% { transform: rotate(-14deg); } 80% { transform: rotate(6deg); } 100% { transform: rotate(0deg); } }
@media (prefers-reduced-motion: reduce) {
  .compass-roll { animation: compassFade 400ms ease both; }
  .compass-roll .compass__needle { animation: none; }
}
@keyframes compassFade { from { opacity: 0; } }

/* Boat detail card: the requirement and the description wrap inside the card. */
.fleet__detail-top > div:last-child { flex: 1; min-width: 0; }
.fleet__detail .fleet__how, .fleet__detail .fleet__note { white-space: normal; overflow-wrap: anywhere; }
/* Results card: more room between the Copy result key and the big next-game button. */
.share-key { margin: -4px 0 14px; }

/* Practice win popup: the creature on the left of "Fleet found!" */
.end-card__head { display: flex; align-items: center; justify-content: space-around; align-self: stretch; gap: 12px; text-align: left; }
.end-card__head h2 { margin: 0; }
.end-card__head p { margin: 2px 0 0; }

.nowrap { white-space: nowrap; }
.need-line { display: block; }

/* ---------- No match on the first guess: the banner plane ---------- */
/* Flies across row 1 only, over the ships, off-left to off-right. Never catches taps. */
.row { position: relative; }
.flyover { position: absolute; inset: -4px 0; overflow: hidden; pointer-events: none; z-index: 6; border-radius: 14px; }
.flyover__craft { position: absolute; top: 0; bottom: 0; left: 0; display: flex; align-items: center; transform: translateX(-100%); animation-name: planeAcross; animation-timing-function: linear; animation-fill-mode: both; }
.flyover__craft svg { height: 84%; width: auto; display: block; filter: drop-shadow(0 2px 2px rgba(60, 40, 20, 0.25)); }
.flyover__plane { animation: planeBob 900ms ease-in-out infinite; transform-box: fill-box; }
.flyover__banner { animation: bannerWave 700ms ease-in-out infinite; transform-box: fill-box; transform-origin: right center; }
.flyover__prop { animation: propSpin 120ms linear infinite; transform-box: fill-box; transform-origin: center; }
@keyframes planeAcross { from { left: 0; transform: translateX(-100%); } to { left: 100%; transform: translateX(0); } }
@keyframes planeBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.5px); } }
@keyframes bannerWave { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(1px); } }
@keyframes propSpin { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.25); } }
@media (prefers-reduced-motion: reduce) {
  .flyover__craft { animation-name: planeFade; left: 50%; transform: translateX(-50%); }
  .flyover__plane, .flyover__banner, .flyover__prop { animation: none; }
  @keyframes planeFade { 0%, 100% { opacity: 0; } 15%, 85% { opacity: 1; } }
}
.legend__dot { display: inline-flex; width: 16px; justify-content: center; flex: none; font-style: normal; }
.intro__key .mini-anchor { width: 18px; height: 18px; }
/* Three keys stacked on the left, Notes beside them, so the score tile keeps its room on narrow phones. */
.legend__keys { grid-template-rows: auto auto auto; row-gap: 6px; }

/* Rare-sighting cards on the results open the fleet at that card. */
.trophy-card--tap { cursor: pointer; }
.trophy-card--tap > div::after { content: 'See your rare sightings →'; display: block; margin-top: 4px; font-size: 12px; font-weight: 700; color: var(--ink-muted); }
/* The card you came to see glows for a moment. */
.trophy-card.is-focus { animation: rareFocus 2.2s ease-out; }
@keyframes rareFocus { 0%, 40% { box-shadow: 0 0 0 3px var(--lantern-deep), 0 0 18px var(--lantern-pale); } 100% { box-shadow: none; } }
/* The No match plane switch at the bottom of the fleet: plain white when off, gold when on. */
.plane-card { width: 100%; font: inherit; color: inherit; text-align: left; cursor: pointer; background: var(--paper); border: 2px solid transparent; }
.plane-card svg { flex: none; }

/* Wide but short frames (Reddit's desktop pop-up is about 720 x 600): tighten everything above the board
   so more rows show. Phones are untouched. The mode line is skipped here; How to play says the same. */
@media (min-width: 600px) and (max-height: 760px) {
  .screen.game { gap: 6px; padding-top: 2px; }
  .game .topbar { min-height: 44px; }
  .game .mode-line { display: none; }
  .game .primary-btn { height: 44px; }
  .game .fog-card { padding: 4px 16px 6px; }
  .game .fog-card .cloud { top: 12px; height: 36px; }
}

/* ---------- Dusk (dark mode): page-level parts ----------
   The colors are in theme.css under [data-look="dusk"]. These are the pieces that sit right on the page. */
[data-look="dusk"] body { background: radial-gradient(ellipse 70% 5% at 15% 12%, rgba(255, 255, 255, 0.08), transparent),
  radial-gradient(ellipse 70% 5% at 85% 40%, rgba(255, 255, 255, 0.06), transparent),
  radial-gradient(ellipse 70% 5% at 20% 72%, rgba(255, 255, 255, 0.06), transparent), var(--fog); }
/* Both games' water (the Bay and Open Sea set their own; dusk wins). */
[data-look="dusk"] .game--easy, [data-look="dusk"] .game--hard,
[data-look="dusk"] .game--practice-easy, [data-look="dusk"] .game--practice-hard {
  --wave-past-back: color-mix(in srgb, var(--fog) 78%, #16263A);
  --wave-past-front: color-mix(in srgb, var(--fog) 62%, #16263A);
  --wave-empty-back: color-mix(in srgb, var(--fog) 88%, #16263A);
  --wave-empty-front: color-mix(in srgb, var(--fog) 80%, #16263A);
  --wave-current-back: color-mix(in srgb, var(--fog) 82%, #16263A);
  --wave-current-front: color-mix(in srgb, var(--fog) 66%, #16263A);
}
/* Text right on the page goes white. */
[data-look="dusk"] .topbar, [data-look="dusk"] .topbar h1, [data-look="dusk"] .topbar p,
[data-look="dusk"] .mode-line, [data-look="dusk"] .legend .legend__key, [data-look="dusk"] .legend .legend__none,
[data-look="dusk"] .row__num, [data-look="dusk"] .notes-tip { color: var(--dusk-text); }
[data-look="dusk"] .topbar svg { stroke: var(--dusk-text); color: var(--dusk-text); }
[data-look="dusk"] .legend__notes { color: var(--dusk-link); }
/* The Bay / Open Sea / Practice bar and the score tile step back: darker than the Log guess button,
   with light text, so the eye goes to the board and the ship tray first. */
[data-look="dusk"] .game > .segmented { background: color-mix(in srgb, var(--fog) 70%, #16263A); }
[data-look="dusk"] .game > .segmented button { color: var(--dusk-text-soft); }
[data-look="dusk"] .game > .segmented .is-on { background: color-mix(in srgb, var(--fog) 40%, #16263A); color: var(--dusk-text); }
[data-look="dusk"] .legend__score { background: color-mix(in srgb, var(--fog) 70%, #16263A); border-color: transparent; }
[data-look="dusk"] .legend__score small, [data-look="dusk"] .legend__score strong { color: var(--dusk-text); }
/* The fog card: as dark as the Log guess button, with the ships behind it a little clearer. */
/* The fog card: fog at night is darker than the water. It's decoration while the fleet is hidden,
   so it matches the score tile, with the ships behind it darker still. When the fog lifts, the fleet
   gets the same moonlit highlight as the winning row on the board. */
[data-look="dusk"] .fog-card { --dusk-fog: color-mix(in srgb, var(--fog) 70%, #16263A);
  --fog-spot: transparent; --fog-glow: transparent;
  --cloud: color-mix(in srgb, var(--fog) 60%, #16263A); background: var(--dusk-fog); }
[data-look="dusk"] .fog-card__label { color: var(--dusk-text-soft); }
/* No blur here: Safari draws a pale square around a blurred, darkened picture. */
[data-look="dusk"] .fog-spot__shape { opacity: 0.45; filter: grayscale(1) brightness(0.3); }
[data-look="dusk"] .fog-spot:not(.fog-spot--shown) { box-shadow: none; }
/* Ships on the board get a thin light edge so dark hulls don't sink into dark water (the ship buttons stay as they are). */
[data-look="dusk"] .board .slot__bob svg { filter: drop-shadow(0 0 0.7px rgba(255, 255, 255, 0.9)) drop-shadow(0 0 0.7px rgba(255, 255, 255, 0.7)); }
/* Fleet and Past games: headings and notes that sit on the page (the cards keep their own ink). */
[data-look="dusk"] .screen-head h1, [data-look="dusk"] .screen-head p,
[data-look="dusk"] .averages__note,
[data-look="dusk"] .fleet__section-head h2, [data-look="dusk"] .fleet__section-head p,
[data-look="dusk"] .fleet__key, [data-look="dusk"] .fleet__counts, [data-look="dusk"] .log__empty,
[data-look="dusk"] .log .icon-btn:not(.sticky-close .icon-btn), [data-look="dusk"] .fleet__counts b { color: var(--dusk-text); }
/* Past games filters (All / Unsolved / Today): white buttons, like the rest. */
[data-look="dusk"] .pills button:not(.is-on) { background: var(--button); color: var(--ink); border-color: transparent; }
[data-look="dusk"] .fleet__rules-link { color: var(--dusk-link); }

/* Harbor light (Light / Dark / Auto) on the fleet screen, just above the plane card. */
.look-card { background: var(--paper); border: 2px solid transparent; }
.look-card > div { flex: 1; min-width: 0; }
.look-card__pick { margin-top: 8px; }
/* Dusk: the ship tray and the end-of-game popup step down from white to a soft steel, so they sit in the evening.
   Greyed-out ships in the tray go a shade darker still, so they still read as "out". */
[data-look="dusk"] .picker__btn { background: #C6D4DE; }
[data-look="dusk"] .picker__btn--out, [data-look="dusk"] .picker__btn--noted { background: #A2B5C3; }
[data-look="dusk"] .end-card { background: #D2DDE5; }
/* Practice's Bay / Open Sea size buttons step back the same way. */
[data-look="dusk"] .size-side { background: color-mix(in srgb, var(--fog) 70%, #16263A); color: var(--dusk-text-soft); border-color: transparent; box-shadow: none; }
[data-look="dusk"] .size-side.is-on { background: color-mix(in srgb, var(--fog) 40%, #16263A); color: var(--dusk-text); }
[data-look="dusk"] .size-side small { color: inherit; }

/* Dusk buttons: the white buttons step down to the same soft steel as the ship tray. */
[data-look="dusk"] { --button: #C6D4DE; }
/* The day's results follow the board's pattern: a dark panel (like the water), soft steel for the numbers
   and buttons (like the tray), and the moonlit highlight for what you earned (like the winning row). */
[data-look="dusk"] .day-panel { background: color-mix(in srgb, var(--fog) 70%, #16263A); color: var(--dusk-text); }
[data-look="dusk"] .day-panel h2, [data-look="dusk"] .day-panel h3, [data-look="dusk"] .day-panel p,
[data-look="dusk"] .day-panel__note, [data-look="dusk"] .stats__note, [data-look="dusk"] .share-key { color: var(--dusk-text); }
[data-look="dusk"] .stats { background: #C6D4DE; }
[data-look="dusk"] .stats div, [data-look="dusk"] .stats strong { color: var(--ink); }
[data-look="dusk"] .day-panel .earned__slot, [data-look="dusk"] .day-panel .trophy-card,
[data-look="dusk"] .day-panel .earned__slot p, [data-look="dusk"] .day-panel .trophy-card p,
[data-look="dusk"] .next-banner, [data-look="dusk"] .next-banner * { color: var(--ink); }
[data-look="dusk"] .day-panel .earned__slot:not(.is-lit) { border-color: color-mix(in srgb, var(--fog) 40%, white); color: var(--dusk-text); }
[data-look="dusk"] .day-panel .earned__slot:not(.is-lit) p { color: var(--dusk-text); }
[data-look="dusk"] .day-panel hr { border-color: color-mix(in srgb, var(--fog) 50%, white); }

[data-look="dusk"] .day-panel .outline-btn, [data-look="dusk"] .day-panel .outline-btn * { color: var(--ink); }
/* Fleet and Past games follow the board's pattern too: the harbor and the sightings sit in dark water,
   cards are the tray's soft steel, and anything earned or picked gets the moonlit highlight. */
[data-look="dusk"] .fleet, [data-look="dusk"] .log {
  --paper: #D2DDE5; --panel: #D2DDE5; --water: color-mix(in srgb, var(--fog) 78%, #16263A); --day-empty: #C2D1DC;
}
[data-look="dusk"] .fleet .trophy-card:not(.is-lit), [data-look="dusk"] .fleet .repair--wide:not(.is-lit) { background: #C6D4DE; }
/* Dusk pop-ups all match: How to play, How to build your fleet, Notes, the win popup and Game options
   share one soft moonlit card (the same as the win popup), wherever they open. */
[data-look="dusk"] .notes-modal__card, [data-look="dusk"] .options__panel { background: #D2DDE5; }
/* "Show my guesses": the finished board sits in a dark panel like the day's results, so its water,
   row numbers and legend read the same as on the live board. */
[data-look="dusk"] .board-final { background: color-mix(in srgb, var(--fog) 70%, #16263A); border-color: color-mix(in srgb, var(--fog) 40%, white); }
[data-look="dusk"] .board-final__tag { color: var(--dusk-text-soft); }

/* ---------- Dusk sweep (Dec 2) ---------- */
/* Item 20: the two anchors must look different on dark water. Daylight: right spot = dark anchor (white edge),
   wrong spot = white anchor (dark edge). At dusk the thick white edge made "right spot" read as white too, and
   the dark edge of "wrong spot" vanished into the water. So at dusk: right spot = dark anchor with a thin moonlit
   rim; wrong spot = a plain, slightly bolder white anchor. Same for the small totals anchors and the legends. */
[data-look="dusk"] .anchor-mark--exact .anchor-mark__edge { stroke: #E6EEF5; stroke-width: 4.2; }
[data-look="dusk"] .anchor-mark--exact .anchor-mark__body { stroke: #1E2A36; stroke-width: 2.6; }
[data-look="dusk"] .anchor-mark--near .anchor-mark__edge { stroke: transparent; }
[data-look="dusk"] .anchor-mark--near .anchor-mark__body { stroke: #FFFFFF; stroke-width: 3.2; }
[data-look="dusk"] .mini-anchor--exact .mini-anchor__edge { display: inline; stroke: #E6EEF5; stroke-width: 5; }
[data-look="dusk"] .mini-anchor--exact svg { stroke: #1E2A36; }
[data-look="dusk"] .mini-anchor--near .mini-anchor__edge { display: none; }
[data-look="dusk"] .mini-anchor--near svg { stroke: #FFFFFF; stroke-width: 2.6; }
/* Item 2: the main action at dusk is the brightest thing, moonlit silver with dark ink (no more odd navy).
   Log guess, "Head out to the Open Sea", New game: all the same. */
[data-look="dusk"] .play-area .primary-btn:not(:disabled):not(.primary-btn--repeat),
[data-look="dusk"] .day-panel .primary-btn:not(:disabled):not(.primary-btn--repeat) { background: #E6EEF5; color: var(--ink); }
/* (Inside light cards, like How to play, Notes, Options and the end popup, the main button stays dusk-blue.) */
/* Item 3: the "See in fleet →" line on a card that isn't earned yet, readable on the dark panel. */
[data-look="dusk"] .day-panel .earned__slot:not(.is-lit) > div::after { color: var(--dusk-text-soft); }
/* Item 6: boats not earned yet are solid dark silhouettes at dusk (like the ships behind the fog),
   instead of a faint grey that disappears. Inline styles come from Boat.tsx, hence !important. */
[data-look="dusk"] svg[data-boat="locked"] { filter: grayscale(1) brightness(0.32) !important; opacity: 0.8 !important; }
/* Item 7: banner text (the "Next" banner and "You've sailed every day") stays dark ink on its silver. */
[data-look="dusk"] .day-panel .next-banner p, [data-look="dusk"] .day-panel .next-banner__go { color: var(--ink); }
/* Item 5: the sighting note in the fog card (albatross, lobsters): light text on the dark fog. */
[data-look="dusk"] .fog-sighting p, [data-look="dusk"] .fog-sighting b, [data-look="dusk"] .fog-sighting strong { color: var(--dusk-text); }
/* Item 9: the Practice switches' text sits on the page: light at dusk. */
[data-look="dusk"] .carry-toggle, [data-look="dusk"] .feedback-toggle { color: var(--dusk-text); }
[data-look="dusk"] .feedback-toggle button:not(.is-on) { color: var(--dusk-text); border-color: color-mix(in srgb, var(--fog) 50%, white); }
[data-look="dusk"] .feedback-toggle button.is-on { background: color-mix(in srgb, var(--fog) 40%, #16263A); border-color: transparent; color: var(--dusk-text); }
[data-look="dusk"] .carry-toggle input:checked + .carry-toggle__switch { background: #E6EEF5; }
[data-look="dusk"] .carry-toggle input:checked + .carry-toggle__switch::after { background: var(--ink); }
/* Item 19: when the fog lifts, the fleet sits in soft steel boxes a step lighter than the card, with a moonlit edge. */
[data-look="dusk"] .fog-card .fog-spot--shown { background: color-mix(in srgb, var(--fog) 45%, #C6D4DE); box-shadow: 0 0 0 2px #C9D7E3; }

/* ---------- Steadiness sweep (Dec 2) ---------- */
/* Item 18: in Practice the fog card takes the space between the two size buttons, so it's the same width with
   4 or 5 ships and the buttons never slide. */
.fog-row { width: 100%; }
.fog-row .fog-card { flex: 1 1 0; }
/* Item 8: Practice's Feedback choice sits where the mode line is (same height), above the board, so it never moves. */
.feedback-toggle--top { margin: -4px 0 0; min-height: calc(2 * 1.45 * 12px); }
/* Item 11: Notes sits at the bottom right of the legend, on the last key's line, next to the score tile. */
.legend__notes { grid-column: 2; grid-row: 3; align-self: center; justify-self: end; }

/* ---------- Results: one panel, one order (item 21) ---------- */
.day-panel__group { display: flex; flex-direction: column; gap: 8px; align-self: stretch; }
.day-panel__label { margin: 4px 0 0; font-family: var(--font-body); font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-muted); text-align: left; }
.day-panel__row { display: flex; gap: 8px; }
.day-panel__row > * { flex: 1 1 0; min-width: 0; padding-left: 6px; padding-right: 6px; justify-content: center; }
.day-panel__group > .primary-btn { width: 100%; }
.day-panel__all { margin: 0; text-align: center; font-weight: 600; }
.day-panel__group .share-key { margin: 0; text-align: center; }
[data-look="dusk"] .day-panel .day-panel__label { color: var(--dusk-text-soft); }
/* "Today →" on a past day: a small moonlit/lantern pill inside the date line. */
.topbar__today { margin: 0; padding: 1px 8px; border-radius: 999px; border: 1.5px solid var(--lantern); background: var(--lantern-pale); font: inherit; font-size: 11px; font-weight: 700; letter-spacing: 0.02em; text-transform: none; color: var(--ink); cursor: pointer; }
/* Item 10: the Practice win popup in two columns. */
.end-card__split { display: grid; grid-template-columns: 1fr 1fr; align-items: center; align-self: stretch; gap: 12px; }
.end-card__animal { display: flex; align-items: center; justify-content: center; min-height: 110px; }
.end-card__words { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; text-align: left; }
.end-card__words h2 { margin: 0; }
.end-card__words p { margin: 0 0 6px; }
.practice-next { margin-top: 4px; }

/* ---------- Contrast sweep (item 14): every text at least 4.5:1, both looks ---------- */
.need-line { color: var(--ink-soft); }
[data-look="dusk"] .outline-btn small { color: var(--ink-soft); }
[data-look="dusk"] .end-card__x { color: var(--ink-soft); }
[data-look="dusk"] .fleet, [data-look="dusk"] .log { --ink-muted: var(--ink-soft); }
[data-look="dusk"] .feedback-toggle button:not(.is-on) { background: #C6D4DE; color: var(--ink); border-color: transparent; }
[data-look="dusk"] .notes-modal__card, [data-look="dusk"] .intro__card, [data-look="dusk"] .rules-card { --ink-muted: var(--ink-soft); }
[data-look="dusk"] .averages caption { color: var(--dusk-text); }
[data-look="dusk"] .row--current .row__num { color: #1E2A36; }
/* Tap targets (item 14): small links and switches get an invisible 44px-tall touch area, without changing the layout. */
.legend__notes, .topbar__today, .fleet__rules-link, .feedback-toggle button, .carry-toggle { position: relative; }
.legend__notes::after, .topbar__today::after, .fleet__rules-link::after { content: ''; position: absolute; inset: -13px -6px; }
.feedback-toggle button::after { content: ''; position: absolute; inset: -9px -2px; }
.carry-toggle::after { content: ''; position: absolute; inset: -13px 0; }
.end-card__x { width: 44px; height: 44px; }
/* The three "Keep playing" buttons stay on one line each, icon included. */
.day-panel__row .outline-btn { white-space: nowrap; font-size: 14px; gap: 6px; }
.topbar__title p { white-space: nowrap; }

/* Harbor log and Your fleet open like the game screen: the same header height, the title centered where
   "Fleet in the Fog" sits, a small subtitle line under it, and the ✕ where the lighthouse is. */
.screen-head { justify-content: center; text-align: center; min-height: 56px; padding: 0 52px; }
.sticky-close + .screen-head { padding-right: 52px; }
.screen-head h1 { font-size: 22px; line-height: 1.1; }
.screen-head p { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-muted); margin-top: 2px; }
.fleet__rules-link { align-self: center; }

/* Harbor log: one row per day, filling the screen, each game its own button. */
.log__list { display: flex; flex-direction: column; gap: 8px; }
.day-row { display: grid; grid-template-columns: 64px 1fr 1fr; align-items: stretch; gap: 8px; padding: 8px; border-radius: 14px; background: var(--paper); border: 2px solid transparent; }
.day-row__date { display: flex; flex-direction: column; justify-content: center; align-items: flex-start; padding-left: 4px; }
.day-row__date .day__date { font-size: 18px; }
.day-row__note { grid-column: 2 / span 2; align-self: center; font-size: 13px; font-weight: 600; color: var(--ink-muted); }
.day-row--today { background: var(--lantern-pale); border-color: var(--lantern); box-shadow: 0 0 14px var(--lantern-glow); }
.day-row--none { background: var(--day-empty); border: 2px dashed var(--line-dashed); opacity: 0.7; }
.day-game { min-height: 52px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 2px; padding: 6px 10px; border-radius: 10px; font: inherit; text-align: left; color: var(--ink);
  background: var(--button); border: 1px solid var(--button-edge); box-shadow: var(--button-shadow); cursor: pointer; }
.day-game b { font-size: 14px; font-weight: 700; }
.day-game span { font-size: 12px; color: var(--ink-soft); }
.day-game--open span { font-weight: 700; color: var(--ink); }
.day-game--won { background: var(--lantern-pale); border-color: var(--lantern); box-shadow: none; }
.day-game--lost { background: transparent; box-shadow: none; }
.day-game:active { transform: translateY(1px); }
[data-look="dusk"] .day-game--won { background: #E6EEF5; border-color: #C9D7E3; }
[data-look="dusk"] .day-game--lost { border-color: color-mix(in srgb, var(--fog) 40%, white); }

/* ---------- Harbor log as a ledger page (Karo's pick, Dec 2) ----------
   The week is one page of the harbor master's logbook: a leather spine, a red margin line, ruled lines.
   The date is the title of each line; the two games are written-in entries. */
.log { --ledger-paper: #FBF7EE; --ledger-rule: #DCD3BF; --ledger-margin: #E7A9A0; --ledger-spine: #9C7A55; --ledger-ink: #2E3A4E; --ledger-faint: #7A6A55; --ledger-date-w: 118px; }
.log__list { gap: 0; padding: 4px 0; background-color: var(--ledger-paper); border-left: 6px solid var(--ledger-spine); border-radius: 6px 14px 14px 6px;
  box-shadow: 0 1px 2px rgba(41, 50, 65, 0.12), 0 6px 18px rgba(41, 50, 65, 0.12);
  background-image: linear-gradient(90deg, transparent var(--ledger-date-w), var(--ledger-margin) var(--ledger-date-w), var(--ledger-margin) calc(var(--ledger-date-w) + 1.5px), transparent calc(var(--ledger-date-w) + 1.5px)); }
.log .day-row { position: relative; grid-template-columns: var(--ledger-date-w) 1fr 1fr; gap: 0; padding: 10px 8px 10px 10px; background: transparent; border: 0; border-bottom: 1px solid var(--ledger-rule); border-radius: 0; box-shadow: none; opacity: 1; }
.log .day-row:last-child { border-bottom: 0; }
.log .day-row__date { padding: 0 10px 0 2px; }
.log .day-row__date .day__date { font-size: 24px; color: var(--ledger-ink); }
.log .day__weekday { font-size: 10px; text-transform: uppercase; letter-spacing: 0.12em; color: var(--ledger-faint); white-space: nowrap; }
/* Today: highlighted like a gold bookmark (from version B). */
.log .day-row--today { background: linear-gradient(90deg, #FFF3CC, rgba(255, 243, 204, 0.35)); }
.log .day-row--today::before { content: ''; position: absolute; left: -6px; top: -1px; bottom: -1px; width: 6px; background: var(--lantern); }
.log .day-row--today .day__weekday { color: #9A6A05; font-weight: 700; }
.log .day-row--none .day__date, .log .day-row--none .day__weekday { color: #B3A68F; }
.log .day-row__note { padding-left: 12px; font-family: var(--font-display); font-style: italic; font-weight: 400; color: #A89880; }
/* The two entries */
.log .day-game { min-height: 48px; margin-left: 8px; padding: 4px 10px; border-radius: 12px; background: transparent; border: 1px solid transparent; box-shadow: none; }
.log .day-game b { font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ledger-faint); }
.log .day-game span { display: inline-flex; align-items: center; gap: 5px; font-family: var(--font-display); font-style: italic; font-size: 16px; font-weight: 500; color: var(--ledger-ink); }
.log .day-game span::before { content: ''; flex: none; width: 13px; height: 13px; background: currentColor; -webkit-mask: var(--entry-icon) center / contain no-repeat; mask: var(--entry-icon) center / contain no-repeat; }
/* Solved: an anchor, in a soft gold highlight (from B). */
.log .day-game--won { background: #FFF3CC; border-color: var(--lantern); }
.log .day-game--won { --entry-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round'%3E%3Ccircle cx='12' cy='5.3' r='2'/%3E%3Cline x1='12' y1='7.3' x2='12' y2='20'/%3E%3Cline x1='8.5' y1='10.8' x2='15.5' y2='10.8'/%3E%3Cpath d='M5 13.5 Q5.5 20 12 20 Q18.5 20 19 13.5'/%3E%3C/svg%3E"); }
/* To play: a small sail, setting out. */
.log .day-game--open { --entry-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M11 2 L11 16 L3 16 Z' fill='black'/%3E%3Cpath d='M13 5 L13 16 L20 16 Z' fill='black' opacity='.55'/%3E%3Cpath d='M2 18 H22 L19 22 H5 Z' fill='black'/%3E%3C/svg%3E"); }
.log .day-game--open span { color: var(--ink); }
.log .day-game--open:hover, .log .day-game--open:focus-visible { background: rgba(61, 90, 128, 0.06); border-color: var(--ledger-rule); }
/* Slipped away: a small wave, quiet. */
.log .day-game--lost { --entry-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round'%3E%3Cpath d='M2 14 Q6 9 10 14 T18 14 T22 12'/%3E%3C/svg%3E"); }
.log .day-game--lost span { color: var(--ledger-faint); }
/* Dusk: ivory paper caught in moonlight (pushed toward grey), a charcoal spine, and silver instead of gold. */
[data-look="dusk"] .log { --ledger-paper: #DAD9D3; --ledger-rule: #C3C2BB; --ledger-margin: #C99A94; --ledger-spine: #3A3A3C; --ledger-faint: #5E5D58; }
[data-look="dusk"] .log .day-row--today { background: linear-gradient(90deg, #EEF1F3, rgba(238, 241, 243, 0.4)); }
[data-look="dusk"] .log .day-row--today::before { background: #9FAAB4; }
[data-look="dusk"] .log .day-row--today .day-row__date::after { background: #AEB8C1; color: #22282E; }
[data-look="dusk"] .log .day-row--today .day__weekday { color: #3E4650; }
[data-look="dusk"] .log .day-game--won { background: #EEF1F3; border-color: #AEB8C1; }
[data-look="dusk"] .log .day-row--none .day__date, [data-look="dusk"] .log .day-row--none .day__weekday { color: #9C9A93; }
.log .day-game span { white-space: nowrap; font-size: 15px; }
.log .day-row--today .day-row__date::after { content: 'Today'; margin-top: 2px; align-self: flex-start; padding: 0 7px; border-radius: 999px; background: var(--lantern); color: #3A2A00; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
/* Option 2 (Karo's pick): the red margin line runs close to the spine, the dates just inside it. */
.log__list { background-image: linear-gradient(90deg, transparent 16px, var(--ledger-margin) 16px, var(--ledger-margin) 17.5px, transparent 17.5px); }
.log .day-row { padding-left: 26px; grid-template-columns: 100px minmax(0, 1fr) minmax(0, 1fr); }
/* Equal game columns whatever the text; "Slipped away" wraps onto two lines when the screen is narrow. */
.log .day-game { min-width: 0; }
.log .day-game span { max-width: 100%; }
.log .day-game--lost span { white-space: normal; line-height: 1.15; }
.log .day-game--lost { padding-right: 0; }
/* Narrow phones: a slimmer date column and snugger pills, so "Solved · 5" fits on one line. */
@media (max-width: 400px) {
  .log .day-row { padding-left: 22px; padding-right: 4px; grid-template-columns: 90px minmax(0, 1fr) minmax(0, 1fr); }
  .log .day-game { margin-left: 4px; padding: 4px 7px; }
  .log .day-game span { font-size: 15px; gap: 4px; }
}
/* Keep the red margin line running through today's highlighted line too. */
.log .day-row--today { background-image: linear-gradient(90deg, transparent 16px, var(--ledger-margin) 16px, var(--ledger-margin) 17.5px, transparent 17.5px), linear-gradient(90deg, #FFF3CC, rgba(255, 243, 204, 0.35)); }
[data-look="dusk"] .log .day-row--today { background-image: linear-gradient(90deg, transparent 16px, var(--ledger-margin) 16px, var(--ledger-margin) 17.5px, transparent 17.5px), linear-gradient(90deg, #EEF1F3, rgba(238, 241, 243, 0.4)); }
/* Dusk ledger, round 2: cool engineering-paper tone (blue-grey, still reads as paper) and a softer grey spine. */
[data-look="dusk"] .log { --ledger-paper: #DCE3E5; --ledger-rule: #C2CDD1; --ledger-spine: #6E7378; --ledger-margin: #C79C97; }
[data-look="dusk"] .log { --ledger-faint: #56626A; }
[data-look="dusk"] .log .day-row__note { color: #7F8B92; }
[data-look="dusk"] .log .day-row--none .day__date, [data-look="dusk"] .log .day-row--none .day__weekday { color: #97A2A8; }
/* Dusk: the ledger's margin line is a muted ink blue (no warm colors at dusk). */
[data-look="dusk"] .log { --ledger-margin: #8AA0B4; }

/* ---------- quiet mode (Dec 3) ---------- */
/* After a player's first 4 wins, the explanations fade out of sight but keep their space, so nothing moves.
   Screen readers still read them. Settings on the fleet screen can bring them back (tips.ts). */
[data-quiet] .mode-line, [data-quiet] .fog-card__label, [data-quiet] .averages__note,
[data-quiet] .fleet__section-head > p:not(.fleet__counts), [data-quiet] .feedback-toggle--top > span,
[data-quiet] .share-key--waiting { opacity: 0; pointer-events: none; }
/* Practice's two feedback pills sit together in the center, so they read as one choice. In quiet mode the
   "Feedback" word steps out entirely (it only ever sat beside the pills, so the row's height is unchanged). */
.feedback-toggle--top { justify-content: center; }
[data-quiet] .feedback-toggle--top > span { display: none; }
/* The ‹ › buttons that page through a win's new boats: gold, to match the earned card they sit in.
   At dusk the same variables turn moonlight silver. */
.earned__flip { color: var(--gold-text); }
.earned__flip button { background: var(--lantern); border-color: var(--lantern-deep); color: var(--gold-text); box-shadow: 0 1px 2px rgba(122, 82, 0, 0.18), 0 3px 8px rgba(122, 82, 0, 0.14); }
.earned__flip button:hover, .earned__flip button:focus-visible { background: var(--lantern-deep); color: #FFFFFF; }
[data-look="dusk"] .earned__flip button { box-shadow: 0 1px 2px rgba(22, 38, 58, 0.25); }
[data-look="dusk"] .earned__flip button:hover, [data-look="dusk"] .earned__flip button:focus-visible { color: #16263A; }
/* Replay under the results sits on the right, where Options sits during a game. */
.actions__left--end { margin-left: auto; }

/* ---------- accessibility check (Dec 3) ---------- */
/* Gold ‹ › buttons: an edge that stands out from the gold card (3:1 or better), in both looks. */
.earned__flip button { border: 1.5px solid var(--gold-text); }
/* Ship tray: a clear keyboard focus ring. Gold on the dark phone tray; ink beside the board on wide screens;
   white at dusk. (Safari's own blue ring vanishes on the dark tray.) */
.picker__btn:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
@media (max-width: 699px) { .play-area .picker .picker__btn:focus-visible { outline-color: var(--lantern); } }
[data-look="dusk"] .picker__btn:focus-visible { outline-color: var(--dusk-text) !important; }
/* Today's weekday in the harbor log: the darker gold that passes 4.5:1 on the gold highlight. */
.log .day-row--today .day__weekday { color: var(--gold-text); }

/* ---------- safe passage (Dec 3) ---------- */
/* Results: the harbor's rate, across the full width of the score box. */
.stats > div { grid-row: 1; }
.stats__harbor { grid-column: 1 / span 5; grid-row: 2; margin: 12px 8px 0; padding-top: 10px; border-top: 1px solid var(--line); font-size: 14px; color: var(--ink); text-align: center; }
.stats__harbor b { font-family: var(--font-display); font-size: 20px; font-weight: 600; }
.stats__harbor span { color: var(--ink-muted); font-size: 13px; }
[data-look="dusk"] .stats .stats__harbor, [data-look="dusk"] .stats .stats__harbor b { color: var(--ink); }
[data-look="dusk"] .stats .stats__harbor span { color: #3E4A55; }
/* Fleet: your own rate, as one row across the bottom of the averages table. */
.averages__passed td { text-align: left; padding: 10px 12px; font-size: 13px; color: var(--ink-soft); white-space: nowrap; }
.averages__passed b { font-family: var(--font-display); font-size: 17px; color: var(--ink); }
.averages__passed small { color: var(--ink-muted); font-size: 12px; }
/* The page scrolls the current row into view as you play. On phones the ship tray covers the bottom of the
   screen, so the row stops above it rather than behind it. */
@media (max-width: 699px) { .board .row { scroll-margin-bottom: 104px; } }
/* Phones: on a long board, Log guess pins to the top of the screen once you scroll past it (the ship tray pins
   to the bottom), so both stay in reach. In a normal game it never moves. */
@media (max-width: 699px) { .screen.game > .primary-btn { position: sticky; top: 6px; z-index: 6; } }
/* Narrow phones (under 380px, like an iPhone SE): Open Sea's five ships and three columns of dots fit
   without spilling past the edge, and the top bar fits too. Wider screens are untouched. */
@media (max-width: 379px) {
  .game--hard, .game--practice-hard { --slot-w: 42px; --slot-gap: 4px; }
  .board .row { gap: 4px; padding: 2px 4px; }
  .topbar { grid-template-columns: 80px minmax(0, 1fr) 80px; }
  .topbar__title { min-width: 0; }
  .topbar h1 { font-size: 20px; }
  .topbar p { letter-spacing: 0.08em; }
}
@media (max-width: 339px) {
  .game--easy, .game--practice-easy { --slot-w: 58px; --slot-gap: 4px; }
  .game--hard, .game--practice-hard { --slot-w: 38px; --slot-gap: 3px; }
  .board .row__num { width: 12px; }
}
/* Ship tray on phones: slightly wider buttons (smaller gaps, closer to the screen edge) so "schooner" and
   "mailboat" fit. The narrowest phones also get a size-smaller label. */
@media (max-width: 699px) {
  .play-area .picker { gap: 4px; padding-inline: calc(50vw - 50% + 3px); }
}
@media (max-width: 379px) { .play-area .picker .picker__name { font-size: 10px; } }
@media (max-width: 339px) { .play-area .picker .picker__name { font-size: 9px; } }