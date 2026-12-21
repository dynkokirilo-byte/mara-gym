// Renders every product view to img/p/<id>-<view>.webp (1000x1250) and -s.webp (480x600)
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
const only = process.argv[2] ? process.argv[2].split(',') : null;
fs.mkdirSync('img/p', { recursive: true });
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const page = await browser.newPage();
await page.goto('file:///' + path.resolve('tools/garments/index.html').replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
await page.evaluate(async () => { document.body.style.background = '#fff'; await document.fonts.load('900 40px "Grenze Gotisch"'); await document.fonts.load('600 20px "Golos Text"'); });
const list = await page.evaluate(() => Object.entries(window.PRODUCTS_ART).map(([id, p]) => [id, ['front', 'back', 'detail', 'look'].filter(v => p[v])]));
const manifest = {};
for (const [id, views] of list) {
  if (only && !only.includes(id)) continue;
  manifest[id] = views;
  for (const v of views) {
    for (const [suffix, w] of [['', 1000], ['-s', 480]]) {
      await page.setViewport({ width: w, height: w * 1.25, deviceScaleFactor: 1 });
      await page.evaluate((id, v, w) => {
        const st = document.getElementById('stage');
        st.innerHTML = window.renderProduct(id, v).replace(/width="1000" height="1250"/, `width="${w}" height="${w * 1.25}"`);
      }, id, v, w);
      await new Promise(r => setTimeout(r, 120));
      await page.screenshot({ path: `img/p/${id}-${v}${suffix}.webp`, type: 'webp', quality: suffix ? 80 : 84, clip: { x: 0, y: 0, width: w, height: w * 1.25 } });
    }
    process.stdout.write(`${id}:${v} `);
  }
}
if (!only) fs.writeFileSync('tools/out/manifest.json', JSON.stringify(manifest, null, 1));
await browser.close();
console.log('\ndone');
