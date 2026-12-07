// Compares the computed style of every element between two builds, in the same game state.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const serve = (root, port) => http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0]); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); }).listen(port);
const s1 = serve('/tmp/rb/outHEAD', 5171), s2 = serve('/tmp/rb/out', 5172);
const STATE = process.env.STATE || 'opensea', W = +(process.env.W || 390), LOOK = process.env.LOOK || 'light';
const grab = () => { const out = {}; const all = document.querySelectorAll('#root *');
  all.forEach((e, i) => { const cs = getComputedStyle(e); const key = i + ' ' + e.tagName.toLowerCase(); // by position: class names may be renamed
    const o = {}; for (const p of cs) o[p] = cs.getPropertyValue(p); out[key] = o; }); return out; };
async function run(port, b) {
  const ctx = await b.newContext({ viewport: { width: W, height: 844 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { let s = 12345; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; });
  const p = await ctx.newPage(); await p.clock.setFixedTime(new Date('2026-12-06T15:00:00Z'));
  const type = async (s) => { for (const c of s) await p.keyboard.press(c); await p.keyboard.press('Enter'); await p.waitForTimeout(900); };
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
    const lab = { log: 'Harbor log', fleet: 'Your fleet', help: 'Help' }[STATE];
    if (lab) { await p.getByRole('button', { name: lab, exact: true }).first().click(); await p.waitForTimeout(800); }
  }
  // The old build may still call it "dusk": OLD_DARK names the value the old build uses.
  if (LOOK === 'dark') await p.evaluate((v) => { document.documentElement.dataset.look = v; }, port === 5171 ? (process.env.OLD_DARK || 'dark') : 'dark');
  await p.waitForTimeout(200); const r = await p.evaluate(grab); await ctx.close(); return r;
}
(async () => { const b = await chromium.launch(); const a = await run(5171, b), c = await run(5172, b); let n = 0;
  for (const k of Object.keys(a)) { if (!c[k]) { console.log('only in old:', k); continue; }
    for (const prop of Object.keys(a[k])) if (!prop.startsWith('--') && c[k][prop] !== undefined && a[k][prop].replace(/\s+/g, ' ') !== c[k][prop].replace(/\s+/g, ' ') && !/^(transition|animation)/.test(prop)) { if (n++ < 60) console.log(k.slice(0, 70), '|', prop, ':', a[k][prop].slice(0, 60), '->', c[k][prop].slice(0, 60)); } }
  console.log(n, 'differences'); await b.close(); s1.close(); s2.close(); })();
