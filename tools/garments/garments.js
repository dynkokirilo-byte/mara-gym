/* MARA product renders: garments drawn as SVG "ghost mannequin" shots.
   window.renderProduct(id, view) -> <svg> string. Used by tools/render-products.mjs */

const GHOST = 'M50 2 C31 11 17 28 16 54 C15 74 14 90 9 104 C7 109 5 113 2 118 C10 116 18 111 24 104 C27 110 31 114 37 118 C42 114 46 109 50 103 C54 109 58 114 63 118 C69 114 73 110 76 104 C82 111 90 116 98 118 C95 113 93 109 91 104 C86 90 85 74 84 54 C83 28 69 11 50 2 Z M27 49 C34 51 41 55 46 61 C44 67 37 70 31 66 C27 62 26 56 27 49 Z M73 49 C66 51 59 55 54 61 C56 67 63 70 69 66 C73 62 74 56 73 49 Z';

const FAB = {
  black:    { base: '#1e1e21', rib: '#18181b', hi: 0.12, lo: 0.6, edge: 0.6, noise: 0.10, cord: '#2a2a2e' },
  graphite: { base: '#47474b', rib: '#3e3e42', hi: 0.12, lo: 0.5, edge: 0.5, noise: 0.10, cord: '#2b2b2f' },
  bone:     { base: '#d8d0c0', rib: '#cfc6b5', hi: 0.20, lo: 0.30, edge: 0.32, noise: 0.08, cord: '#e8e1d3' },
  red:      { base: '#7a1019', rib: '#6c0e16', hi: 0.13, lo: 0.55, edge: 0.55, noise: 0.10, cord: '#1e1e21' },
};
const INK = { bone: '#ebe4d6', black: '#141416', red: '#b8121f', silver: '#c9c9cc' };

let uid = 0;
let NOBG = false;
const ghost = (x, y, s, fill, extra = '') => `<path d="${GHOST}" fill-rule="evenodd" fill="${fill}" transform="translate(${x} ${y}) scale(${s})" ${extra}/>`;
const bl = (x, y, size, txt, fill, extra = '') => `<text x="${x}" y="${y}" font-family="Grenze Gotisch" font-weight="900" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${txt}</text>`;

/* ---------- print generators ---------- */
function thornVine(points, fill, w = 7, seed = 1) {
  // points: array of [x,y]; draws a smooth stem with alternating thorns
  let rnd = seed;
  const r = () => ((rnd = (rnd * 9301 + 49297) % 233280) / 233280);
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x1, y1] = points[i], [x2, y2] = points[i + 1];
    d += ` Q${x1} ${y1} ${(x1 + x2) / 2} ${(y1 + y2) / 2}`;
  }
  const last = points[points.length - 1];
  d += ` L${last[0]} ${last[1]}`;
  let thorns = '';
  // sample along segments
  let side = 1;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i], [bx, by] = points[i + 1];
    const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.floor(len / 34));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
      const tx = (bx - ax) / len, ty = (by - ay) / len, nx = -ty * side, ny = tx * side;
      const L = 16 + r() * 12, b = 6;
      thorns += `<path d="M${x - tx * b} ${y - ty * b} L${x + nx * L + tx * L * 0.55} ${y + ny * L + ty * L * 0.55} L${x + tx * b} ${y + ty * b} Z" fill="${fill}"/>`;
      side *= -1;
    }
  }
  return `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>${thorns}`;
}

function roseWindow(cx, cy, R, fill) {
  let s = `<g fill="none" stroke="${fill}" stroke-width="${R * 0.045}">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}"/><circle cx="${cx}" cy="${cy}" r="${R * 0.9}" stroke-width="${R * 0.02}"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R * 0.3}"/>`;
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, a1 = a - Math.PI / n * 0.78, a2 = a + Math.PI / n * 0.78;
    const p = (rr, aa) => `${cx + Math.cos(aa) * rr} ${cy + Math.sin(aa) * rr}`;
    // lancet petal from r .32 to .86
    s += `<path d="M${p(R * 0.34, a1)} L${p(R * 0.62, a1)} Q${p(R * 0.86, a1 + 0.02)} ${p(R * 0.86, a)} Q${p(R * 0.86, a2 - 0.02)} ${p(R * 0.62, a2)} L${p(R * 0.34, a2)} Z"/>`;
    s += `<circle cx="${cx + Math.cos(a) * R * 0.52}" cy="${cy + Math.sin(a) * R * 0.52}" r="${R * 0.045}" fill="${fill}"/>`;
  }
  // quatrefoil centre
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    s += `<circle cx="${cx + Math.cos(a) * R * 0.12}" cy="${cy + Math.sin(a) * R * 0.12}" r="${R * 0.11}"/>`;
  }
  return s + '</g>';
}

function spine(cx, top, bottom, w, fill) {
  let s = `<g fill="${fill}">`;
  const n = 17;
  // skull-less spine: cervical small -> lumbar big
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), y = top + (bottom - top) * t;
    const k = 0.55 + t * 0.6, h = (bottom - top) / n * 0.62;
    const bw = w * 0.32 * k, ww = w * (0.55 + 0.45 * Math.sin(t * Math.PI * 0.9 + 0.3)) * k;
    s += `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${h}" rx="${h * 0.35}"/>`;
    s += `<path d="M${cx - bw / 2} ${y + h * 0.25} Q${cx - ww * 0.55} ${y - h * 0.05} ${cx - ww} ${y + h * 0.35} Q${cx - ww * 0.62} ${y + h * 0.55} ${cx - bw / 2} ${y + h * 0.75} Z"/>`;
    s += `<path d="M${cx + bw / 2} ${y + h * 0.25} Q${cx + ww * 0.55} ${y - h * 0.05} ${cx + ww} ${y + h * 0.35} Q${cx + ww * 0.62} ${y + h * 0.55} ${cx + bw / 2} ${y + h * 0.75} Z"/>`;
  }
  // sacrum
  const y = bottom + 6;
  s += `<path d="M${cx - w * 0.42} ${y} L${cx + w * 0.42} ${y} Q${cx + w * 0.3} ${y + w * 0.6} ${cx} ${y + w * 0.95} Q${cx - w * 0.3} ${y + w * 0.6} ${cx - w * 0.42} ${y} Z"/>`;
  // ribs hint (upper back)
  for (let i = 0; i < 6; i++) {
    const t = i / 5, yy = top + (bottom - top) * (0.12 + t * 0.4);
    const rw = w * (1.25 + Math.sin(t * Math.PI) * 0.55);
    s += `<path d="M${cx - 6} ${yy} C${cx - rw * 0.5} ${yy - 22} ${cx - rw} ${yy + 6} ${cx - rw * 1.05} ${yy + 46}" fill="none" stroke="${fill}" stroke-width="${7 - t * 2}" stroke-linecap="round"/>`;
    s += `<path d="M${cx + 6} ${yy} C${cx + rw * 0.5} ${yy - 22} ${cx + rw} ${yy + 6} ${cx + rw * 1.05} ${yy + 46}" fill="none" stroke="${fill}" stroke-width="${7 - t * 2}" stroke-linecap="round"/>`;
  }
  return s + '</g>';
}

function arcText(cx, cy, r, txt, size, fill, start = 200, end = 340) {
  const id = 'arc' + (++uid);
  const p = (a) => `${cx + Math.cos(a * Math.PI / 180) * r} ${cy + Math.sin(a * Math.PI / 180) * r}`;
  return `<defs><path id="${id}" d="M${p(start)} A${r} ${r} 0 0 1 ${p(end)}"/></defs>
  <text font-family="Grenze Gotisch" font-weight="900" font-size="${size}" fill="${fill}" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${txt}</textPath></text>`;
}

function snowCross(cx, cy, R, fill, sw = 6) {
  let s = `<g stroke="${fill}" stroke-width="${sw}" stroke-linecap="round" fill="none">`;
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`;
    for (const f of [0.55, 0.78]) {
      const bx = cx + Math.cos(a) * R * f, by = cy + Math.sin(a) * R * f, l = R * (0.28 - (f - 0.55) * 0.5);
      s += `<line x1="${bx}" y1="${by}" x2="${bx + Math.cos(a + 0.75) * l}" y2="${by + Math.sin(a + 0.75) * l}"/>`;
      s += `<line x1="${bx}" y1="${by}" x2="${bx + Math.cos(a - 0.75) * l}" y2="${by + Math.sin(a - 0.75) * l}"/>`;
    }
  }
  return s + `</g><circle cx="${cx}" cy="${cy}" r="${sw * 1.4}" fill="${fill}"/>`;
}

/* ---------- core renderer ---------- */
const W = 1000, H = 1250;
function frame({ shape, under = '', inner = '', over = '', folds = [], seams = [], ribs = [], print = '', extras = '', fab, view, knit = false, bg = true, shadow = true }) {
  const id = ++uid;
  const vb = view || [0, 0, W, H];
  const zoom = W / vb[2];
  const f = (d, w, o, b, col) => `<path d="${d}" fill="none" stroke="${col}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" filter="url(#bl${id}_${Math.round(b)})"/>`;
  const blurs = new Set([2, 4, 6, 9, 14, 22, 32, 45]);
  const nb = (b) => [...blurs].reduce((a, c) => Math.abs(c - b) < Math.abs(a - b) ? c : a);
  let foldSvg = '';
  for (const [d, w, o, b] of folds) {
    const hi = o > 0;
    foldSvg += f(d, w, Math.abs(o) * (hi ? fab.hi : fab.lo), nb(b), hi ? '#fff' : '#000');
  }
  const seamSvg = seams.map(d => `<path d="${d}" fill="none" stroke="#000" stroke-opacity="${fab.lo * 0.55}" stroke-width="2.4"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-opacity="${fab.hi * 0.55}" stroke-width="1.6" stroke-dasharray="7 5" transform="translate(3 2)"/>`).join('');
  const ribSvg = ribs.map(d => `<path d="${d}" fill="url(#rib${id})"/><path d="${d}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${W}" height="${H}">
<defs>
  <radialGradient id="bg${id}" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#eeebe6"/><stop offset=".65" stop-color="#e2ded7"/><stop offset="1" stop-color="#cfcac2"/></radialGradient>
  <linearGradient id="lt${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${fab.hi * 0.9}"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${fab.lo * 0.5}"/></linearGradient>
  <clipPath id="cp${id}"><path d="${shape}" clip-rule="evenodd"/></clipPath>
  ${[...blurs].map(b => `<filter id="bl${id}_${b}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('')}
  <filter id="sh${id}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650"><feGaussianBlur stdDeviation="16"/><feOffset dx="0" dy="20"/><feComponentTransfer><feFuncA type="linear" slope=".34"/></feComponentTransfer></filter>
  <filter id="sh2${id}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650"><feGaussianBlur stdDeviation="3"/><feOffset dx="0" dy="3"/><feComponentTransfer><feFuncA type="linear" slope=".45"/></feComponentTransfer></filter>
  <filter id="nz${id}" filterUnits="userSpaceOnUse" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}"><feTurbulence type="fractalNoise" baseFrequency="${0.85 * zoom}" numOctaves="2" seed="${id}"/><feColorMatrix type="saturate" values="0"/></filter>
  <filter id="ink${id}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="${0.9 * Math.min(zoom, 2)}" numOctaves="2" seed="11" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.2 0 0 0 2.2" result="gm"/>
    <feComposite in="d" in2="gm" operator="in"/>
  </filter>
  <pattern id="rib${id}" width="9" height="20" patternUnits="userSpaceOnUse"><rect width="9" height="20" fill="${fab.rib}"/><rect width="2.6" height="20" fill="#000" opacity=".38"/><rect x="5" width="1.6" height="20" fill="#fff" opacity="${fab.hi * 0.6}"/></pattern>
  <pattern id="knit${id}" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M0 0 L2.5 5 L5 0" fill="none" stroke="#000" stroke-opacity=".10" stroke-width=".6"/><path d="M0 1 L2.5 6" fill="none" stroke="#fff" stroke-opacity="${fab.hi * 0.25}" stroke-width=".5"/></pattern>
</defs>
${bg && !NOBG ? `<rect x="-400" y="-400" width="1800" height="2100" fill="url(#bg${id})"/>` : ''}
${shadow ? `<path d="${shape}" fill-rule="evenodd" fill="#000" filter="url(#sh${id})"/>` : ''}
${under}
<path d="${shape}" fill-rule="evenodd" fill="${fab.base}"/>
<g clip-path="url(#cp${id})">
  ${inner}
  <g filter="url(#ink${id})" opacity=".96">${print}</g>
  ${ribSvg}
  ${over}
  <rect x="0" y="0" width="1000" height="1250" fill="url(#lt${id})"/>
  ${foldSvg}
  <path d="${shape}" fill="none" stroke="#000" stroke-opacity="${fab.edge * 0.8}" stroke-width="70" filter="url(#bl${id}_32)"/>
  <path d="${shape}" fill="none" stroke="#fff" stroke-opacity="${fab.hi * 0.7}" stroke-width="5" filter="url(#bl${id}_4)" transform="translate(5 4)"/>
  ${seamSvg}
  ${knit ? `<rect x="0" y="0" width="1000" height="1250" fill="url(#knit${id})"/>` : ''}
  <rect x="0" y="0" width="1000" height="1250" filter="url(#nz${id})" opacity="${fab.noise}" style="mix-blend-mode:overlay"/>
</g>
${extras}
</svg>`;
}

/* ---------- PANTS ---------- */
const PANTS = 'M306 118 Q500 106 694 118 L692 192 C708 236 720 280 726 334 C738 520 744 790 738 1004 C736 1052 726 1082 706 1098 L702 1102 L698 1158 L564 1158 L560 1102 C538 1074 530 1044 532 1004 C528 830 512 640 508 468 Q500 456 492 468 C488 640 472 830 468 1004 C470 1044 462 1074 440 1102 L436 1158 L302 1158 L298 1102 L294 1098 C274 1082 264 1052 262 1004 C256 790 262 520 274 334 C280 280 292 236 308 192 Z';
const PANTS_RIBS = ['M308 118 Q500 106 692 118 L690 192 Q500 182 310 192 Z', 'M298 1104 L440 1104 L436 1158 L302 1158 Z', 'M560 1104 L702 1104 L698 1158 L564 1158 Z'];
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${1000 - +x} ${y}`);
const both = (arr) => arr.flatMap(([d, ...r]) => [[d, ...r], [mirror(d), ...r]]);
const gathers = (x0, x1, y0, y1, step, o = 0.5) => {
  const out = [];
  for (let x = x0; x <= x1; x += step) {
    const j = Math.sin(x * 12.9898) * 4;
    out.push([`M${x + j} ${y0} L${x + j * 0.4 + 3} ${y1}`, 5, -o, 2], [`M${x + j + step * 0.45} ${y0 + 2} L${x + step * 0.45 + 2} ${y1 - 4}`, 6, o * 1.2, 4]);
  }
  return out;
};
const PANTS_FOLDS = [
  ...both([
    ['M372 330 C360 480 356 620 364 760', 70, 0.75, 32],
    ['M492 490 C470 540 440 594 410 656', 14, 0.9, 9],
    ['M486 504 C466 560 446 614 430 676', 7, -0.6, 4],
    ['M478 580 C470 640 466 700 466 760', 7, -0.45, 6],
    ['M300 772 C350 782 404 796 458 808', 34, 0.6, 22],
    ['M296 806 C350 818 404 830 462 840', 12, -0.5, 9],
    ['M272 966 C330 956 400 960 470 976', 16, 0.8, 9],
    ['M272 992 C330 984 400 988 470 1002', 8, -0.7, 4],
    ['M276 1026 C330 1016 400 1020 466 1034', 14, 0.9, 6],
    ['M280 1052 C334 1044 400 1046 462 1060', 8, -0.8, 4],
    ['M288 1078 C336 1070 400 1072 452 1084', 10, 0.8, 4],
    ['M326 200 C322 260 312 304 292 352', 16, -0.35, 9],
  ]),
  ...gathers(326, 668, 194, 232, 26, 0.45),
  ...gathers(304, 430, 1084, 1102, 18, 0.5),
  ...gathers(570, 696, 1084, 1102, 18, 0.5),
  ['M310 198 Q500 188 690 198', 10, -0.7, 4],
];
const PANTS_FRONT_SEAMS = [
  'M336 194 C330 256 312 306 284 356', mirror('M336 194 C330 256 312 306 284 356'),
];
const PANTS_BACK_SEAMS = ['M500 194 C500 300 500 400 500 462', 'M566 270 L668 270 L664 392 Q616 404 570 392 Z'];
function cords(fab, side = 1) {
  const col = fab.cord;
  const c = (d) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="12" stroke-linecap="round" transform="translate(3 5)"/>
    <path d="${d}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2.5" stroke-linecap="round" transform="translate(-2 0)"/>`;
  const aglet = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-6.5" y="0" width="13" height="30" rx="4" fill="#8d8d92"/><rect x="-6.5" y="0" width="5" height="30" rx="3" fill="#d7d7db" opacity=".8"/><rect x="2.5" y="0" width="3" height="30" fill="#000" opacity=".25"/></g>`;
  return c('M486 162 C482 210 474 262 466 304') + c('M514 162 C520 216 530 272 538 318') + aglet(466, 302, 9) + aglet(538, 316, -10) +
    `<circle cx="486" cy="160" r="9" fill="#9a9aa0"/><circle cx="486" cy="160" r="5" fill="#111"/><circle cx="514" cy="160" r="9" fill="#9a9aa0"/><circle cx="514" cy="160" r="5" fill="#111"/>`;
}
function pants(fab, print, view, back = false) {
  return frame({ shape: PANTS, ribs: PANTS_RIBS, folds: PANTS_FOLDS, seams: back ? PANTS_BACK_SEAMS : PANTS_FRONT_SEAMS, fab, print, view, extras: back ? '' : cords(fab), knit: !!view });
}

/* ---------- shared helpers for panels (hood back, pockets) ---------- */
function panel(d, fab, { shadow = 0.5, edge = 0.5, fill } = {}) {
  const i = ++uid;
  return `<defs><clipPath id="pc${i}"><path d="${d}"/></clipPath>
    <filter id="pf${i}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650"><feGaussianBlur stdDeviation="10"/><feOffset dy="10"/></filter>
    <filter id="pe${i}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650"><feGaussianBlur stdDeviation="14"/></filter></defs>
    <path d="${d}" fill="#000" opacity="${shadow}" filter="url(#pf${i})"/>
    <path d="${d}" fill="${fill || fab.base}"/>
    <g clip-path="url(#pc${i})"><path d="${d}" fill="none" stroke="#000" stroke-opacity="${edge}" stroke-width="40" filter="url(#pe${i})"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-opacity="${fab.hi * 0.8}" stroke-width="4" filter="url(#pe${i})" transform="translate(3 3)"/></g>`;
}
function cord(d, col) {
  return `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="12" stroke-linecap="round" transform="translate(3 5)"/>
    <path d="${d}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2.5" stroke-linecap="round" transform="translate(-2 0)"/>`;
}
const aglet = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-6.5" y="0" width="13" height="30" rx="4" fill="#8d8d92"/><rect x="-6.5" y="0" width="5" height="30" rx="3" fill="#d7d7db" opacity=".8"/><rect x="2.5" y="0" width="3" height="30" fill="#000" opacity=".25"/></g>`;
const eyelet = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#9a9aa0"/><circle cx="${x}" cy="${y}" r="5" fill="#111"/>`;

/* ---------- HOODIE ---------- */
const HOODIE = 'M500 96 C586 96 640 140 652 204 C704 214 764 238 796 266 C834 370 852 570 858 820 L862 968 L868 1040 L756 1040 L752 968 C744 780 730 600 716 470 L718 1000 L714 1080 L286 1080 L282 1000 L284 470 C270 600 256 780 248 968 L244 1040 L132 1040 L138 968 C142 820 166 570 204 266 C236 238 296 214 348 204 C360 140 414 96 500 96 Z';
const HOODIE_RIBS = ['M138 968 L248 968 L244 1040 L132 1040 Z', 'M752 968 L862 968 L868 1040 L756 1040 Z', 'M282 1000 L718 1000 L714 1080 L286 1080 Z'];
const HOOD_OPEN = 'M500 150 C556 150 596 186 604 236 C598 272 556 306 500 338 C444 306 402 272 396 236 C404 186 444 150 500 150 Z';
const HOODIE_FOLDS = [
  ['M380 420 C430 440 570 440 620 420', 150, 0.45, 45],
  ...both([
    ['M196 330 C180 500 172 700 178 900', 44, 0.7, 22],
    ['M150 640 C186 650 216 662 250 684', 9, -0.6, 4],
    ['M150 620 C186 628 216 640 250 660', 16, 0.6, 9],
    ['M146 880 C186 874 222 878 252 890', 14, 0.8, 6],
    ['M146 906 C186 900 222 904 252 914', 8, -0.7, 4],
    ['M144 940 C186 932 222 936 250 946', 10, 0.8, 4],
    ['M306 520 C314 660 318 800 314 960', 10, -0.45, 6],
    ['M330 500 C336 640 342 790 338 960', 22, 0.5, 14],
    ['M296 230 C292 320 288 400 288 470', 18, -0.35, 9],
    ['M420 330 C440 380 452 420 460 470', 30, 0.4, 22],
  ]),
  ...gathers(300, 700, 972, 1000, 26, 0.45),
  ...gathers(146, 244, 948, 968, 20, 0.5),
  ...gathers(756, 856, 948, 968, 20, 0.5),
];
const HOODIE_SEAMS = ['M316 212 C300 300 290 380 286 470', 'M684 212 C700 300 710 380 714 470'];
const KANGAROO = 'M372 700 L628 700 L668 930 L332 930 Z';
function hoodInside(fab) {
  return `<path d="${HOOD_OPEN}" fill="#000" opacity=".55"/>
  <path d="${HOOD_OPEN}" fill="none" stroke="${fab.base}" stroke-width="26"/>
  <path d="${HOOD_OPEN}" fill="none" stroke="#fff" stroke-opacity="${fab.hi}" stroke-width="3" transform="translate(0 -9)"/>
  <path d="M500 338 C470 316 440 296 420 280" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="4"/>`;
}
function hoodie(fab, print, view, { back = false, zip = false, backPrintUnderHood = '' } = {}) {
  if (back) {
    const HOOD_BACK = 'M500 100 C598 100 660 160 664 252 C666 322 640 372 600 400 Q500 430 400 400 C360 372 334 322 336 252 C340 160 402 100 500 100 Z';
    return frame({
      shape: HOODIE, ribs: HOODIE_RIBS, folds: HOODIE_FOLDS, seams: HOODIE_SEAMS, fab, print, view, knit: !!view,
      over: panel(HOOD_BACK, fab) + `<path d="M500 104 C500 200 500 300 500 418" fill="none" stroke="#000" stroke-opacity="${fab.lo * 0.6}" stroke-width="3"/>` + backPrintUnderHood,
    });
  }
  const pocket = zip
    ? `<path d="M332 760 C352 820 362 880 366 930" fill="none" stroke="#000" stroke-opacity="${fab.lo * 0.7}" stroke-width="4"/><path d="M668 760 C648 820 638 880 634 930" fill="none" stroke="#000" stroke-opacity="${fab.lo * 0.7}" stroke-width="4"/>`
    : panel(KANGAROO, fab, { shadow: 0.35, edge: 0.35 }) + `<path d="M372 700 C352 760 340 840 332 930" fill="none" stroke="#000" stroke-opacity="${fab.lo * 0.8}" stroke-width="5"/><path d="M628 700 C648 760 660 840 668 930" fill="none" stroke="#000" stroke-opacity="${fab.lo * 0.8}" stroke-width="5"/>`;
  const zipper = zip ? `<rect x="492" y="330" width="16" height="750" fill="#0d0d0e"/><rect x="494" y="330" width="12" height="750" fill="url(#teeth)"/>
    <g transform="translate(500 344)"><rect x="-11" y="0" width="22" height="34" rx="5" fill="#a9a9ae"/><rect x="-11" y="0" width="8" height="34" rx="4" fill="#e3e3e6" opacity=".7"/><rect x="-7" y="30" width="14" height="46" rx="6" fill="#8e8e93"/><rect x="-3" y="40" width="6" height="26" rx="3" fill="#2b2b2e"/></g>` : '';
  const strings = cord('M472 322 C466 380 460 450 456 520', fab.cord) + cord('M528 322 C536 390 544 460 548 540', fab.cord) + aglet(456, 518, 6) + aglet(548, 538, -6) + eyelet(472, 320) + eyelet(528, 320);
  return frame({
    shape: HOODIE, ribs: HOODIE_RIBS, folds: HOODIE_FOLDS, seams: HOODIE_SEAMS, fab, view, knit: !!view,
    print, over: hoodInside(fab) + pocket,
    extras: `<defs><pattern id="teeth" width="12" height="6" patternUnits="userSpaceOnUse"><rect width="12" height="6" fill="#1a1a1c"/><rect x="0" y="0" width="7" height="3" fill="#8b8b90"/><rect x="5" y="3" width="7" height="3" fill="#6d6d72"/></pattern></defs>` + zipper + strings,
  });
}

/* ---------- TEE ---------- */
const TEE = 'M402 150 Q500 126 598 150 C670 168 736 186 780 206 C830 260 868 340 892 430 L760 488 C750 456 738 428 724 408 C728 600 730 820 728 1080 L272 1080 C270 820 272 600 276 408 C262 428 250 456 240 488 L108 430 C132 340 170 260 220 206 C264 186 330 168 402 150 Z';
const TEE_IN = 'M402 150 Q500 126 598 150 C574 214 426 214 402 150 Z';
const TEE_FOLDS = [
  ['M360 360 C420 380 580 380 640 360', 160, 0.45, 45],
  ...both([
    ['M200 260 C178 320 164 370 156 420', 40, 0.7, 22],
    ['M260 290 C266 330 274 370 280 400', 12, -0.5, 6],
    ['M300 480 C306 640 310 820 306 1040', 12, -0.4, 6],
    ['M330 470 C338 640 344 820 340 1040', 26, 0.45, 14],
    ['M410 860 C430 940 440 1000 446 1070', 18, 0.3, 14],
    ['M232 206 C258 250 270 300 276 408', 14, -0.35, 6],
  ]),
];
const TEE_SEAMS = ['M232 206 C258 250 270 300 276 408', 'M768 206 C742 250 730 300 724 408', 'M120 400 L248 456', 'M880 400 L752 456', 'M274 1052 L726 1052'];
function tee(fab, print, view, back = false) {
  const collar = back
    ? `<path d="M402 152 Q500 128 598 152" fill="none" stroke="url(#ribS)" stroke-width="22"/>`
    : `<path d="${TEE_IN}" fill="#000" opacity=".5"/><path d="M402 150 C426 214 574 214 598 150" fill="none" stroke="url(#ribS)" stroke-width="24"/><rect x="482" y="150" width="36" height="16" fill="#111" opacity=".7"/>`;
  return frame({ shape: TEE, folds: TEE_FOLDS, seams: TEE_SEAMS, fab, print, view, knit: !!view, over: collar,
    extras: `<defs><pattern id="ribS" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${fab.rib}"/><rect width="2" height="7" fill="#000" opacity=".35"/></pattern></defs>` });
}

/* ---------- TANK / STRINGER ---------- */
const TANK = 'M404 120 L462 120 C468 200 488 236 500 236 C512 236 532 200 538 120 L596 120 C604 290 652 410 724 470 C728 700 730 880 726 1060 L274 1060 C270 880 272 700 276 470 C348 410 396 290 404 120 Z';
function tank(fab, print, view, back = false) {
  const bind = `<path d="M404 120 C396 290 348 410 276 470" fill="none" stroke="${fab.rib}" stroke-width="16"/><path d="M596 120 C604 290 652 410 724 470" fill="none" stroke="${fab.rib}" stroke-width="16"/>` +
    (back ? `<path d="M462 120 C470 170 530 170 538 120" fill="none" stroke="${fab.rib}" stroke-width="16"/>` : `<path d="M462 120 C468 200 488 236 500 236 C512 236 532 200 538 120" fill="none" stroke="${fab.rib}" stroke-width="16"/>`);
  return frame({ shape: TANK, fab, print, view, knit: !!view, over: bind,
    folds: [['M380 480 C430 500 570 500 620 480', 150, 0.4, 45], ...both([['M300 560 C308 720 310 880 306 1030', 12, -0.4, 6], ['M330 560 C336 720 340 880 336 1030', 24, 0.45, 14]])],
    seams: ['M276 1032 L724 1032'] });
}

/* ---------- RASHGUARD (long / short sleeve) ---------- */
const RASH_LS = 'M436 150 Q500 140 564 150 C600 168 640 184 672 196 C740 230 800 330 840 470 C870 580 890 690 900 780 L836 800 C818 700 790 600 760 520 C730 450 690 400 660 380 C650 520 640 640 648 760 C652 860 656 940 656 1010 L344 1010 C344 940 348 860 352 760 C360 640 350 520 340 380 C310 400 270 450 240 520 C210 600 182 700 164 800 L100 780 C110 690 130 580 160 470 C200 330 260 230 328 196 C360 184 400 168 436 150 Z';
const RASH_SS = 'M436 150 Q500 140 564 150 C600 168 640 184 672 196 C730 222 780 290 812 396 L742 432 C726 410 700 392 660 380 C650 520 640 640 648 760 C652 860 656 940 656 1010 L344 1010 C344 940 348 860 352 760 C360 640 350 520 340 380 C300 392 274 410 258 432 L188 396 C220 290 270 222 328 196 C360 184 400 168 436 150 Z';
function rash(fab, print, view, { back = false, short = false, panelCol } = {}) {
  const shape = short ? RASH_SS : RASH_LS;
  const side = `M340 380 C350 520 360 640 352 760 C348 860 344 940 344 1010 L392 1010 C390 900 394 760 400 620 C404 520 392 440 340 380 Z`;
  const panels = panelCol ? `<path d="${side}" fill="${panelCol}"/><path d="${mirror(side)}" fill="${panelCol}"/>` : '';
  const neck = back ? `<path d="M436 152 Q500 142 564 152" fill="none" stroke="${fab.rib}" stroke-width="14"/>` :
    `<path d="M436 150 Q500 140 564 150 C548 196 452 196 436 150 Z" fill="#000" opacity=".5"/><path d="M436 150 C452 196 548 196 564 150" fill="none" stroke="${fab.rib}" stroke-width="16"/>`;
  const flat = (d) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity="${fab.lo * 0.6}" stroke-width="3"/><path d="${d}" fill="none" stroke="${panelCol ? '#b8121f' : '#fff'}" stroke-opacity="${panelCol ? 0.9 : fab.hi * 1.4}" stroke-width="3" stroke-dasharray="2 4"/>`;
  const raglan = ['M450 160 C420 240 380 320 342 380', 'M550 160 C580 240 620 320 658 380', side.split(' L392')[0]];
  return frame({ shape, fab, print, view, knit: !!view, over: panels + neck,
    folds: [['M400 330 C450 350 550 350 600 330', 160, 0.55, 45], ['M500 420 C500 600 500 800 500 980', 120, 0.25, 45], ...both([['M250 330 C210 450 180 600 150 760', 34, 0.8, 22], ['M262 520 C236 600 214 680 196 770', 8, -0.4, 6], ['M370 700 C380 760 384 840 380 1000', 10, -0.4, 6]])],
    extras: `<g>${raglan.map(flat).join('')}${raglan.map(d => flat(mirror(d))).slice(2).join('')}</g>` });
}

/* ---------- BEANIE ---------- */
const BEANIE = 'M236 820 L240 660 C240 420 360 280 500 280 C640 280 760 420 760 660 L764 820 Q500 842 236 820 Z';
function beanie(fab, view) {
  const cuff = 'M232 640 Q500 620 768 640 L770 822 Q500 846 230 822 Z';
  const patch = `<g transform="translate(500 730)"><rect x="-80" y="-44" width="160" height="88" rx="4" fill="#111113"/><rect x="-80" y="-44" width="160" height="88" rx="4" fill="none" stroke="#3a3a3e" stroke-width="3" stroke-dasharray="5 4" transform="scale(.9)"/>${ghost(-74, -30, 0.5, INK.bone)}${bl(22, 16, 46, 'Mara', INK.bone)}</g>`;
  return frame({ shape: BEANIE, fab, view, knit: false,
    inner: `<rect x="0" y="0" width="1000" height="1250" fill="url(#ribB)"/>`,
    over: panel(cuff, fab, { shadow: 0.55, edge: 0.4, fill: 'url(#ribB)' }) + `<path d="M232 640 Q500 620 768 640" fill="none" stroke="#fff" stroke-opacity="${fab.hi}" stroke-width="5"/>` + patch,
    folds: [['M380 380 C420 360 520 350 600 370', 120, 0.6, 45], ['M260 560 C300 600 320 640 330 660', 30, -0.4, 22]],
    extras: `<defs><pattern id="ribB" width="16" height="30" patternUnits="userSpaceOnUse"><rect width="16" height="30" fill="${fab.base}"/><rect width="5" height="30" fill="#000" opacity=".45"/><rect x="9" width="3" height="30" fill="#fff" opacity="${fab.hi * 0.7}"/></pattern></defs>` });
}

/* ---------- STRAPS ---------- */
function straps(view) {
  const strap = (d, loop, t) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="70" filter="url(#sb)" transform="translate(0 16)"/>
    <path d="${d}" fill="none" stroke="#1b1b1e" stroke-width="64" stroke-linecap="butt"/>
    <path d="${d}" fill="none" stroke="url(#web)" stroke-width="64" stroke-linecap="butt"/>
    <path d="${d}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="64" stroke-dasharray="0" filter="url(#se)" />
    <path d="${d}" fill="none" stroke="#3d3d42" stroke-width="54" stroke-opacity="0"/>
    <path id="sp${t}" d="${d}" fill="none"/>
    <path d="${d}" fill="none" stroke="#5a5a60" stroke-width="56" stroke-dasharray="3 5" stroke-opacity=".0"/>
    <text font-family="Grenze Gotisch" font-weight="900" font-size="34" fill="${INK.red}" dy="12"><textPath href="#sp${t}" startOffset="${t ? 30 : 26}%">Death Grip</textPath></text>
    <path d="${d}" fill="none" stroke="#c8c8cc" stroke-opacity=".25" stroke-width="58" stroke-dasharray="1 9" />
    ${loop}`;
  const loop = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="0" cy="0" rx="62" ry="38" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="30" transform="translate(0 12)" filter="url(#sb)"/><ellipse cx="0" cy="0" rx="62" ry="38" fill="none" stroke="#202024" stroke-width="28"/><ellipse cx="0" cy="0" rx="62" ry="38" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="3" transform="translate(-2 -10)"/><rect x="-34" y="18" width="68" height="44" rx="4" fill="#202024"/><path d="M-26 26 L26 54 M26 26 L-26 54 M-26 26 H26 V54 H-26 Z" stroke="#b8121f" stroke-width="3" fill="none"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(view || [0, 0, 1000, 1250]).join(' ')}" width="1000" height="1250">
  <defs><radialGradient id="sbg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#eeebe6"/><stop offset=".65" stop-color="#e2ded7"/><stop offset="1" stop-color="#cfcac2"/></radialGradient>
  <filter id="sb" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="se" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650"><feGaussianBlur stdDeviation="3"/></filter>
  <pattern id="web" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#1d1d20"/><rect width="3" height="8" fill="#2a2a2e"/></pattern></defs>
  <rect x="-50" y="-50" width="1100" height="1350" fill="url(#sbg)"/>
  ${strap('M380 250 C350 480 440 700 400 900 C380 1000 330 1060 270 1080', loop(380, 205, -4), 0)}
  ${strap('M640 300 C670 520 580 720 620 930 C640 1030 700 1080 760 1090', loop(640, 255, 6), 1)}
  </svg>`;
}

/* ---------- GIFT BOX ---------- */
function giftBox(view) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(view || [0, 0, 1000, 1250]).join(' ')}" width="1000" height="1250">
  <defs><radialGradient id="gbg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#eeebe6"/><stop offset=".65" stop-color="#e2ded7"/><stop offset="1" stop-color="#cfcac2"/></radialGradient>
  <filter id="gb" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650"><feGaussianBlur stdDeviation="22"/></filter>
  <filter id="gs" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650"><feGaussianBlur stdDeviation="5"/></filter>
  <linearGradient id="gfront" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#19191c"/><stop offset=".5" stop-color="#232327"/><stop offset="1" stop-color="#121214"/></linearGradient>
  <linearGradient id="gtop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2c31"/><stop offset="1" stop-color="#3a3a40"/></linearGradient>
  <linearGradient id="rib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d0c15"/><stop offset=".45" stop-color="#c4182a"/><stop offset=".55" stop-color="#d42a3a"/><stop offset="1" stop-color="#7d0c15"/></linearGradient>
  <linearGradient id="ribT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9d1220"/><stop offset="1" stop-color="#d22536"/></linearGradient>
  <filter id="emb" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1400" height="1650"><feGaussianBlur in="SourceAlpha" stdDeviation="2"/><feSpecularLighting surfaceScale="4" specularConstant="1.3" specularExponent="18" lighting-color="#fff"><feDistantLight azimuth="235" elevation="40"/></feSpecularLighting><feComposite in2="SourceAlpha" operator="in"/><feComposite in="SourceGraphic" operator="over"/></filter>
  </defs>
  <rect x="-50" y="-50" width="1100" height="1350" fill="url(#gbg)"/>
  <ellipse cx="500" cy="1040" rx="330" ry="50" fill="#000" opacity=".35" filter="url(#gb)"/>
  <!-- base -->
  <path d="M250 640 L750 640 L750 1030 L250 1030 Z" fill="url(#gfront)"/>
  <rect x="470" y="640" width="60" height="390" fill="url(#rib)"/>
  <rect x="250" y="640" width="500" height="40" fill="#000" opacity=".45" filter="url(#gs)"/>
  <!-- lid -->
  <path d="M236 560 L764 560 L764 652 L236 652 Z" fill="url(#gfront)"/>
  <path d="M236 560 L764 560 L708 430 L292 430 Z" fill="url(#gtop)"/>
  <path d="M292 430 L708 430" stroke="#fff" stroke-opacity=".12" stroke-width="3"/>
  <path d="M236 560 L764 560" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>
  <rect x="470" y="560" width="60" height="92" fill="url(#rib)"/>
  <path d="M470 560 L530 560 L518 430 L482 430 Z" fill="url(#ribT)"/>
  <path d="M236 498 L764 498 L752 470 L248 470 Z" fill="none"/>
  <path d="M265 494 L735 494 L740 506 L260 506 Z" fill="url(#ribT)" opacity="0"/>
  <!-- embossed ghost on front -->
  <g filter="url(#emb)" opacity=".9">${ghost(300, 730, 1.1, '#111113')}</g>
  <text x="640" y="870" font-family="Grenze Gotisch" font-weight="900" font-size="64" fill="#2a2a2e" text-anchor="middle" filter="url(#emb)">Mara</text>
  <text x="640" y="910" font-family="Golos Text" font-weight="600" font-size="15" letter-spacing="5" fill="#55555b" text-anchor="middle">HAUNTED HOLIDAYS</text>
  <!-- bow -->
  <defs><linearGradient id="bowA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0394a"/><stop offset=".55" stop-color="#b8172a"/><stop offset="1" stop-color="#7c0b16"/></linearGradient>
  <linearGradient id="bowB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f0f1c"/><stop offset="1" stop-color="#4d050c"/></linearGradient>
  <linearGradient id="tail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d0e1b"/><stop offset=".5" stop-color="#c81f31"/><stop offset="1" stop-color="#8d0e1b"/></linearGradient></defs>
  <g transform="translate(500 462)">
    <ellipse cx="0" cy="40" rx="170" ry="26" fill="#000" opacity=".35" filter="url(#gs)"/>
    <path d="M-6 8 C-26 60 -62 112 -106 160 L-82 152 L-74 178 C-36 126 -8 72 10 16 Z" fill="url(#tail)"/>
    <path d="M6 8 C30 58 70 104 124 146 L98 148 L96 174 C52 128 20 76 -6 16 Z" fill="url(#tail)"/>
    <path d="M0 0 C-34 -66 -146 -124 -192 -74 C-218 -42 -180 12 -62 14 C-30 14 -10 8 0 0 Z" fill="url(#bowA)"/>
    <path d="M-18 -2 C-54 -48 -134 -86 -166 -62 C-182 -46 -152 -12 -72 -2 Z" fill="url(#bowB)"/>
    <path d="M-8 -6 C-40 -60 -130 -110 -180 -80" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round" filter="url(#gs)"/>
    <path d="M0 0 C34 -66 146 -124 192 -74 C218 -42 180 12 62 14 C30 14 10 8 0 0 Z" fill="url(#bowA)"/>
    <path d="M18 -2 C54 -48 134 -86 166 -62 C182 -46 152 -12 72 -2 Z" fill="url(#bowB)"/>
    <path d="M8 -6 C40 -60 130 -110 180 -80" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="5" stroke-linecap="round" filter="url(#gs)"/>
    <rect x="-30" y="-26" width="60" height="50" rx="16" fill="#b3172a"/>
    <rect x="-30" y="-26" width="60" height="50" rx="16" fill="url(#bowA)"/>
    <path d="M-14 -20 C-10 -6 -10 8 -14 20 M12 -20 C8 -6 8 8 12 20" stroke="#5c0710" stroke-opacity=".5" stroke-width="3" fill="none"/>
    <ellipse cx="-6" cy="-12" rx="12" ry="6" fill="#fff" opacity=".22"/>
  </g>
  <!-- tag -->
  <g transform="translate(640 620) rotate(-8)"><path d="M-140 -40 L-140 -20" stroke="#cfc6b5" stroke-width="2"/><rect x="-60" y="10" width="120" height="70" rx="6" fill="#e8e1d3"/><circle cx="-46" cy="24" r="5" fill="#9a9aa0"/>${bl(6, 60, 36, 'Mara', '#141416')}</g>
  </svg>`;
}

/* ---------- LOOK (composite of renders) ---------- */
function look(parts) {
  // parts: [svgString, x, y, w]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1250" width="1000" height="1250">
  <defs><radialGradient id="lbg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#eeebe6"/><stop offset=".65" stop-color="#e2ded7"/><stop offset="1" stop-color="#cfcac2"/></radialGradient></defs>
  <rect width="1000" height="1250" fill="url(#lbg)"/>
  ${parts.map(([svg, x, y, w]) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.25}" `).replace(/ width="1000" height="1250"/, '')).join('')}
  </svg>`;
}


/* ---------- SHORTS ---------- */
const SHORTS = 'M306 118 Q500 106 694 118 L692 192 C708 236 722 290 730 350 C738 450 744 560 750 662 Q640 684 526 668 C520 600 512 530 506 470 Q500 458 494 470 C488 530 480 600 474 668 Q360 684 250 662 C256 560 262 450 270 350 C278 290 292 236 308 192 Z';
const SHORTS_FOLDS = [
  ...both([
    ['M372 300 C362 420 358 520 364 620', 70, 0.7, 32],
    ['M492 490 C470 530 446 570 420 610', 12, 0.8, 9],
    ['M486 500 C468 546 450 590 436 630', 6, -0.6, 4],
    ['M326 200 C322 260 312 304 292 352', 16, -0.35, 9],
    ['M262 600 C320 610 400 620 470 628', 18, 0.5, 14],
  ]),
  ...gathers(326, 668, 194, 232, 26, 0.45),
  ['M310 198 Q500 188 690 198', 10, -0.7, 4],
];
function shorts(fab, print, view, back = false) {
  const hem = 'M254 640 Q360 660 476 646 M524 646 Q640 660 746 640';
  return frame({ shape: SHORTS, ribs: [PANTS_RIBS[0]], folds: SHORTS_FOLDS, seams: (back ? [PANTS_BACK_SEAMS[0]] : PANTS_FRONT_SEAMS).concat([hem]), fab, print, view: view || [0, -300, 1000, 1250], extras: back ? '' : cords(fab), knit: !!view });
}

/* ---------- products ---------- */
const P = {};
const B = INK.bone, R = INK.red, K = INK.black;
const tiny = (x, y, txt, fill, size = 15, ls = 6) => `<text x="${x}" y="${y}" font-family="Golos Text" font-weight="600" font-size="${size}" letter-spacing="${ls}" fill="${fill}" text-anchor="middle">${txt}</text>`;
const cross = (x, y, s, fill) => `<path d="M${x - s * 0.12} ${y - s} h${s * 0.24} v${s * 0.62} h${s * 0.42} v${s * 0.24} h-${s * 0.42} v${s * 1.14} h-${s * 0.24} v-${s * 1.14} h-${s * 0.42} v-${s * 0.24} h${s * 0.42} Z" fill="${fill}"/>`;

P['requiem-pants'] = {
  front: (v) => pants(FAB.black, `<g transform="translate(336 440) rotate(90)">${bl(270, 0, 122, 'Requiem', B, 'letter-spacing="2"')}</g>` + ghost(590, 360, 0.6, B), v),
  back: (v) => pants(FAB.black, arcText(500, 640, 210, 'Mara', 92, B, 215, 325) + tiny(500, 560, "GHOSTS DON'T SKIP LEG DAY", B), v, true),
  detail: [280, 380, 300], look: () => look([[P['requiem-pants'].front(), 190, 520, 620], [P['nocturne-hoodie'].front(), 140, 0, 720]]),
};
P['cathedral-pants'] = {
  front: (v) => pants(FAB.graphite, roseWindow(626, 440, 96, R) + thornVine([[350, 270], [400, 400], [326, 540], [410, 690], [326, 840], [400, 990]], R, 7, 3), v),
  back: (v) => pants(FAB.graphite, ghost(586, 286, 0.66, R), v, true),
  detail: [500, 320, 260],
};
P['vigil-pants'] = {
  front: (v) => pants(FAB.bone, `<g transform="translate(384 330)">${bl(0, 0, 68, 'Mara', K)}</g>` + `<g>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => cross(714 - i * 0.8, 380 + i * 82, 22, K)).join('')}</g>`, v),
  back: (v) => pants(FAB.bone, tiny(500, 300, 'NIGHT SHIFT · MMXXVI', K, 16, 5), v, true),
  detail: [230, 230, 260],
};
P['spine-rash'] = {
  front: (v) => rash(FAB.black, bl(400, 300, 58, 'Mara', B) + ghost(812, 560, 0.42, B, 'transform-origin="0 0"'), v, {}),
  back: (v) => rash(FAB.black, spine(500, 210, 900, 70, B), v, { back: true }),
  detail: [380, 250, 240], detailOf: 'back',
};
P['thorn-rash'] = {
  front: (v) => rash(FAB.red, bl(500, 330, 64, 'Mara', K) + thornVine([[190, 380], [250, 400], [320, 380]], K, 6, 5) + thornVine([[680, 380], [750, 400], [810, 380]], K, 6, 9), v, { short: true }),
  back: (v) => rash(FAB.red, ghost(410, 330, 1.8, K) + tiny(500, 610, 'FROSTBITE CLUB', K, 18, 8), v, { back: true, short: true }),
  detail: [380, 250, 240],
};
P['haunted-tee'] = {
  front: (v) => tee(FAB.black, ghost(600, 290, 0.48, B), v),
  back: (v) => tee(FAB.black, arcText(500, 560, 230, 'Haunted Iron', 76, B, 205, 335) + ghost(390, 380, 2.2, B) + tiny(500, 700, 'EST. MMXXVI · KYIV', B, 18, 7), v, true),
  detail: [330, 260, 340], detailOf: 'back',
};
P['bone-tee'] = {
  front: (v) => tee(FAB.bone, bl(500, 360, 120, 'Mara', K) + tiny(500, 400, 'GYM CULT · NIGHT SHIFT', K, 15, 6), v),
  back: (v) => tee(FAB.bone, roseWindow(500, 480, 170, K) + tiny(500, 700, 'CATHEDRAL OF IRON', K, 18, 7), v, true),
  detail: [330, 240, 340],
};
P['grave-tank'] = {
  front: (v) => tank(FAB.graphite, bl(500, 480, 76, 'Grave Shift', B) + ghost(477, 520, 0.46, B), v),
  back: (v) => tank(FAB.graphite, cross(500, 420, 80, B) + tiny(500, 560, 'NO DAYS OFF FOR THE DEAD', B, 15, 5), v, true),
  detail: [300, 340, 400],
};
P['nocturne-hoodie'] = {
  front: (v) => hoodie(FAB.black, bl(500, 620, 74, 'Mara', B), v),
  back: (v) => hoodie(FAB.black, ghost(380, 452, 2.4, B) + bl(500, 830, 84, 'Nocturne', B) + tiny(500, 876, 'NIGHT LIFTERS SOCIETY', B, 16, 7), v, { back: true }),
  detail: [400, 540, 200],
  look: () => look([[P['requiem-pants'].front(), 190, 520, 620], [P['nocturne-hoodie'].front(), 140, 0, 720]]),
};
P['frostbite-hoodie'] = {
  front: (v) => hoodie(FAB.red, bl(500, 640, 78, 'Frostbite', K) + snowCross(392, 440, 36, K, 6), v),
  back: (v) => hoodie(FAB.red, snowCross(500, 640, 215, K, 15) + `<circle cx="500" cy="640" r="86" fill="${FAB.red.base}"/><circle cx="500" cy="640" r="86" fill="none" stroke="${K}" stroke-width="8"/>` + ghost(458, 590, 0.84, K) + tiny(500, 920, 'HAUNTED HOLIDAYS · 2027', K, 18, 7), v, { back: true }),
  detail: [330, 470, 340],
};
P['crypt-zip'] = {
  front: (v) => hoodie(FAB.black, ghost(570, 460, 0.55, B) + thornVine([[200, 300], [178, 520], [200, 700], [180, 930]], B, 6, 2) + thornVine([[800, 300], [822, 520], [800, 700], [820, 930]], B, 6, 8), v, { zip: true }),
  back: (v) => hoodie(FAB.black, bl(500, 560, 130, 'Crypt', B) + [0, 1, 2].map(i => cross(420 + i * 80, 680, 26, B)).join(''), v, { back: true }),
  detail: [100, 300, 240],
};
P['vespers-zip'] = {
  front: (v) => hoodie(FAB.graphite, bl(476, 580, 104, 'Ma', B, 'text-anchor="end"').replace('text-anchor="middle" text-anchor','text-anchor') + bl(526, 580, 104, 'ra', B, 'text-anchor="start"').replace('text-anchor="middle" text-anchor','text-anchor'), v, { zip: true }),
  back: (v) => hoodie(FAB.graphite, roseWindow(500, 640, 200, B) + tiny(500, 900, 'VESPERS · EVENING PRAYER', B, 17, 6), v, { back: true }),
  detail: [330, 430, 340],
};
P['graveyard-shorts'] = {
  front: (v) => shorts(FAB.black, `<g transform="translate(300 330) rotate(90)">${bl(150, 0, 64, 'Graveyard', B)}</g>` + ghost(600, 300, 0.5, B), v),
  back: (v) => shorts(FAB.black, tiny(500, 300, 'REST IN REPS', B, 18, 8), v, true),
  detail: [250, 250, 300],
};
P['mara-beanie'] = { front: (v) => beanie(FAB.black, v), detail: [380, 650, 240] };
P['grip-straps'] = { front: (v) => straps(v), detail: [380, 480, 300] };
P['gift-box'] = {
  front: (v) => giftBox(v), detail: [300, 330, 400],
  look: () => { NOBG = true; const r = look([[P['nocturne-hoodie'].front(), 30, 60, 560], [P['requiem-pants'].front(), 470, 300, 520], [beanie(FAB.black), 60, 640, 420]]); NOBG = false; return r; },
};

/* ---------- API ---------- */
window.PRODUCTS_ART = P;
window.renderProduct = (id, view) => {
  const p = P[id];
  if (view === 'detail') {
    const [x, y, w, h] = p.detail;
    return p[p.detailOf || 'front']([x, y, w, w * 1.25]);
  }
  if (view === 'look') { NOBG = true; const r = p.look(); NOBG = false; return r; }
  return p[view]();
};
const q = new URLSearchParams(location.search);
if (q.get('preview')) {
  const ids = q.get('preview').split(',');
  document.getElementById('stage').innerHTML = ids.flatMap(id => ['front', 'back', 'detail', 'look'].filter(v => P[id][v]).map(v => `<div style="width:${q.get('w') || 400}px">${window.renderProduct(id, v).replace(/width="1000" height="1250"/, 'width="100%" height="auto" style="display:block"')}</div>`)).join('');
}
