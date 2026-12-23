// Compares the computed style of every element between two builds, in the same game state.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const serve = (root, port) => http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0]); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); }).listen(port);
const s1 = serve('/tmp/rb/outHEAD', 5171), s2 = serve('/tmp/rb/out', 5172);
const STATE = process.env.STATE || 'opensea', W = +(process.env.W || 390), LOOK = process.env.LOOK || 'light';
// ANIM=1: motion on, and compare only how things animate (animation-*, transform-origin, transform-box).
const ANIM = !!process.env.ANIM;
const grab = () => { const out = {}; const all = document.querySelectorAll('#root *');
  all.forEach((e, i) => { const cs = getComputedStyle(e); const key = i + ' ' + e.tagName.toLowerCase(); // by position: class names may be renamed
    const o = {}; for (const p of cs) o[p] = cs.getPropertyValue(p); out[key] = o;
    // ::before and ::after too (the harbor's water, the next boat's glow…), when they're drawn.
    for (const pseudo of ['::before', '::after']) { const ps = getComputedStyle(e, pseudo); if (ps.content === 'none' || ps.content === 'normal') continue;
      const q = {}; for (const p of ps) q[p] = ps.getPropertyValue(p); out[key + pseudo] = q; } }); return out; };
async function run(port, b) {
  const ctx = await b.newContext({ viewport: { width: W, height: 844 }, reducedMotion: ANIM ? 'no-preference' : 'reduce' });
  await ctx.addInitScript(() => { let s = 12345; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; });
  const p = await ctx.newPage(); await p.clock.setFixedTime(new Date('2026-12-06T15:00:00Z'));
  // Type a guess and wait until the game has really logged it, so both builds play exactly the same game.
  const logged = () => p.evaluate(() => document.querySelectorAll('.board .row:not(.row.is-current) .slot__boat').length);
  const type = async (s) => { const n = await logged(); for (const c of s) await p.keyboard.press(c); await p.keyboard.press('Enter');
    await p.waitForFunction((n) => document.querySelectorAll('.board .row:not(.row.is-current) .slot__boat').length > n, n, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(500); };
  const intro = async () => { if (await p.$('.intro__play')) await p.locator('.intro__play').first().click(); await p.waitForTimeout(800); };
  if (STATE === 'opensea') { await p.goto(`http://localhost:${port}/index.html?fresh&seed=12`); await p.waitForTimeout(600); await intro();
    await p.getByRole('group', { name: 'Difficulty' }).getByRole('button', { name: /^Open Sea/ }).click(); await p.waitForTimeout(300); await type('bcgpy'); }
  if (STATE === 'win') { await p.goto(`http://localhost:${port}/index.html?answer=YPRG`); await p.waitForTimeout(600); await intro();
    await p.getByRole('group', { name: 'Difficulty' }).getByRole('button', { name: /^Bay/ }).click(); await type('yprg'); await p.waitForTimeout(1500); }
  if (STATE === 'options') { await p.goto(`http://localhost:${port}/index.html?fresh&seed=12`); await p.waitForTimeout(600); await intro();
    await p.getByRole('group', { name: 'Difficulty' }).getByRole('button', { name: /^Practice/ }).click(); await type('bcgp');
    await p.getByRole('button', { name: 'Game options', exact: true }).click(); await p.waitForTimeout(400); }
  if (['log', 'fleet', 'help', 'results'].includes(STATE)) {
    await p.goto(`http://localhost:${port}/index.html?fresh&seed=12&add-rare=albatross,crab,red-lobster`); await p.waitForTimeout(600); await intro();
    if (STATE === 'results') { await type('bcgp'); }
    const lab = { log: 'Harbor log', fleet: 'Your fleet', help: 'How to play' }[STATE];
    if (lab) { await p.getByRole('button', { name: lab, exact: true }).first().click(); await p.waitForTimeout(800); }
  }
  if (STATE === 'halfrow') { await p.goto(`http://localhost:${port}/index.html?fresh&seed=12`); await p.waitForTimeout(600); await intro();
    for (const c of 'bc') await p.keyboard.press(c); await p.waitForTimeout(400); }
  if (STATE === 'lost') { await p.goto(`http://localhost:${port}/index.html?answer=YPRG,GGPYR`); await p.waitForTimeout(600); await intro();
    await p.getByRole('group', { name: 'Difficulty' }).getByRole('button', { name: /^Open Sea/ }).click(); await p.waitForTimeout(300);
    for (const g of ['bbbbb', 'ccccc', 'bcbcb', 'cbcbc', 'bbccc', 'ccbbb', 'bcccb', 'cbbbc', 'bbbcc', 'cccbb']) await type(g); await p.waitForSelector('.lost-choice', { timeout: 20000 }); await p.waitForTimeout(1500); }
  if (STATE === 'repair') { await p.goto(`http://localhost:${port}/index.html?fresh&seed=10&skip=1&add-repairs=1&answer=YPRG`); await p.waitForTimeout(600); await intro();
    await p.getByRole('group', { name: 'Difficulty' }).getByRole('button', { name: /^Bay/ }).click(); await type('yprg'); await p.getByRole('button', { name: 'Repair streak' }).waitFor({ timeout: 20000 }); await p.waitForTimeout(1500); }
  if (STATE === 'fleetall') { await p.goto(`http://localhost:${port}/index.html?fresh&seed=400&add-rare=all`); await p.waitForTimeout(600); await intro();
    await p.getByRole('button', { name: 'Your fleet', exact: true }).first().click(); await p.waitForTimeout(900); }
  // The old build may still call it "dusk": OLD_DARK names the value the old build uses.
  if (LOOK === 'dark') await p.evaluate((v) => { document.documentElement.dataset.look = v; }, port === 5171 ? (process.env.OLD_DARK || 'dark') : 'dark');
  await p.waitForTimeout(200); const r = await p.evaluate(grab); await ctx.close(); return r;
}
(async () => { const b = await chromium.launch(); const a = await run(5171, b), c = await run(5172, b); let n = 0;
  for (const k of Object.keys(a)) { if (!c[k]) { console.log('only in old:', k); continue; }
    for (const prop of Object.keys(a[k])) if (!prop.startsWith('--') && c[k][prop] !== undefined && a[k][prop].replace(/\s+/g, ' ') !== c[k][prop].replace(/\s+/g, ' ') && (ANIM ? /^(animation|transform-origin|transform-box)/.test(prop) : !/^(transition|animation)/.test(prop))) { if (n++ < 60) console.log(k.slice(0, 70), '|', prop, ':', a[k][prop].slice(0, 60), '->', c[k][prop].slice(0, 60)); } }
  console.log(n, 'differences'); await b.close(); s1.close(); s2.close(); })();
