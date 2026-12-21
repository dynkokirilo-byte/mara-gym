// Downloads product photos from the brands' public Shopify catalogs and frames each one as 4:5 WebP
// on one shared grey backdrop: img/p/<id>-<view>.webp (1000×1250) and <id>-<view>-s.webp (480×600).
// Flat-lay shots on a light background are padded (nothing is cropped) and their background is
// matched to the shared grey; dark studio shots are cropped to 4:5.
// Usage: node tools/fetch-products.mjs [id,id,...]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs/promises';
import path from 'node:path';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const SHOP = { darc: 'darcsport.com', yla: 'www.youngla.com', gr: 'gymreapers.com' };

// id, shop, handle, [view, image index in the shop listing, optional forced mode 'pad' | 'cover']
const TEE = (d) => [['back', 0], ['front', 2], ['on', 1], ['onb', 3], ['detail', d]];
export const LIST = [
  ['revenge-joggers', 'yla', '2016', [['on', 0, 'pad'], ['look', 5, 'pad']]],
  ['stone-code-pants', 'darc', 'stone-code-lightweight-lounger-sweat-pants-in-wolf-gray', [['front', 0], ['back', 2], ['on', 1], ['onb', 4], ['detail', 5]]],
  ['spinea-capri', 'darc', 'spinea-chroma-raw-hem-grunge-capri-sweat-pants-in-light-athletic-gray', [['front', 0], ['back', 2], ['on', 1], ['onb', 3], ['look', 5]]],
  ['hollow-virtue-shorts', 'darc', 'hollow-virtue-post-lounge-sweat-shorts-in-black', [['front', 0], ['back', 2], ['on', 1], ['detail', 7]]],
  ['wlvs-compression', 'darc', 'wlvs-frvr-future-ls-compression-shirt-in-black', [['front', 0], ['back', 2], ['on', 3], ['onb', 1], ['detail', 4]]],
  ['wlvs-compression-cream', 'darc', 'wlvs-frvr-future-ls-compression-shirt-in-black-cream', [['front', 0], ['back', 2], ['on', 3], ['onb', 1], ['detail', 4]]],
  ['crown-of-thorns-tee', 'darc', 'crown-of-thorns-premium-oversized-tee-in-black', TEE(6)],
  ['divine-touch-tee', 'darc', 'divine-touch-premium-oversized-tee-in-black', TEE(7)],
  ['mighty-protector-tee', 'darc', 'mighty-protector-premium-oversized-tee-in-black', TEE(7)],
  ['for-our-sins-tee', 'darc', 'for-our-sins-grunge-raw-hem-box-cut-tee-in-black-super-sun-fade', TEE(7)],
  ['for-our-sins-hoodie', 'darc', 'for-our-sins-bishop-hoodie-in-black', TEE(7)],
  ['reapers-ascension-hoodie', 'darc', 'reapers-ascension-pierce-hoodie-in-black', TEE(7)],
  ['divine-touch-hoodie', 'darc', 'divine-touch-bishop-hoodie-in-black-super-sun-fade', TEE(7)],
  ['nfgu-zip', 'darc', 'nfgu-club-distressed-grunge-mid-length-raw-hem-zip-hoodie-in-black', [['back', 0], ['front', 1]]],
  ['chrome-wolf-zip', 'darc', 'chrome-wolf-chambers-zip-hoodie-in-light-athletic-gray', TEE(7)],
  ['wolf-cross-beanie', 'darc', 'wolf-iron-cross-cap-beanie-in-black', [['front', 0], ['back', 1]]],
  ['barbed-beanie', 'yla', '9025', [['front', 1], ['look', 3], ['on', 2]]],
  ['olympia-straps', 'gr', 'olympia-lifting-straps', [['front', 0], ['flat', 3], ['detail', 1], ['on', 4]]],
  ['mantra-bag', 'darc', 'our-mantra-weekender-bag-in-black', [['front', 0], ['side', 1], ['detail', 5], ['set', 7]]],
  ['tee-box-set', 'darc', 'man-vs-machine-tee-box-set-in-black', [['box', 1], ['set', 0], ['closed', 2], ['on', 3], ['detail', 6]]],
];

const only = process.argv[2] ? process.argv[2].split(',') : null;
const outDir = path.resolve('img/p');
await fs.mkdir(outDir, { recursive: true });

async function get(url, as = 'json') {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.ok) return as === 'json' ? r.json() : Buffer.from(await r.arrayBuffer());
    await new Promise(res => setTimeout(res, 800 * (i + 1)));
  }
  throw new Error('fetch failed ' + url);
}

const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');
await page.evaluate(() => {
  window.load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  // average colour + spread of the four corner patches
  window.stats = async (src) => {
    const im = await load(src), c = document.createElement('canvas'), w = 300, h = Math.round(300 * im.height / im.width);
    c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
    const px = [];
    for (const [cx, cy] of [[0, 0], [w - 14, 0], [0, h - 14], [w - 14, h - 14], [0, h / 2 - 7], [w - 14, h / 2 - 7]]) {
      const d = x.getImageData(cx, cy, 14, 14).data; let r = 0, g = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      const n = d.length / 4; px.push([r / n, g / n, b / n]);
    }
    const avg = [0, 1, 2].map(k => px.reduce((s, p) => s + p[k], 0) / px.length);
    const spread = Math.max(...px.map(p => Math.hypot(p[0] - avg[0], p[1] - avg[1], p[2] - avg[2])));
    return { avg, spread, ratio: im.width / im.height };
  };
  window.frame = async (src, mode, bg, target, W, H, q) => {
    const im = await load(src), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    if (mode === 'pad') {
      x.fillStyle = `rgb(${bg.map(Math.round).join(',')})`; x.fillRect(0, 0, W, H);
      const s = Math.min(W / im.width, H / im.height), dw = im.width * s, dh = im.height * s, dx = (W - dw) / 2, dy = (H - dh) / 2;
      x.drawImage(im, dx, dy, dw, dh);
      // feather the seams between photo and padding
      const f = Math.round(W * 0.045), col = (a) => `rgba(${bg.map(Math.round).join(',')},${a})`;
      if (dx > 1) for (const [x0, x1] of [[dx, dx + f], [dx + dw, dx + dw - f]]) { const g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, col(1)); g.addColorStop(1, col(0)); x.fillStyle = g; x.fillRect(Math.min(x0, x1), 0, f, H); }
      if (dy > 1) for (const [y0, y1] of [[dy, dy + f], [dy + dh, dy + dh - f]]) { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, col(1)); g.addColorStop(1, col(0)); x.fillStyle = g; x.fillRect(0, Math.min(y0, y1), W, f); }
    } else {
      const s = Math.max(W / im.width, H / im.height), dw = im.width * s, dh = im.height * s;
      x.drawImage(im, (W - dw) / 2, (H - dh) * 0.3, dw, dh);
    }
    // light studio backdrops are matched to the shared grey too
    if (bg[0] * 0.3 + bg[1] * 0.59 + bg[2] * 0.11 > 150) {
      const gain = target.map((t, k) => t / bg[k]);
      const d = x.getImageData(0, 0, W, H), p = d.data;
      for (let i = 0; i < p.length; i += 4) { p[i] = Math.min(255, p[i] * gain[0]); p[i + 1] = Math.min(255, p[i + 1] * gain[1]); p[i + 2] = Math.min(255, p[i + 2] * gain[2]); }
      x.putImageData(d, 0, 0);
    }
    const small = document.createElement('canvas'); small.width = 480; small.height = 600;
    const sx = small.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(c, 0, 0, 480, 600);
    return [c.toDataURL('image/webp', q), small.toDataURL('image/webp', q - 0.02)];
  };
});

const jobs = [];
for (const [id, shop, handle, picks] of LIST) {
  if (only && !only.includes(id)) continue;
  const { product } = await get(`https://${SHOP[shop]}/products/${handle}.json`);
  for (const [view, n, force] of picks) {
    const im = product.images[n];
    if (!im) { console.log('missing image', id, view, n); continue; }
    const url = im.src + (im.src.includes('?') ? '&' : '?') + 'width=1400';
    const buf = await get(url, 'buf');
    const data = `data:image/jpeg;base64,${buf.toString('base64')}`;
    const st = await page.evaluate((s) => stats(s), data);
    const lum = st.avg[0] * 0.3 + st.avg[1] * 0.59 + st.avg[2] * 0.11;
    jobs.push({ id, view, shop, data, st, mode: force || (lum > 150 && st.spread < 14 ? 'pad' : 'cover') });
  }
  console.log('fetched', id);
}

// shared backdrop: the grey of Darc Sport's flat-lay shots (#b7b7b7); css uses the same value as --photo
const target = [183, 183, 183];

for (const j of jobs) {
  const [big, small] = await page.evaluate((s, m, bg, t) => frame(s, m, bg, t, 1000, 1250, 0.84), j.data, j.mode, j.st.avg, target);
  await fs.writeFile(path.join(outDir, `${j.id}-${j.view}.webp`), Buffer.from(big.split(',')[1], 'base64'));
  await fs.writeFile(path.join(outDir, `${j.id}-${j.view}-s.webp`), Buffer.from(small.split(',')[1], 'base64'));
  console.log(j.mode.padEnd(5), `${j.id}-${j.view}`, j.st.avg.map(Math.round).join(','), 'spread', j.st.spread.toFixed(1));
}
await browser.close();
