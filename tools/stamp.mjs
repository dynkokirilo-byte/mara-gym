// Cache busting: adds ?v=<content hash> to the CSS and JS links in index.html after every build,
// so a browser that already has the old files never mixes a new page with old styles or scripts.
import fs from 'node:fs';
import crypto from 'node:crypto';

let html = fs.readFileSync('index.html', 'utf8');
for (const f of ['css/style.css', 'js/app.js', 'js/intro.js']) {
  const v = crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
  const re = new RegExp(`(["'])${f.replace(/[./]/g, '\\$&')}(\\?v=[0-9a-f]+)?\\1`, 'g');
  if (!re.test(html)) throw new Error(`${f} is not linked from index.html`);
  html = html.replace(re, `$1${f}?v=${v}$1`);
}
fs.writeFileSync('index.html', html);
console.log('stamped index.html');
