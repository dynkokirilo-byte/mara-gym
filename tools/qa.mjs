// Screenshot QA. Usage: node tools/qa.mjs <w> <h> <shots comma list> [mobile]
import puppeteer from 'puppeteer-core';
const [,, w = 1440, h = 900, list = 'intro', mobile] = process.argv;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars'] });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', e => errs.push(String(e)));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
await page.setViewport({ width: +w, height: +h, deviceScaleFactor: mobile ? 2 : 1, isMobile: !!mobile, hasTouch: !!mobile });
if (mobile) await page.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36');
await page.goto('http://127.0.0.1:5176/', { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const to = async (y) => { await page.evaluate((y) => { window.MARA_LENIS ? window.MARA_LENIS.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); }, y); await wait(900); };
const dims = await page.evaluate(() => ({ introEnd: document.getElementById('top').offsetHeight - innerHeight, cat: document.getElementById('catalog').offsetTop, catH: document.getElementById('catalog').offsetHeight, fit: document.getElementById('fit').offsetTop, gift: document.getElementById('gift').offsetTop, max: document.documentElement.scrollHeight - innerHeight }));
console.log(JSON.stringify(dims));
for (const s of list.split(',')) {
  const [name, arg] = s.split(':');
  if (name === 'intro') await to(0), await wait(800);
  if (name === 'spin') await to(dims.introEnd * 0.25);
  if (name === 'lift') await to(dims.introEnd * (0.47 + 0.53 * (+arg || 0.5)));
  if (name === 'liftmv') { // shot while the sheet is still moving up
    const L = (v) => dims.introEnd * (0.47 + 0.53 * v), x = +arg || 0.5;
    for (let i = 0; i <= 12; i++) { await page.evaluate((y) => { window.MARA_LENIS ? window.MARA_LENIS.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); }, L(x - 0.2 + 0.2 * i / 12)); await wait(40); }
  }
  if (name === 'hero') await to(dims.introEnd + 2);
  if (name === 'cat') await to(dims.cat + (+arg || 0) * Math.max(0, dims.catH - +h));
  if (name === 'catpx') await to(dims.cat + (+arg || 0));
  if (name === 'fit') await to(dims.fit + (+arg || 0));
  if (name === 'gift') await to(dims.gift + (+arg || 0));
  if (name === 'end') await to(dims.max);
  if (name === 'pp') { await page.evaluate((id) => { document.querySelector(`[data-open="${id}"]`).click(); }, arg || 'requiem-pants'); await wait(1200); }
  if (name === 'key') { for (const k of arg.split('+')) { await page.keyboard.press(k); await wait(250); } await wait(700); }
  if (name === 'ppscroll') { await page.evaluate(() => { const s = document.querySelector('.pp__sheet'); s.scrollTop = 900; document.querySelector('.pp__info').scrollTop = 600; }); await wait(500); }
  if (name === 'temp') { await page.evaluate((v) => { const i = document.getElementById('tempIn'); i.value = v; i.dispatchEvent(new Event('input')); }, arg); await wait(900); }
  if (name === 'hover') { const [x, y] = arg.split('x').map(Number); await page.mouse.move(x - 40, y - 30); await page.mouse.move(x, y, { steps: 8 }); await wait(700); }
  await page.screenshot({ path: `tools/out/qa-${w}-${s.replace(/[:.]/g, '_')}.png` });
}
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no errors');
await browser.close();
