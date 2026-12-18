// Things that must not move: the nav bar's height (every screen), where the board starts, and where the tray sits
// (phone and desktop), whatever the game, the mode or the moment. Prints a table and FAILs anything that moves.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT || '/tmp/rb/out';
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0]); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); }).listen(5149);
const rect = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top + scrollY), Math.round(r.left), Math.round(r.width), Math.round(r.height)]; };
(async () => {
  const b = await chromium.launch(); let fails = 0;
  for (const [size, w, h] of [['phone', 390, 844], ['desktop', 1280, 900]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); await p.clock.setFixedTime(new Date('2026-12-06T15:00:00Z'));
    await p.goto('http://localhost:5149/index.html?answer=YPRG,GGPYR'); await p.waitForTimeout(500);
    if (await p.$('.intro__play')) { await p.locator('.intro__play').first().click(); await p.waitForTimeout(700); }
    const pill = async (g, n) => { await p.getByRole('group', { name: g }).getByRole('button', { name: n }).first().click(); await p.waitForTimeout(400); };
    const keys = async (s, enter = true) => { for (const c of s) await p.keyboard.press(c); if (enter) { await p.keyboard.press('Enter'); await p.waitForTimeout(900); } };
    const rows = [];
    const take = async (name) => { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150);
      rows.push({ name, over: await p.evaluate(() => ['.topbar__nav', '.game__head', '.fog-line', '.fog-card'].filter((s) => { const e = document.querySelector(s); return e && e.scrollHeight > e.clientHeight + 1; })), nav: await p.evaluate(rect, '.topbar__nav'), board: await p.evaluate(rect, '.board'), tray: await p.evaluate(rect, '.tray'),
        // the fog's hidden spots sit right over the first row's spots (null while a note covers the fog)
        lined: await p.evaluate(() => { const c = (s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.left + r.width / 2); }).join(',');
          const fog = c('.fog-spot'), row = c('.board > .row:first-of-type .slot'); return !fog || !row ? true : fog === row; }) }); };
    await pill('Difficulty', /^Bay/); await take('Bay, empty');
    await keys('bcg', false); await take('Bay, 3 ships placed');
    await p.keyboard.press('p'); await p.keyboard.press('Enter'); await p.waitForTimeout(900); await take('Bay, a row logged');
    await keys('prgy'); await p.waitForTimeout(300); await take('Bay, an albatross note showing');
    await pill('Difficulty', /^Open Sea/); await take('Open Sea, empty');
    await keys('bbbbb'); await take('Open Sea, a row logged');
    await pill('Difficulty', /^Practice/); await take('Practice Bay');
    await pill('Practice size', /^Open Sea/); await take('Practice Open Sea');
    await pill('Feedback', /^Totals/); await take('Practice, totals only');
    for (const [lab, n] of [['Harbor log', 'Harbor log'], ['Your fleet', 'Fleet'], ['How to play', 'Help']]) {
      await p.getByRole('button', { name: lab, exact: true }).first().click(); await p.waitForTimeout(600); await take(n); }
    for (const r of rows) if (!r.lined) { fails++; console.log(`FAIL ${size}: ${r.name}: the fog's spots are not over the board's spots`); }
    for (const r of rows) if (r.over.length) { fails++; console.log(`FAIL ${size}: ${r.name}: content spills out of`, r.over.join(', ')); }
    console.log(`\n== ${size}  (top, left, width, height)`);
    for (const r of rows) console.log(r.name.padEnd(34), 'nav', JSON.stringify(r.nav), ' board', JSON.stringify(r.board?.slice(0, 2) ?? '-'), ' tray', JSON.stringify(r.tray ?? '-'));
    const same = (k, f, list) => { const vals = list.filter((r) => r[k]).map((r) => JSON.stringify(f(r[k]))); const ok = new Set(vals).size <= 1;
      if (!ok) { fails++; console.log(`FAIL ${size}: ${k} moves:`, [...new Set(vals)].join(' | ')); } };
    same('nav', (v) => v, rows);
    const game = rows.filter((r) => r.board);
    same('board', (v) => v.slice(0, 2), game);
    same('tray', (v) => size === 'phone' ? [v[1], v[2], v[3]] : v, game); // phone: the tray is pinned to the bottom; its size and side must hold
    await ctx.close();
  }
  console.log(fails ? `\n${fails} FAIL` : '\nAll steady: the nav, the board and the tray stay put, and the fog lines up with the board.');
  await b.close(); srv.close();
})();
