// "Before / after" pictures for the CSS steps: 17 game states x phone and desktop x light and dark.
// Same day, same random numbers, motion reduced, so two runs of the same build give the same pictures.
// Usage: OUT=/tmp/rb/shots/before ROOT=/tmp/rb/out node visual-check.js   (LOOKS=storm, or light,dark,storm: which looks)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.env.ROOT || '/tmp/rb/out', OUT = process.env.OUT || '/tmp/rb/shots/now'; fs.mkdirSync(OUT, { recursive: true });
const PORT = 5180 + Math.floor(Math.random() * 10);
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0]); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); }).listen(PORT);
const seeded = () => { let s = 12345; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; };
(async () => {
  const b = await chromium.launch(); const errors = [];
  for (const [size, w, h] of [['phone', 390, 844], ['desktop', 1280, 860]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', deviceScaleFactor: 1 });
    await ctx.addInitScript(seeded);
    const go = async (u) => { const p = await ctx.newPage(); await p.clock.setFixedTime(new Date('2026-12-06T15:00:00Z'));
      p.on('pageerror', e => errors.push(e.message)); await p.goto(`http://localhost:${PORT}/index.html${u}`); await p.waitForTimeout(600); return p; };
    const snap = async (p, name) => {
      await p.mouse.move(0, 0); await p.evaluate(() => document.activeElement?.blur?.()); await p.waitForTimeout(250);
      for (const look of (process.env.LOOKS || 'light,dark').split(',')) {
        await p.evaluate((l) => { if (l !== 'light') document.documentElement.dataset.look = l; else delete document.documentElement.dataset.look; }, look);
        await p.waitForTimeout(150);
        await p.screenshot({ path: `${OUT}/${name}__${size}__${look}.png`, fullPage: true, animations: 'disabled', caret: 'hide' });
      }
      await p.evaluate(() => { delete document.documentElement.dataset.look; });
    };
    const intro = async (p) => { if (await p.$('.intro__play')) { await p.locator('.intro__play').first().click(); } await p.waitForSelector('.row.is-current'); await p.waitForFunction(() => !document.querySelector('[role=dialog]')); await p.waitForTimeout(600); };
    // Type a guess and wait until the game has really logged it (the row count read out changes).
    const type = async (p, s) => {
      const before = await p.evaluate(() => document.querySelectorAll('.board .row:not(.row.is-current) .slot__boat').length);
      for (const c of s) await p.keyboard.press(c); await p.keyboard.press('Enter');
      try { await p.waitForFunction((n) => document.querySelectorAll('.board .row:not(.row.is-current) .slot__boat').length > n, before, { timeout: 5000 }); }
      catch (e) { console.log('NOT LOGGED', s, p.url(), await p.evaluate(() => document.querySelector('h2')?.textContent), await p.evaluate(() => ({ cur: document.querySelectorAll('.row.is-current .slot__boat').length, active: document.activeElement?.outerHTML.slice(0, 120), status: document.querySelector('[role=status].visually-hidden')?.textContent, main: document.querySelector('.main-btn')?.outerHTML.slice(0,150) }))); throw e; }
      await p.waitForTimeout(800);
    };
    const pill = (p, g, n) => p.getByRole('group', { name: g }).getByRole('button', { name: n }).first().click();
    let p = await go('?fresh&seed=12'); await snap(p, '01-welcome');
    await intro(p); await type(p, 'bcgp'); await snap(p, '02-bay');
    await pill(p, 'Difficulty', /^Open Sea/); await p.waitForTimeout(300); await type(p, 'bcgpy'); await snap(p, '03-open-sea');
    await pill(p, 'Difficulty', /^Practice/); await p.waitForTimeout(300); await type(p, 'bcgp'); await snap(p, '04-practice');
    await p.getByRole('button', { name: 'Game options', exact: true }).click(); await p.waitForTimeout(400); await snap(p, '05-options');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.getByRole('button', { name: /^Notes/ }).first().click(); await p.waitForTimeout(400); await snap(p, '06-notes');
    p = await go('?answer=YPRG'); await intro(p); await pill(p, 'Difficulty', /^Bay/); await type(p, 'yprg'); await p.waitForTimeout(1500); await snap(p, '07-win-banner');
    await p.waitForTimeout(6500); await snap(p, '08-results');
    await p.getByRole('button', { name: 'Show my guesses' }).first().click(); await p.waitForTimeout(500); await snap(p, '09-finished-board');
    p = await go('?fresh&seed=12&add-rare=albatross,crab,red-lobster'); await intro(p);
    for (const [lab, n] of [['Harbor log', '10-harbor-log'], ['Your fleet', '11-fleet'], ['How to play', '12-help']]) {
      await p.getByRole('button', { name: lab, exact: true }).first().click(); await p.waitForTimeout(700); await snap(p, n);
    }
    // More states (Dec 18, for the CSS refactor): a half-filled row, a loss before and after the reveal, a streak
    // repair on offer, and a harbor with everything earned.
    p = await go('?fresh&seed=12'); await intro(p); for (const c of 'bc') await p.keyboard.press(c); await p.waitForTimeout(400); await snap(p, '13-half-row');
    p = await go('?answer=YPRG,GGPYR'); await intro(p); await pill(p, 'Difficulty', /^Open Sea/); await p.waitForTimeout(300);
    for (const g of ['bbbbb', 'ccccc', 'bcbcb', 'cbcbc', 'bbccc', 'ccbbb', 'bcccb', 'cbbbc', 'bbbcc', 'cccbb']) await type(p, g);
    await p.waitForTimeout(7000); await snap(p, '14-lost');
    await p.getByRole('button', { name: 'Reveal the fleet' }).first().click(); await p.waitForTimeout(1500); await snap(p, '15-lost-revealed');
    p = await go('?fresh&seed=10&skip=1&add-repairs=1&answer=YPRG'); await intro(p); await pill(p, 'Difficulty', /^Bay/); await type(p, 'yprg'); await p.waitForTimeout(8000); await snap(p, '16-repair-offered');
    p = await go('?fresh&seed=400&add-rare=all'); await intro(p);
    await p.getByRole('button', { name: 'Your fleet', exact: true }).first().click(); await p.waitForTimeout(900); await snap(p, '17-fleet-everything');
    await ctx.close();
  }
  console.log(fs.readdirSync(OUT).length, 'pictures in', OUT); console.log('page errors:', errors.length ? errors.slice(0, 5) : 'none');
  await b.close(); srv.close();
})();
