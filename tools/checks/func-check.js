// Functional check of every view, on the rebuild branch build. PASS / FAIL per check.
// Actions are real clicks on things found by role and name (like a screen reader). Some state checks still read
// class names (board slots, greyed art); those get revisited in the CSS step.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT || '/tmp/rb/out';
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0]); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); }).listen(5199);
const results = []; const ok = (name, cond, extra = '') => { results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  · ' + extra : ''}`); };
(async () => {
  const b = await chromium.launch(); const errors = [];
  const page = async (url, w = 390) => { const ctx = await b.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(url + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(url + ': ' + m.text()); });
    // The checks expect Dec 6, 2026 (launch-week pages, seeded days): pin the clock so they don't drift with the real date.
    await p.clock.setFixedTime(new Date(process.env.FUNC_DATE || '2026-12-06T15:00:00Z'));
    await p.goto('http://localhost:5199/index.html' + url); await p.waitForTimeout(500);
    if (await p.$('.intro__play')) { await p.locator('.intro__play').first().click(); await p.waitForTimeout(800); } return p; };
  // Every action is a real click (Playwright waits until the thing is visible, steady and not covered).
  const btn = (p, name, opts = {}) => p.getByRole('button', { name, ...opts }).first();
  const inGroup = (p, group, name) => p.getByRole('group', { name: group }).getByRole('button', { name }).first();
  // A click that a real player couldn't make is a FAIL (with why); the check then carries on, so one problem
  // doesn't hide the rest.
  const tap = async (loc, wait = 300) => {
    try { await loc.click({ timeout: 3000 }); }
    catch (e) { ok(`CLICK ${loc}`, false, (e.message.match(/element is outside of the viewport|intercepts pointer events|not visible|not enabled|Timeout/) || ['?'])[0]); await loc.dispatchEvent('click').catch(() => {}); }
    await p_wait(loc, wait);
  };
  const p_wait = (loc, ms) => loc.page().waitForTimeout(ms);
  const keys = async (p, s) => { for (const c of s) await p.keyboard.press(c); };
  const log = async (p, s) => { await keys(p, s); await p.keyboard.press('Enter'); await p.waitForTimeout(700); };
  const clear = async (p) => { for (let i = 0; i < 5; i++) await p.keyboard.press('Backspace'); };
  const score = (p) => p.$eval('.score__btn strong', e => +e.textContent);
  const txt = (p, s) => p.$eval(s, e => e.textContent.trim()).catch(() => null);

  // ---------- game: Bay (answer Y P R G) ----------
  let p = await page('?answer=YPRG&harbor-win=old'); // the old win cards (the harbor has its own checks: W)
  await tap(inGroup(p, 'Difficulty', /^Bay/), 300);
  ok('G1 heading names the game', (await txt(p, 'h2.visually-hidden')) === "Today's fleet, Bay");
  await keys(p, 'cc'); ok('G2 typing places ships', (await p.$$eval('.row.is-current .slot__boat', a => a.length)) === 2);
  await clear(p); ok('G3 Backspace clears the row', (await p.$$eval('.row.is-current .slot__boat', a => a.length)) === 0);
  await log(p, 'bbcc');
  ok('G4 Log guess scores a row', (await p.$$('.spot-marks')).length === 1);
  ok('G5 no-match first guess flies the plane', !!(await p.$('.flyover')));
  ok('G6 row is read out', /^Row 1: Blue tug not in the fleet/.test(await txt(p, '[role=status].visually-hidden')));
  await log(p, 'bbcc'); ok('G7 same row again: "Already played"', /Already played/.test(await txt(p, '.tray .main-btn')));
  await clear(p);
  const s0 = await score(p); const out0 = (await p.$$('.picker__btn.is-out')).length;
  await tap(btn(p, 'Lookout, adds 1 to your score', { exact: true }), 500);
  ok('G8 Lookout adds 1 and rules out a ship', (await score(p)) === s0 + 1 && (await p.$$('.picker__btn.is-out')).length === out0 + 1);
  await tap(btn(p, /^Score \d+/)); ok('G9 score opens its breakdown', !!(await p.$('.score__breakdown')));
  await tap(btn(p, /^Notes/)); ok('G10 Notes opens', !!(await p.$('.dialog--notes')));
  await p.keyboard.press('c'); await p.waitForTimeout(200);
  await tap(p.getByRole('dialog').getByRole('button', { name: 'Got it' }), 200);
  ok('K1 typing while a dialog is open places no ship', (await p.$$eval('.row.is-current .slot__boat', a => a.length)) === 0);
  await log(p, 'pygr');
  ok('G11 albatross (+ red lobster on a first... ) lands by the score', !!(await p.$('.fog-animal__art')));
  await p.waitForTimeout(4500); // it's on its way in first
  ok('G32 its line under the fog card says what it is', /lobster|albatross/i.test(await txt(p, '.fog-animal__line') || ''), await txt(p, '.fog-animal__line'));
  await p.locator('.row:not(.row.is-current) .slot >> nth=4').first().click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(300);
  ok('G12 tapping a logged ship raises a note flag', (await p.$$('.note-flag, .note-flag__svg')).length > 0);
  await clear(p); await log(p, 'yprg'); await p.waitForTimeout(600);
  ok('G13 win: tray inert during the banner', (await p.$$('[inert]')).length >= 2);
  await p.waitForTimeout(6500);
  ok('G14 win: results panel "Fleet found"', /Fleet found/.test(await txt(p, '.day-panel h2') || ''));
  ok('G15 results: focus on the result heading', await p.evaluate(() => document.activeElement.tagName === 'H2'));
  ok('G16 results: animal card is a button', !!(await p.$('button.earned__slot--animal')));
  ok('G17 results: Up next offers today\'s Open Sea', !!(await p.$("text=Play today's Open Sea")));
  await tap(btn(p, 'Show my guesses'), 400);
  ok('G18 Show my guesses: locked board', !!(await p.$('.board-final')));
  await tap(btn(p, "Back to the day's results"), 400);
  ok('G19 Back returns to results', !!(await p.$('.day-panel')));
  await tap(btn(p, 'Replay', { exact: true })); ok('G20 Replay asks first', await p.getByRole('alertdialog', { name: 'Replay this puzzle?' }).isVisible());
  await tap(p.getByRole('alertdialog').getByRole('button', { name: 'Replay' }), 500);
  ok('G21 Replay: fresh grey board', !!(await p.$('.is-replay')) && !!(await p.$('.play-area')));
  await tap(inGroup(p, 'Difficulty', /^Open Sea/), 400);
  ok('G22 Open Sea: 5-ship tray, totals board', (await p.$$('.picker__btn')).length === 6 && (await p.$$('.row.is-current .slot')).length === 5);
  await tap(inGroup(p, 'Difficulty', /^Bay/), 400);
  ok('G23 back to Bay keeps the replay', !!(await p.$('.is-replay')));

  // ---------- Open Sea: Spyglass (answer G G P Y R) ----------
  p = await page('?answer=,GGPYR');
  await tap(inGroup(p, 'Difficulty', /^Open Sea/), 300);
  const spy = '[aria-label^="Spyglass"]';
  ok('G24 Spyglass waits for a right spot', await p.$eval(spy, e => e.disabled));
  await log(p, 'gbbbb'); const s1 = await score(p);
  await tap(btn(p, /^Spyglass/), 600);
  ok('G25 Spyglass locks a spot', (await score(p)) >= s1, `score ${s1} → ${await score(p)}`);
  ok('G26 totals marks, read out as totals', /right spot, \d wrong spot$/.test(await txt(p, '[role=status].visually-hidden')));

  // ---------- loss (Bay, 5 rows) ----------
  p = await page('?answer=YPRG'); await tap(inGroup(p, 'Difficulty', /^Bay/), 300);
  for (const g of ['bbbb', 'cccc', 'gggg', 'rrrr', 'pppp']) { await clear(p); await log(p, g); }
  await p.waitForTimeout(6000);
  ok('G27 loss: results say it slipped away', /slipped away/i.test(await p.textContent('main')));
  ok('G28 loss: Keep trying offered', !!(await p.$('text=Keep trying')));
  await tap(btn(p, 'Keep trying'), 600);
  ok('G31 Keep trying: back to playing with 10 more rows', !!(await p.$('.play-area')) && (await p.$$('.board .row')).length >= 15, `${(await p.$$('.board .row')).length} rows`);

  // ---------- a rare sighting on the results: win on the very last row (walrus) ----------
  p = await page('?answer=YPRG'); await tap(inGroup(p, 'Difficulty', /^Bay/), 300);
  for (const g of ['bbbb', 'cccc', 'gggg', 'rrrr']) { await clear(p); await log(p, g); }
  await clear(p); await log(p, 'yprg'); await p.waitForTimeout(7500);
  ok('G29 last-row win: walrus card on the results, a real button', !!(await p.$('button.info-card--sighting')) && /walrus/i.test(await txt(p, 'button.info-card--sighting') || ''));

  // ---------- one boat per win (the boat ladder): seeded days bring their own boats on their own days ----------
  p = await page('?test&fresh&seed=29&harbor-win=old'); await log(p, 'pppp'); await p.waitForTimeout(7500);
  const boat1 = await txt(p, '.earned__open strong');
  ok('G30 the 30th day: just the Houseboat on the card, no flipping', /Houseboat/.test(boat1 || '') && !(await p.$('.earned__flip button')), boat1);

  // ---------- Practice ----------
  p = await page('?fresh');
  await tap(inGroup(p, 'Difficulty', /^Practice/), 400);
  ok('P1 Practice heading', /^Practice fleet/.test(await txt(p, 'h2.visually-hidden')));
  // The picker (docs/PRACTICE-SPOTS-PLAN.md): choices before the first row start a new fleet in that size.
  await tap(inGroup(p, 'Marks', /^Totals/), 300);
  await tap(inGroup(p, 'Spots', /^6$/), 400);
  ok('P2 Totals, 6 spots: a 6-spot board with no preset lit', (await p.getAttribute('main', 'data-spots')) === '6' && (await p.$$('.practice-preset[aria-pressed="true"]')).length === 0);
  await tap(p.locator('.practice-preset.game-btn--hard'), 400);
  ok('P3 Play Open Sea: Totals, 5 spots, Open Sea lit', (await p.getAttribute('main', 'data-spots')) === '5' && /Totals/.test(await txt(p, '[aria-label="Marks"] [aria-pressed="true"]')) && !!(await p.$('.practice-preset.game-btn--hard[aria-pressed="true"]')));
  await log(p, 'bcgpr');
  // force: the locked pills say they're unavailable (aria-disabled), which Playwright reads as disabled; a tap still opens the note.
  await inGroup(p, 'Spots', /^4$/).click({ force: true }); await p.waitForTimeout(400);
  ok('P3b after a row the picker is locked: a tap shows the note, the board stays', !!(await p.$('.practice-switches__note')) && (await p.getAttribute('main', 'data-spots')) === '5');
  ok('P3b2 locked: the Marks and Spots pills say they are unavailable too', (await p.$$('[aria-label="Marks"] [aria-disabled="true"]')).length === 2 && (await p.$$('[aria-label="Spots"] [aria-disabled="true"]')).length === 3);
  await p.mouse.click(5, 5); await p.waitForTimeout(300);
  ok('P3c a tap elsewhere closes the note', !(await p.$('.practice-switches__note')));
  await tap(btn(p, 'Game options', { exact: true }), 300);
  ok('P4 Options: Replay, New game, Give up', (await p.$$eval('.options__item strong', a => a.map(e => e.textContent))).join() === 'Replay,New game,Give up');
  await tap(p.getByRole('dialog').getByRole('button', { name: /^Give up/ }), 4500);
  if (await p.$('.end-card')) await tap(btn(p, 'Close', { exact: true }), 500);
  ok('P5 Give up: Keep playing replaces the ships', (await p.$$('.tray .keep-playing button')).length === 3 && !(await p.$('.tray .picker')));
  ok('P6 Give up: main button is New game', /New game/.test(await txt(p, '.tray .main-btn')));
  await tap(inGroup(p, 'Spots', /^4$/), 400);
  ok('P6b game over: the picker is open again (no note), 4 spots starts a new fleet', !(await p.$('.practice-switches__note')) && (await p.getAttribute('main', 'data-spots')) === '4' && !!(await p.$('.tray .picker')));
  await tap(inGroup(p, 'Spots', /^5$/), 400);
  await log(p, 'bcgpr');
  await tap(btn(p, 'Game options', { exact: true }), 300);
  await tap(p.getByRole('dialog').getByRole('button', { name: /^Give up/ }), 4500);
  if (await p.$('.end-card')) await tap(btn(p, 'Close', { exact: true }), 500);
  await tap(btn(p, /^New game/), 500);
  ok('P7 New game: ships are back, a fresh board in the same setup', !!(await p.$('.tray .picker')) && /^Score 0\./.test(await p.getAttribute('.score__btn', 'aria-label') || '') && (await p.getAttribute('main', 'data-spots')) === '5');

  // ---------- Harbor log ----------
  p = await page('?fresh&seed=3&mode=all');
  await tap(btn(p, 'Harbor log', { exact: true }), 600);
  ok('A1 log icon is marked as the current page', (await p.getAttribute('[aria-label="Harbor log"]', 'aria-current')) === 'page');
  ok('A2 opens on this week (This week, → disabled)', await p.locator('text=This week').first().isDisabled() && await p.$eval('[aria-label="Next week"]', e => e.disabled));
  let pages = 1; while (!(await p.$eval('[aria-label="Previous week"]', e => e.disabled)) && pages < 30) { await tap(btn(p, 'Previous week', { exact: true }), 250); pages++; }
  ok('A3 number of pages, launch week to this week', pages === 5, `${pages} pages, first: ${await txt(p, '.log__range')}`);
  const before = await p.$$eval('.day-row__note', a => a.map(e => e.textContent));
  // 4 days before launch, each with its noon row too (the noon boards, web only)
  ok('A4 days before launch say "Before launch"', before.filter(t => t === 'Before launch').length === 8, before.join(','));
  await tap(btn(p, 'This week'), 500);
  ok('A5 This week jumps back', await p.$eval('[aria-label="Next week"]', e => e.disabled));
  const solved = await p.$$eval('.day-game--won', a => a.length);
  ok('A6 seeded days show as solved', solved >= 3, `${solved} solved`);
  const allRows = await p.$$eval('.day-row', a => a.length);
  await tap(inGroup(p, 'Show', /^Unsolved/), 400);
  ok('A7 Unsolved hides finished days', (await p.$$eval('.day-row', a => a.length)) < allRows);
  await tap(inGroup(p, 'Show', /^All/), 300);
  await tap(btn(p, /: Solved/), 700);
  ok('A8 picking a day opens that game', !!(await p.$('.day-panel')) || !!(await p.$('.play-area')));
  ok('A9 past day: "Today →" in the bar', !!(await p.$('.topbar__today')));
  await tap(btn(p, 'Today →'), 500);
  ok('A10 Today → comes back to today', !(await p.$('.topbar__today')));

  // ---------- Achievements (fleet) ----------
  p = await page('?fresh');
  await tap(btn(p, 'Your fleet', { exact: true }), 700);
  const lockedRare = (await p.$$('.info-card__art.is-locked')).length;
  ok('F1 fresh: rare sightings hidden until found', lockedRare >= 4, `${lockedRare} hidden`);
  ok('F1b the save section is last, with a code to copy', (await txt(p, '#fleet-save-title')) === 'Save your progress' && /^FOG1/.test(await p.$eval('.save-card__code', (e) => e.value)));
  const greyed = await p.$$eval('[style*="grayscale"]', a => a.length);
  ok('F2 fresh: animals and boats greyed', greyed >= 10, `${greyed} greyed`);
  await tap(inGroup(p, 'Fleet view', /^Still to find/), 400);
  ok('F3 Still to find lists what is left', (await p.$$('.fleet__item')).length > 5);
  await tap(inGroup(p, 'Fleet view', /^Harbor/), 400);
  await tap(inGroup(p, 'Harbor light', /^Dusk/), 300);
  ok('F4 Dusk: dusk is on', (await p.getAttribute('html', 'data-look')) === 'dark');
  await tap(inGroup(p, 'Harbor light', /^Storm/), 300);
  ok('F4b Storm: stormy night is on', (await p.getAttribute('html', 'data-look')) === 'storm');
  await p.addStyleTag({ content: '[data-look="dark"] body { background: #2e8b57 !important; }' });
  await p.screenshot({ path: '/tmp/rb/func/dusk-green.png' });
  await tap(inGroup(p, 'Harbor light', /^Light/), 300);
  ok('F5 Light: dusk is off', (await p.getAttribute('html', 'data-look')) === null);
  const plane = '[role=switch]:has-text("No match plane")'; const was = await p.getAttribute(plane, 'aria-checked');
  await tap(p.getByRole('switch', { name: /No match plane/ })); ok('F6 plane switch flips', (await p.getAttribute(plane, 'aria-checked')) !== was);
  const dwas = await p.getAttribute('[role=switch]:has-text("Descriptions")', 'aria-checked'); await tap(p.getByRole('switch', { name: /Descriptions/ }));
  ok('F7 descriptions switch flips', (await p.getAttribute('[role=switch]:has-text("Descriptions")', 'aria-checked')) !== dwas);
  const quietNow = await p.$$eval('.is-quiet[aria-hidden=true]', a => a.length);
  await tap(p.getByRole('switch', { name: /Descriptions/ })); await p.waitForTimeout(200);
  const quietBack = await p.$$eval('.is-quiet[aria-hidden=true]', a => a.length);
  ok('Q1 descriptions off: notes are quiet and hidden from screen readers; on: shown', quietNow !== quietBack && Math.max(quietNow, quietBack) >= 3 && Math.min(quietNow, quietBack) === 0, `${quietNow} / ${quietBack}`);
  await tap(btn(p, /^How to build your fleet/), 400);
  const guideOpen = !!(await p.$('.dialog--rules'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok('F9 How to build your fleet opens, Escape closes it', guideOpen && !(await p.$('.dialog--rules')));
  p = await page('?fresh&add-rare=all');
  await tap(btn(p, 'Your fleet', { exact: true }), 700);
  ok('F8 after sightings: rare cards light up', (await p.$$('[id^="fleet-rare-"] .info-card__art.is-locked')).length === 0);

  // ---------- boat looks: a boat with two earned looks can switch ----------
  p = await page('?fresh&seed=6&mode=all'); await log(p, 'pppp');
  await tap(btn(p, 'Your fleet', { exact: true }), 800);
  const looks = await p.$$eval('.fleet__years button:not([disabled])', a => a.map(b => b.getAttribute('aria-pressed')));
  await p.locator('.fleet__years button:not([disabled])').nth(1).click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(300);
  const after = await p.$$eval('.fleet__years button:not([disabled])', a => a.map(b => b.getAttribute('aria-pressed')));
  ok('F10 a boat with two earned looks switches look', looks.length >= 2 && after[1] === 'true' && looks[1] !== 'true', `${looks} → ${after}`);

  // ---------- streak repair ----------
  p = await page('?test&fresh&seed=5&skip=1,2');
  await log(p, 'pppp'); await p.waitForTimeout(7500);
  ok('R1 missed days: repair offered', !!(await p.$('text=Repair streak')));
  await tap(btn(p, 'Repair streak'), 800);
  ok('R2 repair: streak is back', /Streak repaired/.test(await p.textContent('main')));

  // ---------- opened from a results card: the fleet jumps to that section ----------
  p = await page('?answer=YPRG&fresh&harbor-win=old');
  await tap(inGroup(p, 'Difficulty', /^Bay/), 300);
  await log(p, 'yprg'); await p.waitForTimeout(7000);
  await tap(p.locator('button.earned__slot--animal').first(), 1000);
  const headTop = await p.$eval('#fleet-creatures', e => Math.round(e.getBoundingClientRect().top)).catch(() => null);
  ok('J1 animal card opens the fleet at Animal sightings', headTop !== null && headTop >= -5 && headTop < 120 && await p.evaluate(() => scrollY > 0), `top ${headTop}`);

  // ---------- How to play + nav ----------
  // ---------- the harbor win screen (the default) ----------
  p = await page('?answer=YPRG,YPRGB'); await tap(inGroup(p, 'Difficulty', /^Bay/), 300);
  await log(p, 'yprg'); await p.waitForTimeout(6000);
  ok('W1 a win opens the harbor', !!(await p.$('.harbor-results .harbor-scene')));
  ok('W2 the harbor tells its story to screen readers', /sails into the harbor/.test(await txt(p, '.harbor-scene .visually-hidden') || ''), await txt(p, '.harbor-scene .visually-hidden'));
  await p.waitForTimeout(4500);
  ok('W3 the results roll up by themselves', (await p.getAttribute('.harbor-results', 'data-sheet')) === 'up');
  ok('W4 then focus is on the result heading', await p.evaluate(() => document.activeElement.tagName === 'H2'));
  await tap(p.locator('.harbor-results__handle'), 1200);
  ok('W5 the handle puts the results away', (await p.getAttribute('.harbor-results', 'data-sheet')) === 'down');
  // Teaching it on the first days (rules/harborTeaching.ts): the pill, and a ring on one thing.
  ok('W5b a first harbor invites a tap', (await p.$$('.harbor-scene__tap-hint')).length === 1 && (await p.$$('.tap-ring:not([hidden])')).length === 1);
  // Tap anything in the harbor: the pier boat's note (rules/harborNotes.ts).
  { const bb = await p.locator('.harbor-scene .pier-boat').first().boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); } // it bobs: tap its spot
  await p.waitForTimeout(500);
  ok('W6 tapping the pier boat brings its note', /Nice work, you earned it/.test(await txt(p, '.tap-note') || ''), await txt(p, '.tap-note'));
  ok('W6b and the invite pill goes', (await p.$$('.harbor-scene__tap-hint')).length === 0);
  // The nautilus (the same score in both games) shows in both harbors of the pair, the first one too when you go back.
  ok('W7 no nautilus before the Open Sea is played', (await p.$$('.harbor-scene .animal--nautilus')).length === 0);
  await tap(inGroup(p, 'Difficulty', /^Open Sea/), 400);
  await log(p, 'yprgb'); await p.waitForTimeout(6000);
  ok('W8 the same score on the Open Sea: a nautilus in its harbor', (await p.$$('.harbor-scene .animal--nautilus')).length === 1);
  await tap(inGroup(p, 'Difficulty', /^Bay/), 2500);
  ok('W9 back to the Bay: its harbor has the nautilus too', (await p.$$('.harbor-scene .animal--nautilus')).length === 1);
  await p.close();
  p = await page('?fresh');
  await tap(btn(p, 'How to play', { exact: true }), 500);
  ok('H1 Help opens', /How to play/.test(await txt(p, 'main h2')));
  ok('H2 title is a way home', !!(await p.$('.topbar__home')));
  await tap(btn(p, 'Back to the game'), 400);
  ok('H3 Back to the game', !!(await p.$('.play-area')));

  console.log(results.join('\n'));
  console.log(`\n${results.filter(r => r.startsWith('PASS')).length} pass, ${results.filter(r => r.startsWith('FAIL')).length} fail`);
  console.log('page errors:', errors.length ? errors.slice(0, 8) : 'none');
  await b.close(); srv.close();
})();
