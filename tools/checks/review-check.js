// Checks for the Dec 6 review fixes: double taps log one row; pop-ups hold and return keyboard focus.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const srv = http.createServer((q, r) => { const f = path.join(process.env.ROOT || '/tmp/rb/out', q.url.split('?')[0]); r.end(fs.existsSync(f) ? fs.readFileSync(f) : ''); }).listen(5156);
(async () => { const b = await chromium.launch(); const out = {};
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto('http://localhost:5156/index.html?fresh&seed=12'); await p.waitForTimeout(600);
  if (await p.$('.intro__play')) { await p.locator('.intro__play').first().click(); await p.waitForTimeout(700); }
  for (const c of 'bcgp') await p.keyboard.press(c);
  // Enter and two clicks in the same moment
  await p.evaluate(() => { const btn = document.querySelector('.main-btn'); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); btn.click(); btn.click(); });
  await p.waitForTimeout(1200);
  out.rowsLogged = await p.$$eval('.board > .row', (rows) => rows.filter((r) => r.querySelector('.slot svg') && !r.classList.contains('is-current')).length);
  // Notes pop-up from the keyboard
  await p.locator('.legend__notes').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  out.focusInside = await p.evaluate(() => !!document.activeElement.closest('.dialog__card'));
  for (let i = 0; i < 6; i++) await p.keyboard.press('Tab');
  out.stillInside = await p.evaluate(() => !!document.activeElement.closest('.dialog__card'));
  await p.keyboard.press('Shift+Tab'); out.shiftInside = await p.evaluate(() => !!document.activeElement.closest('.dialog__card'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  out.backOnNotes = await p.evaluate(() => document.activeElement.classList.contains('legend__notes'));
  console.log(out); await b.close(); srv.close(); })();
