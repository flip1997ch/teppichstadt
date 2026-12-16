// Kurzcheck: lädt die gebaute Seite headless, klickt "Spielen" und meldet Fehler.
// Aufruf: node tools/smoke.cjs dist/index.html   (braucht playwright, in der Cloud-Umgebung vorhanden)
const { chromium } = require('playwright');
const path = require('node:path');
(async () => {
  const file = path.resolve(process.argv[2] || 'dist/index.html');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + file);
  await p.waitForTimeout(3000);
  await p.mouse.click(200, 375); // "Spielen"
  await p.waitForTimeout(3000);
  const st = await p.evaluate(() => ({ ART: typeof ART, ANIM: typeof ANIM, SND: typeof SND }));
  await b.close();
  console.log(JSON.stringify(st), errs.length ? errs : 'keine Fehler');
  if (errs.length || Object.values(st).includes('undefined')) process.exit(1);
})();
