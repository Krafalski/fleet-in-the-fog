// Every route, old (Reddit, Dec 4) vs new (rebuild). For each scenario: do the steps, then report where you are.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const serve = (root, port) => http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0]); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); }).listen(port);
const S = [serve('/tmp/old/out', 5281), serve('/tmp/rb/out', 5282)];
const WIDTH = Number(process.env.W || 390);

const probe = () => {
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const main = document.querySelector('main.screen'); const cls = main ? [...main.classList] : [];
  const screen = cls.includes('game') ? 'GAME ' + (cls.find((c) => c.startsWith('game--')) || '').replace('game--', '') : (cls[1] || '?').toUpperCase();
  const dlg = [...document.querySelectorAll('[role=dialog], [role=alertdialog]')].filter(vis).map((d) => d.getAttribute('aria-label') || d.querySelector('h2,h3')?.textContent?.trim() || 'dialog');
  const sub = document.querySelector('header p, .topbar p')?.textContent?.trim();
  let part = '';
  if (cls.includes('game')) part = document.querySelector('.board-final') && vis(document.querySelector('.board-final')) ? 'finished board' : vis(document.querySelector('.day-panel')) ? 'results' : document.querySelector('.board') ? 'board' : '';
  const focus = document.querySelector('.is-focus, .is-picked, [aria-pressed="true"].harbor__boat, .sighting[aria-pressed="true"]');
  const focusTxt = focus ? (focus.getAttribute('aria-label') || focus.textContent.trim().slice(0, 30)) : '';
  const mainBtn = document.querySelector('.main-btn, .dock .primary-btn'); const breakdown = vis(document.querySelector('.score__breakdown'));
  return [screen, part, sub && `"${sub}"`, dlg.length ? 'pop-up: ' + dlg.join(',') : '', focusTxt && 'at: ' + focusTxt, window.scrollY > 40 ? 'scroll ' + Math.round(window.scrollY) : '', breakdown ? 'score breakdown open' : ''].filter(Boolean).join(' · ');
};
const buttons = () => [...document.querySelectorAll('main button, main a, [role=dialog] button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.picker, .board, .tray__tools, .pill-group, .pills'); })
  .map((e) => (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 34)).filter(Boolean);

const allButtons = () => [...document.querySelectorAll('button, a')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.board, .devbar'); }).map((e) => (e.getAttribute('aria-label') || e.textContent).trim().replace(/\\s+/g, ' ').slice(0, 30)).filter(Boolean);
const T = {
  bottle: /^(How to play|Help)/, book: /^Harbor log/, light: /fleet/i, home: /back to the game|^Fleet in the Fog/i,
};
const LOSE = ['bbbb', 'cccc', 'gggg', 'bbcc', 'ccbb', 'bcbc'];
const giveUp = async (a) => { await a.diff(/^Practice/); await a.keys('bcgp'); await a.tap(/options/i); await a.tap(/^Give up/); await a.wait(6500); };
const SCEN = [
  ['Practice give up: end pop-up buttons', '?fresh&seed=12', async (a) => { await giveUp(a); a.list(); }],
  ['Practice give up → pop-up ✕', '?fresh&seed=12', async (a) => { await giveUp(a); await a.tap(/^(Close|✕)/); a.list(); }],
  ['Practice give up → pop-up New game', '?fresh&seed=12', async (a) => { await giveUp(a); await a.tap(/^New game/); }],
  ['Practice over → tray / bar buttons', '?fresh&seed=12', async (a) => { await giveUp(a); await a.tap(/^(Close|✕)/); a.listAll(); }],
  ['Practice over → Today\'s Bay', '?fresh&seed=12', async (a) => { await giveUp(a); await a.tap(/^(Close|✕)/); await a.tap(/Today.s Bay/); }],
  ['Daily loss: results buttons', '?answer=YPRG', async (a) => { for (const g of LOSE) await a.keys(g); await a.wait(7500); await a.closeEnd(); a.list(); }],
  ['Daily loss → Keep trying', '?answer=YPRG', async (a) => { for (const g of LOSE) await a.keys(g); await a.wait(7500); await a.closeEnd(); await a.tap(/^Keep trying/); a.listAll(); }],
  ['Daily loss → Reveal the fleet', '?answer=YPRG', async (a) => { for (const g of LOSE) await a.keys(g); await a.wait(7500); await a.closeEnd(); await a.tap(/^Reveal/); a.list(); }],
  ['Log → a past day Open Sea', '?fresh&seed=12&skip=2', async (a) => { await a.tap(T.book); await a.p.locator('.day-game').nth(1).click(); await a.wait(900); }],
  ['Past day → "Today →" link', '?fresh&seed=12&skip=2', async (a) => { await a.tap(T.book); await a.p.locator('.day-game').first().click(); await a.wait(900); await a.tap(/Today/); }],
  ['Past day → Open Sea tab stays on that day', '?fresh&seed=12&skip=2', async (a) => { await a.tap(T.book); await a.p.locator('.day-game').first().click(); await a.wait(900); await a.diff(/^Open Sea/); }],
  ['Welcome → Help link', '?fresh&seed=12', async (a) => { }, true],
];

(async () => { const b = await chromium.launch(); const rows = [];
  for (const [name, url, steps, keepIntro] of SCEN) { const row = { name };
    for (const [ver, port] of [['old', 5281], ['new', 5282]]) {
      const ctx = await b.newContext({ viewport: { width: WIDTH, height: 844 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
      await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
      await p.clock.setFixedTime(new Date('2026-12-06T15:00:00Z')); await p.goto(`http://localhost:${port}/index.html${url}`); await p.waitForTimeout(700);
      if (!keepIntro && await p.$('.intro__play')) { await p.locator('.intro__play').first().click(); await p.waitForTimeout(800); }
      if (keepIntro) { const h = p.locator('.intro__card').getByRole('button', { name: /Help|How to play/ }); if (await h.count()) { await h.first().click(); await p.waitForTimeout(800); } }
      const notes = []; let listed = null;
      const a = { p, note: (t) => notes.push(t), wait: (ms) => p.waitForTimeout(ms),
        tap: async (re, scope) => { const root = scope ? p.locator(scope).first() : p; const l = root.getByRole('button', { name: re }).or(root.getByRole('link', { name: re }));
          const vis = l.filter({ visible: true }); if (!(await vis.count())) { notes.push('MISSING ' + re); return; } await vis.first().click(); await p.waitForTimeout(900); },
        diff: async (re) => { await p.getByRole('group', { name: 'Difficulty' }).getByRole('button', { name: re }).first().click(); await p.waitForTimeout(600); },
        group: async (g, re) => { const l = p.getByRole('group', { name: g }).getByRole('button', { name: re }); if (await l.count()) { await l.first().click(); await p.waitForTimeout(500); } else notes.push('MISSING group ' + g); },
        keys: async (s) => { for (const c of s) await p.keyboard.press(c); await p.keyboard.press('Enter'); await p.waitForTimeout(1000); },
        closeEnd: async () => { const ex = p.getByRole('button', { name: /^(Close|✕|See the day|See your results)/ }).filter({ visible: true }); if (await ex.count()) { await ex.first().click(); await p.waitForTimeout(800); } },
        list: () => { listed = true; }, listAll: () => { listed = 'all'; } };
      try { await steps(a); } catch (e) { notes.push('ERROR ' + e.message.split('\n')[0].slice(0, 80)); }
      let where = ''; try { where = await p.evaluate(probe); } catch (e) { where = 'probe error'; }
      const btns = listed ? await p.evaluate(listed === 'all' ? allButtons : buttons).catch(() => []) : null;
      row[ver] = where + (notes.length ? '  [' + notes.join('; ') + ']' : '') + (btns ? '\n      buttons: ' + [...new Set(btns)].join(' | ') : '');
      await ctx.close(); }
    rows.push(row); console.log(`\n## ${name}\n  OLD: ${row.old}\n  NEW: ${row.new}`); }
  fs.writeFileSync('/tmp/nav/rows.json', JSON.stringify(rows, null, 1));
  await b.close(); S.forEach((s) => s.close()); })();
