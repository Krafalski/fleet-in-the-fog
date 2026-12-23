// After each guess on a phone: is the row you play next fully visible above the tray? (old vs new)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const serve = (root, port) => http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0]); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); }).listen(port);
const S = [serve('/tmp/old/out', 5291), serve('/tmp/rb/out', 5292)];
const G = ['bcgpy', 'ypgcb', 'bbbbb', 'ccccc', 'ggggg', 'ppppp', 'yyyyy', 'rrrrr', 'bcbcb'];
const L = ['bbbb', 'cccc', 'gggg', 'bbcc', 'ccbb', 'bcbc', 'gpgp', 'pgpg'];
(async () => { const b = await chromium.launch();
  for (const [label, url, mode, guesses, keepTrying] of [['Open Sea', '?fresh&seed=12', /^Open Sea/, G, false], ['Bay loss → Keep trying', '?answer=YPRG', null, L, true]]) {
    for (const [ver, port] of [['old', 5291], ['new', 5292]]) {
      const p = await b.newPage({ viewport: { width: 390, height: 760 }, reducedMotion: 'reduce' });
      await p.clock.setFixedTime(new Date('2026-12-06T15:00:00Z')); await p.goto(`http://localhost:${port}/index.html${url}`); await p.waitForTimeout(700);
      if (await p.$('.intro__play')) { await p.locator('.intro__play').first().click(); await p.waitForTimeout(800); }
      if (mode) { await p.getByRole('group', { name: 'Difficulty' }).getByRole('button', { name: mode }).click(); await p.waitForTimeout(500); }
      const look = () => p.evaluate(() => { const row = document.querySelector('.row.is-current, .row--current'); const tray = document.querySelector('.tray, .dock');
        if (!row) return 'no current row'; const r = row.getBoundingClientRect(); const t = tray ? tray.getBoundingClientRect().top : innerHeight;
        return r.top >= 0 && r.bottom <= t + 1 ? 'visible' : `HIDDEN (row ${Math.round(r.top)}–${Math.round(r.bottom)}, tray at ${Math.round(t)})`; });
      const out = [];
      for (let i = 0; i < guesses.length; i++) {
        if (keepTrying && i === 6) { await p.waitForTimeout(7500); const k = p.getByRole('button', { name: /^Keep trying/ }).filter({ visible: true }); if (await k.count()) { await k.first().click(); await p.waitForTimeout(1200); out.push('[kept trying] ' + await look()); } }
        for (const c of guesses[i]) await p.keyboard.press(c); await p.keyboard.press('Enter'); await p.waitForTimeout(1300); out.push(`${i + 1}:` + (await look()));
      }
      console.log(label, ver.toUpperCase(), '\n   ' + out.join('\n   ')); await p.close(); } }
  await b.close(); S.forEach((s) => s.close()); })();
