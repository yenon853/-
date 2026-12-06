// Capture every frame of web/index.html?export at 1080x1920 / 30fps with Playwright (Chromium).
// Usage: node scripts/render_frames.js <outDir> [only-times-csv]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(__dirname, '../web/index.html') + '?export=1');
  const fonts = await page.evaluate(() => window.fontsReady);
  if (!fonts.suez || !fonts.varela) { console.error('FONTS NOT LOADED', fonts); process.exit(2); }
  console.log('fonts:', JSON.stringify(fonts));
  const end = await page.evaluate(() => window.TIMELINE.end);
  const times = only || Array.from({ length: Math.round(end * 30) }, (_, i) => i / 30);
  const stage = await page.$('#stage');
  for (let i = 0; i < times.length; i++) {
    await page.evaluate(t => window.renderAt(t), times[i]);
    const name = only ? `t_${times[i].toFixed(2)}.png` : `f_${String(i).padStart(5, '0')}.png`;
    await stage.screenshot({ path: path.join(out, name), animations: 'disabled' });
    if (!only && i % 60 === 0) process.stdout.write(`${i}/${times.length} `);
  }
  console.log(`\n${times.length} frames → ${out}`);
  await browser.close();
})();
