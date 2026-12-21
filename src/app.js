import Lenis from 'lenis';
import { CATS, PRODUCTS, BRANDS, byId } from './data.js';
import { Garland } from './garland.js';
import { Snow, FitWeather } from './snow.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const money = (n) => n.toLocaleString('uk-UA').replace(/\s/g, '\u202f') + '\u00a0₴';
const img = (id, v, small) => `img/p/${id}-${v}${small ? '-s' : ''}.webp`;
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };
const BADGE = { 'Хіт': 'hot', 'Новинка': 'new', 'Лімітка': 'lim', 'Подарунок': 'gift' };

/* ---------- markup from data ---------- */
function cardHTML(p, { tag = 'a', tilt = true, small = true } = {}) {
  const [main, alt] = p.views;
  return `<a class="card" href="#p/${p.id}" data-open="${p.id}" ${tilt ? 'data-tilt' : ''}>
    <div class="card__in">
      <div class="card__img">
        ${p.badge ? `<span class="badge badge--${BADGE[p.badge]}"><b>${p.badge}</b></span>` : ''}
        <img src="${img(p.id, main, small)}" width="480" height="600" alt="${BRANDS[p.brand]} ${p.model}, ${p.name.toLowerCase()}, ${p.color.toLowerCase()}" loading="lazy" decoding="async">
        ${alt ? `<img class="alt" src="${img(p.id, alt, small)}" width="480" height="600" alt="" loading="lazy" decoding="async">` : ''}
        <span class="glare"></span>
      </div>
      <div class="card__meta">
        <span class="card__model">${p.model}</span>
        <span class="card__price">${money(p.price)}</span>
        <span class="card__name"><b>${BRANDS[p.brand]}</b> · ${p.name}${p.old ? ` · <s>${money(p.old)}</s>` : ''}</span>
      </div>
    </div>
  </a>`;
}

function build() {
  const count = (c) => PRODUCTS.filter(p => p.cat === c).length;
  $('#tiles').innerHTML = CATS.map(c => `<li class="tile"><a href="#cat-${c.id}" data-cat="${c.id}" data-tilt>
      <div class="tile__card">
        <div class="tile__img"><img src="${img(c.cover, byId[c.cover].views[0], true)}" width="480" height="600" alt="" decoding="async"><span class="glare"></span><span class="tile__latin">${c.latin}</span></div>
        <div class="tile__lab"><span class="tile__name">${c.short}</span><span class="tile__n">${count(c.id)} ${plural(count(c.id), 'модель', 'моделі', 'моделей')}</span></div>
      </div></a></li>`).join('');

  $('#track').innerHTML = CATS.map((c, i) => `<div class="sec" id="cat-${c.id}" data-chap="${c.id}">
    <div class="chap">
      <span class="chap__latin">${c.latin}</span>
      <h3 class="chap__name">${c.name}</h3>
      <span class="chap__n">${String(i + 1).padStart(2, "0")} / ${String(CATS.length).padStart(2, "0")} · <span class="chap__c">${count(c.id)} ${plural(count(c.id), "модель", "моделі", "моделей")}</span></span>
      <p class="chap__note">${c.note}</p>
    </div>
    <div class="sec__grid">${PRODUCTS.filter(p => p.cat === c.id).map(p => cardHTML(p)).join('')}</div>
  </div>`).join('') +
    `<div class="cat__end" id="catEnd"><h3>Не знаєш, що взяти?</h3><p>Посунь температуру, і ми зберемо образ під погоду за вікном.</p><a class="btn" href="#fit"><span>Підібрати образ</span><svg aria-hidden="true"><use href="#i-arrow"/></svg></a></div>`;
  $('#catCount').textContent = PRODUCTS.length;

  $('#cbarCats').innerHTML = CATS.map(c => `<button type="button" data-rail="${c.id}">${c.short}<sup>${count(c.id)}</sup></button>`).join('');

  $('#giftList').innerHTML = ['wolf-cross-beanie', 'olympia-straps', 'mantra-bag'].map(id => {
    const p = byId[id];
    return `<li><a href="#p/${id}" data-open="${id}"><img src="${img(id, p.views[0], true)}" alt="" loading="lazy"><span><b>${p.model}</b><span>${BRANDS[p.brand]} · ${p.name}</span></span><em>${money(p.price)}</em></a></li>`;
  }).join('');

  const ticks = [];
  for (let t = -25; t <= 35; t++) {
    const l = t % 10 === 0, m = t % 5 === 0;
    ticks.push(`<i class="${l ? 'l' : m ? 'm' : ''}">${l ? `<b>${t > 0 ? '+' : t < 0 ? '−' : ''}${Math.abs(t)}°</b>` : ''}</i>`);
  }
  $('#ticks').innerHTML = ticks.join('');
}
build();

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ lerp: reduce ? 1 : 0.1, smoothWheel: !reduce, wheelMultiplier: 0.9 });
window.MARA_LENIS = lenis;
let scrollY = window.scrollY, velocity = 0;
lenis.on('scroll', (e) => { scrollY = e.scroll; velocity = e.velocity; });
function raf(t) { lenis.raf(t); frame(t); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

/* ---------- intro: spin, then the sheet lifts ---------- */
const intro = $('#top'), stage = $('.intro__stage'), curtain = $('#curtain'), fb = $('#curtainFb'), hdr = $('#hdr');
const INTRO = window.MARA_INTRO = { spin: 0, lift: 0, p: 0, active: true };
let introEnd = 1;
function measureIntro() { introEnd = intro.offsetHeight - stage.offsetHeight; }
function updateIntro() {
  const p = clamp(scrollY / introEnd);
  INTRO.p = p;
  INTRO.spin = clamp(p / 0.47);
  INTRO.lift = clamp((p - 0.47) / 0.53);
  INTRO.active = p < 1;
  root.classList.toggle('is-intro', INTRO.lift < 0.82);
  curtain.classList.toggle('is-pass', INTRO.lift > 0.35);
  curtain.classList.toggle('is-off', p >= 1);
  fb.style.transform = `translate3d(0, ${-INTRO.lift * 104}%, 0)`;
  fb.firstElementChild.style.transform = `rotateY(${INTRO.spin * 360}deg)`;
  hdr.classList.toggle('is-solid', scrollY > introEnd + 40);
}

/* ---------- catalog: a vertical grid; on desktop a sticky bar with the categories ---------- */
const cat = $('#catalog'), track = $('#track'), cbar = $('#cbar'), cbarFill = $('#cbarFill');
const wide = matchMedia('(min-width: 1100px)');
let C = { top: 0, h: 1, secs: [] };
function measureCat() {
  C.top = cat.getBoundingClientRect().top + window.scrollY;
  C.h = cat.offsetHeight;
  C.secs = $$('.sec', track).map(s => ({ s, ch: $('.chap', s) }));
  fillGaps();
  updateCat();
}
const hdrH = () => parseFloat(getComputedStyle(root).getPropertyValue('--hdr')) || 64;
const catOffset = () => hdrH() + (wide.matches ? cbar.offsetHeight : 0) + 14;
let lastRail = '';
function updateCat() {
  if (!wide.matches) return;
  cbarFill.style.transform = `scaleX(${clamp((scrollY - C.top) / Math.max(1, C.h - innerHeight))})`;
  const line = catOffset() + innerHeight * 0.22;
  let cur = '';
  for (const { s, ch } of C.secs) { if (s.hidden) continue; if (!cur || ch.getBoundingClientRect().top <= line) cur = s.dataset.chap; }
  const stuck = cbar.getBoundingClientRect().top <= hdrH() + 0.5;
  if (stuck !== cbar._stuck) { cbar._stuck = stuck; cbar.classList.toggle('is-stuck', stuck); }
  if (cur !== lastRail) { lastRail = cur; $$('#cbarCats button').forEach(b => b.classList.toggle('on', b.dataset.rail === cur)); }
}
function goCat(id) {
  if ((F.cat || F.brands.size) && (F.cat !== id || !PRODUCTS.some(p => p.cat === id && match(p, F)))) { F.cat = ''; F.brands.clear(); applyFilter(); }
  const el = $(`#cat-${id} .chap`);
  if (el) lenis.scrollTo(el, { offset: -catOffset(), duration: 1.4 });
}
// no half-empty rows: on the phone an odd section opens with a wide card; on wider screens the closing cell takes what is left of the last row
function fillGaps() {
  $$('.sec', track).forEach(sec => {
    const vis = $$('.card', sec).filter(c => !c.hidden);
    vis.forEach((c, i) => c.classList.toggle('is-wide', i === 0 && vis.length % 2 === 1));
  });
  const end = $('#catEnd');
  end.style.gridColumn = '';
  const cols = getComputedStyle(track).gridTemplateColumns.split(' ').filter(v => v && v !== 'none').length;
  if (cols > 1) {
    const n = $$('.chap, .card', track).filter(el => el.offsetParent !== null).length;
    const rest = (cols - n % cols) % cols;
    end.style.gridColumn = `span ${rest || cols}`;
  }
}
$('#cbarCats').addEventListener('click', (e) => { const b = e.target.closest('[data-rail]'); if (b) goCat(b.dataset.rail); });

/* ---------- anchors ---------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.dataset.open) { e.preventDefault(); openProduct(a.dataset.open); return; }
  if (a.dataset.cat) { e.preventDefault(); goCat(a.dataset.cat); return; }
  if (a.hasAttribute('data-demo')) return;
  const href = a.getAttribute('href');
  e.preventDefault();
  if (href === '#top') { lenis.scrollTo(0, { duration: 1.8 }); return; }
  const el = document.querySelector(href);
  if (!el) return;
  lenis.scrollTo(el, { duration: 1.5 });
});
document.addEventListener('click', (e) => { if (e.target.closest('[data-demo]')) { e.preventDefault(); toast('Це демо для портфоліо: замовлення й оплати тут немає'); } });
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- filters: bottom sheet on phone and tablet (the desktop catalog scrolls sideways instead) ---------- */
const flt = $('#flt'), fltCats = $('#fltCats'), fltBrands = $('#fltBrands'), fltGo = $('#fltGo'), fltReset = $('#fltReset'), pill = $('#fltPill');
const F = { cat: '', brands: new Set() }; // applied to the catalog
let D = { cat: '', brands: new Set() }; // draft while the sheet is open
let fltOpen = false, fltFocus = null;
function match(p, s) { return (!s.cat || p.cat === s.cat) && (!s.brands.size || s.brands.has(p.brand)); }
const things = (n) => `${n} ${plural(n, 'річ', 'речі', 'речей')}`;
function renderFlt(keep) {
  const nCat = (c) => PRODUCTS.filter(p => match(p, { cat: c, brands: D.brands })).length;
  const nBrand = (b) => PRODUCTS.filter(p => (!D.cat || p.cat === D.cat) && p.brand === b).length;
  fltCats.innerHTML = [{ id: '', short: 'Усе', latin: 'All' }, ...CATS].map(c => {
    const n = nCat(c.id), on = D.cat === c.id;
    const pic = c.id ? `<span class="frow__img"><img src="${img(c.cover, byId[c.cover].views[0], true)}" alt="" loading="lazy"></span>` : '<span class="frow__img frow__img--all"><svg aria-hidden="true"><use href="#i-ghost"/></svg></span>';
    return `<button type="button" class="frow" role="radio" data-fc="${c.id}" aria-checked="${on}" ${n || on ? '' : 'disabled'}>${pic}<span class="frow__t"><b>${c.short}</b><i>${c.latin}</i></span><span class="frow__n">${n}</span></button>`;
  }).join('');
  fltBrands.innerHTML = Object.entries(BRANDS).map(([k, v]) => {
    const n = nBrand(k), on = D.brands.has(k);
    return `<button type="button" class="fchip" data-fb="${k}" aria-pressed="${on}" ${n || on ? '' : 'disabled'}>${v}<span>${n}</span></button>`;
  }).join('');
  const n = PRODUCTS.filter(p => match(p, D)).length;
  fltGo.disabled = !n;
  fltGo.firstElementChild.textContent = n ? `Показати ${things(n)}` : 'Нічого не знайшлось';
  fltReset.disabled = !D.cat && !D.brands.size;
  if (keep) $(keep, flt)?.focus({ preventScroll: true });
}
function applyFilter() {
  let n = 0, first = true;
  $$('.card', track).forEach(el => { const ok = match(byId[el.dataset.open], F); el.hidden = !ok; if (ok) n++; });
  $$('.sec', track).forEach(sec => {
    const m = PRODUCTS.filter(p => p.cat === sec.dataset.chap && match(p, F)).length;
    sec.hidden = !m; sec.classList.toggle('is-first', !!m && first); if (m) first = false;
    $('.chap__c', sec).textContent = `${m} ${plural(m, 'модель', 'моделі', 'моделей')}`;
  });
  $$("#cbarCats button").forEach(b => { const m = PRODUCTS.filter(p => p.cat === b.dataset.rail && match(p, F)).length; b.hidden = !m; b.lastElementChild.textContent = m; });
  const k = (F.cat ? 1 : 0) + F.brands.size;
  $('#catCount').textContent = n;
  $$('.fbadge').forEach(b => { b.textContent = k; b.hidden = !k; });
  $('#catReset').hidden = !k;
  $$('[data-filters]').forEach(b => b.setAttribute('aria-label', k ? `Фільтри: вибрано ${k}` : 'Фільтри'));
  lastRail = '';
  measureCat();
}
function openFlt() {
  if (fltOpen) return;
  fltOpen = true; fltFocus = document.activeElement;
  D = { cat: F.cat, brands: new Set(F.brands) };
  renderFlt();
  flt.hidden = false;
  lenis.stop(); root.style.overflow = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => flt.classList.add('is-open')));
  setTimeout(() => $('.flt__sheet', flt).focus({ preventScroll: true }), 80);
}
function closeFlt() {
  if (!fltOpen) return;
  fltOpen = false;
  flt.classList.remove('is-open');
  setTimeout(() => { if (!fltOpen) flt.hidden = true; }, 500);
  root.style.overflow = ''; lenis.start();
  fltFocus?.focus?.({ preventScroll: true });
}
const toCatalog = () => lenis.scrollTo(cat, { duration: 1.2, force: true });
fltCats.addEventListener('click', (e) => { const b = e.target.closest('[data-fc]'); if (!b || b.disabled) return; D.cat = b.dataset.fc; renderFlt(`[data-fc="${D.cat}"]`); });
fltBrands.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fb]'); if (!b || b.disabled) return;
  const k = b.dataset.fb; if (D.brands.has(k)) D.brands.delete(k); else D.brands.add(k);
  renderFlt(`[data-fb="${k}"]`);
});
fltReset.addEventListener('click', () => { D = { cat: '', brands: new Set() }; renderFlt('[data-fc=""]'); });
fltGo.addEventListener('click', () => { F.cat = D.cat; F.brands = new Set(D.brands); applyFilter(); closeFlt(); requestAnimationFrame(toCatalog); });
$('#catReset').addEventListener('click', () => { F.cat = ''; F.brands.clear(); applyFilter(); toCatalog(); });
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-filters]')) { e.preventDefault(); openFlt(); return; }
  if (e.target.closest('[data-flt-close]')) closeFlt();
});
document.addEventListener('keydown', (e) => {
  if (!fltOpen) return;
  if (e.key === 'Escape') closeFlt();
  if (e.key === 'Tab') {
    const f = $$('button:not(:disabled)', flt).filter(x => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});
// the floating button shows only while the catalog grid is on screen
let pillOn = false;
function updatePill() {
  let on = false;
  if (!wide.matches && !ppOpen && !fltOpen) { const r = cat.getBoundingClientRect(); on = r.top < innerHeight * 0.45 && r.bottom > innerHeight * 0.8; }
  if (on !== pillOn) { pillOn = on; pill.classList.toggle('is-on', on); }
}

/* ---------- 3D tilt on hover (desktop only) ---------- */
const tilts = new Map();
function tiltTarget(el) { return el.querySelector('.card__in, .tile__card'); }
document.addEventListener('pointermove', (e) => {
  if (!fine.matches || reduce || e.pointerType !== 'mouse') return;
  const el = e.target.closest('[data-tilt]');
  for (const [k, s] of tilts) if (k !== el) s.on = false;
  if (!el) return;
  let s = tilts.get(el);
  if (!s) { s = { rx: 0, ry: 0, tx: 0, ty: 0, z: 0, tz: 0, on: true, inner: tiltTarget(el), glare: el.querySelector('.glare') }; tilts.set(el, s); }
  const r = s.inner.getBoundingClientRect();
  const px = clamp((e.clientX - r.left) / r.width), py = clamp((e.clientY - r.top) / r.height);
  s.on = true; s.tx = (0.5 - py) * 16; s.ty = (px - 0.5) * 20; s.tz = 1;
  if (s.glare) { s.glare.style.setProperty('--gx', `${px * 100}%`); s.glare.style.setProperty('--gy', `${py * 100}%`); }
  el.classList.add('is-tilt');
});
document.addEventListener('pointerleave', () => { for (const s of tilts.values()) s.on = false; });
function updateTilts(t) {
  for (const [el, s] of tilts) {
    if (!s.on) { s.tx = 0; s.ty = 0; s.tz = 0; el.classList.remove('is-tilt'); }
    // a little wobble so the card feels alive, not mechanical
    const wob = s.on ? Math.sin(t * 0.0021 + s.ry) * 0.6 : 0;
    s.rx += (s.tx + wob - s.rx) * 0.11;
    s.ry += (s.ty - s.ry) * 0.11;
    s.z += (s.tz - s.z) * 0.1;
    s.inner.style.transform = `rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) translateZ(${(s.z * 26).toFixed(1)}px)`;
    const alt = el.querySelector('.alt');
    if (alt) alt.style.opacity = s.on ? 1 : 0;
    if (!s.on && Math.abs(s.rx) < 0.02 && Math.abs(s.ry) < 0.02 && s.z < 0.01) { s.inner.style.transform = ''; tilts.delete(el); }
  }
}

/* ---------- product page ---------- */
const pp = $('#pp'), slides = $('#ppSlides'), thumbs = $('#ppThumbs');
let ppOpen = null, ppIdx = 0, ppPushed = false, lastFocus = null;
const VIEW_NAME = { front: 'спереду', back: 'ззаду', on: 'на моделі', onb: 'на моделі ззаду', detail: 'зблизька', look: 'в образі', flat: 'розкладені', side: 'збоку', set: 'комплект', box: 'коробка', closed: 'закрита коробка' };
function related(p) {
  const pairs = { pants: ['hoodies', 'tees', 'zips'], rash: ['pants', 'zips', 'hoodies'], tees: ['pants', 'zips', 'acc'], hoodies: ['pants', 'rash', 'acc'], zips: ['pants', 'tees', 'rash'], acc: ['hoodies', 'pants', 'tees'] };
  return pairs[p.cat].map(c => PRODUCTS.find(x => x.cat === c && x.id !== p.id)).filter(Boolean);
}
// Desktop gallery: the photo is letterboxed, so continue its outermost pixels into the empty bands
// (grey flat-lays get grey bands, dark studio shots get their own dark backdrop).
function edgeFill(im) {
  const fig = im.parentElement;
  if (innerWidth < 1024 || !im.naturalWidth) { fig.style.background = ''; return; }
  const c = document.createElement('canvas'), S = 48; c.width = S; c.height = S;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, S, S);
  const sides = fig.clientWidth / fig.clientHeight > im.naturalWidth / im.naturalHeight;
  const line = (at) => {
    const d = sides ? x.getImageData(at, 0, 1, S).data : x.getImageData(0, at, S, 1).data, stops = [];
    for (let i = 0; i < 12; i++) {
      let r = 0, g = 0, b = 0;
      for (let j = 0; j < 4; j++) { const k = (i * 4 + j) * 4; r += d[k]; g += d[k + 1]; b += d[k + 2]; }
      stops.push(`rgb(${r >> 2},${g >> 2},${b >> 2}) ${((i + 0.5) / 12 * 100).toFixed(1)}%`);
    }
    return `linear-gradient(${sides ? 180 : 90}deg, ${stops.join(',')})`;
  };
  fig.style.background = sides
    ? `${line(0)} left / 50.5% 100% no-repeat, ${line(S - 1)} right / 50.5% 100% no-repeat`
    : `${line(0)} top / 100% 50.5% no-repeat, ${line(S - 1)} bottom / 100% 50.5% no-repeat`;
}
addEventListener('resize', () => $$('.pp__slide img', slides).forEach(edgeFill));

function openProduct(id, push = true) {
  const p = byId[id];
  if (!p) return;
  lastFocus = document.activeElement;
  ppOpen = id; ppIdx = 0;
  const catName = CATS.find(c => c.id === p.cat).name;
  slides.innerHTML = p.views.map((v, i) => `<figure class="pp__slide" style="margin:0"><img src="${img(id, v)}" width="1000" height="1250" alt="${BRANDS[p.brand]} ${p.model}, ${p.name.toLowerCase()}: ${VIEW_NAME[v]}" ${i ? 'loading="lazy"' : ''} decoding="async"></figure>`).join('');
  thumbs.innerHTML = p.views.map((v, i) => `<button type="button" aria-label="Фото ${i + 1}: ${VIEW_NAME[v]}"${i === 0 ? ' class="on"' : ''}><img src="${img(id, v, true)}" alt=""></button>`).join('');
  $$('.pp__slide img', slides).forEach(im => { if (im.complete) edgeFill(im); else im.addEventListener('load', () => edgeFill(im), { once: true }); });
  $('#ppCat').textContent = `${BRANDS[p.brand]} · ${catName}`;
  $('#ppModel').textContent = p.model;
  $('#ppTitle').textContent = `${p.name} · ${p.color}`;
  $('#ppPrice').innerHTML = money(p.price) + (p.old ? `<s>${money(p.old)}</s>` : '');
  $('#ppDesc').textContent = p.desc;
  $('#ppSizes').innerHTML = p.sizes.map((s, i) => `<button type="button" role="radio" aria-checked="${p.sizes.length === 1 || s === 'M' ? 'true' : 'false'}">${s}</button>`).join('');
  $('#ppFacts').innerHTML = p.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  $('#ppRel').innerHTML = related(p).map(r => cardHTML(r, { tilt: false })).join('');
  slides.scrollLeft = 0;
  $('.pp__info').scrollTop = 0; $('.pp__sheet').scrollTop = 0;
  updateGal();
  if (pp.hidden) {
    pp.hidden = false;
    lenis.stop();
    root.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => pp.classList.add('is-open')));
  }
  if (push) { history.pushState({ pp: id }, '', `#p/${id}`); ppPushed = true; }
  setTimeout(() => $('.pp__close').focus({ preventScroll: true }), 60);
}
function closeProduct(fromPop = false) {
  if (!ppOpen) return;
  ppOpen = null;
  pp.classList.remove('is-open');
  setTimeout(() => { if (!ppOpen) { pp.hidden = true; slides.innerHTML = ''; } }, 650);
  root.style.overflow = '';
  lenis.start();
  if (!fromPop) { if (ppPushed) history.back(); else history.replaceState(null, '', location.pathname + location.search); }
  ppPushed = false;
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
pp.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) { closeProduct(); return; }
  const a = e.target.closest('a[data-open]');
  if (a) { e.preventDefault(); e.stopPropagation(); openProduct(a.dataset.open, false); history.replaceState({ pp: a.dataset.open }, '', `#p/${a.dataset.open}`); return; }
  const s = e.target.closest('.pp__sizes button');
  if (s) $$('.pp__sizes button').forEach(b => b.setAttribute('aria-checked', b === s ? 'true' : 'false'));
  const th = e.target.closest('.pp__thumbs button');
  if (th) goSlide($$('.pp__thumbs button').indexOf(th));
}, true);
function goSlide(i) {
  const n = slides.children.length;
  ppIdx = clamp(i, 0, n - 1);
  slides.scrollTo({ left: ppIdx * slides.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  updateGal();
}
function updateGal() {
  const n = slides.children.length;
  $('#ppCount').textContent = `${ppIdx + 1} / ${n}`;
  $('#ppPrev').disabled = ppIdx === 0;
  $('#ppNext').disabled = ppIdx === n - 1;
  $$('.pp__thumbs button').forEach((b, i) => b.classList.toggle('on', i === ppIdx));
}
$('#ppPrev').addEventListener('click', () => goSlide(ppIdx - 1));
$('#ppNext').addEventListener('click', () => goSlide(ppIdx + 1));
let galT;
slides.addEventListener('scroll', () => {
  clearTimeout(galT);
  galT = setTimeout(() => { const i = Math.round(slides.scrollLeft / slides.clientWidth); if (i !== ppIdx) { ppIdx = i; updateGal(); } }, 60);
}, { passive: true });
// zoom into the photo under the cursor (desktop)
slides.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || innerWidth < 1024) return;
  const fig = e.target.closest('.pp__slide'); if (!fig) return;
  const r = fig.getBoundingClientRect(), im = fig.firstElementChild;
  im.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  im.style.transform = 'scale(1.9)'; im.style.cursor = 'zoom-out';
});
slides.addEventListener('pointerout', (e) => { const fig = e.target.closest('.pp__slide'); if (fig && !fig.contains(e.relatedTarget)) fig.firstElementChild.style.transform = ''; });
document.addEventListener('keydown', (e) => {
  if (!ppOpen) return;
  if (e.key === 'Escape') closeProduct();
  if (e.key === 'ArrowRight') goSlide(ppIdx + 1);
  if (e.key === 'ArrowLeft') goSlide(ppIdx - 1);
  if (e.key === 'Tab') { // keep focus inside the dialog
    const f = $$('button, a[href], [tabindex="0"]', pp).filter(x => x.offsetParent !== null && !x.disabled);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});
window.addEventListener('popstate', () => {
  const m = location.hash.match(/^#p\/(.+)$/);
  if (m && byId[m[1]]) openProduct(m[1], false); else closeProduct(true);
});

/* ---------- weather fit ---------- */
const tempIn = $('#tempIn');
let place = 'gym';
const WORDS = [[-15, 'Frostbite'], [-5, 'Frost'], [3, 'Cold'], [12, 'Chill'], [19, 'Mild'], [26, 'Warm'], [99, 'Inferno']];
function outfit(t, where) {
  const L = (role, id) => ({ role, id });
  const gym = where === 'gym';
  if (t <= -10) return { tip: gym ? 'Лютий мороз. До залу йди в зіпці поверх худі, під низом компресійний лонгслів. У залі знімаєш два верхні шари й одразу працюєш у теплому.' : 'На вулиці в такий мороз база вирішує все: компресійний лонгслів тримає тепло, худі й зіпка поверх, шапка обов\'язково.',
    set: [L('Верхній шар', 'nfgu-zip'), L('Утеплення', 'for-our-sins-hoodie'), L('База', 'wlvs-compression'), L('Низ', 'stone-code-pants'), L('Голова', 'wolf-cross-beanie')] };
  if (t <= 0) return { tip: gym ? 'Морозно, але без фанатизму. Худі в дорогу, під ним компресійний лонгслів, шапку не забудь.' : 'Біля нуля на вулиці працюй у компресійному лонгсліві, худі поверх на розминку.',
    set: [L('Верхній шар', 'reapers-ascension-hoodie'), L('База', 'wlvs-compression-cream'), L('Низ', 'revenge-joggers'), L('Голова', 'barbed-beanie')] };
  if (t <= 8) return { tip: gym ? 'Холодно й сиро. Худі в дорогу, у залі лишаєшся у футболці. Широкі штани не продуває.' : 'Прохолодно: на вулиці тренуйся в лонгсліві, худі накинь між підходами.',
    set: gym ? [L('Верхній шар', 'divine-touch-hoodie'), L('В залі', 'crown-of-thorns-tee'), L('Низ', 'revenge-joggers'), L('Для тяги', 'olympia-straps')] : [L('Верхній шар', 'divine-touch-hoodie'), L('База', 'wlvs-compression'), L('Низ', 'stone-code-pants')] };
  if (t <= 15) return { tip: 'Міжсезоння. Зіпку легко зняти й зав\'язати на поясі, під нею футболка, а капрі вже можна.',
    set: [L('Верхній шар', 'chrome-wolf-zip'), L('В залі', gym ? 'mighty-protector-tee' : 'wlvs-compression-cream'), L('Низ', 'spinea-capri')] };
  if (t <= 22) return { tip: 'Тепло. Футболка й шорти, нічого зайвого. Лямки в сумку: сьогодні день спини.',
    set: [L('Верх', 'divine-touch-tee'), L('Низ', 'hollow-virtue-shorts'), L('Для тяги', 'olympia-straps'), L('З собою', 'mantra-bag')] };
  return { tip: gym ? 'Пекло. Коротка футболка й шорти, у залі кондиціонер усе одно не впорається.' : 'Спека на вулиці: широка коротка футболка не липне до тіла, шорти не заважають присідати.',
    set: [L('Верх', 'for-our-sins-tee'), L('Низ', 'hollow-virtue-shorts'), L('Для тяги', 'olympia-straps')] };
}
let lastKey = '';
function updateFit() {
  const t = +tempIn.value;
  $('#tempVal').textContent = `${t > 0 ? '+' : t < 0 ? '−' : ''}${Math.abs(t)}°`;
  $('#tempWord').textContent = WORDS.find(w => t <= w[0])[1];
  tempIn.setAttribute('aria-valuetext', `${t} градусів`);
  fitWeather.setTemp(t);
  const o = outfit(t, place);
  const key = place + o.set.map(l => l.id).join();
  if (key === lastKey) return;
  lastKey = key;
  $('#fitTip').textContent = o.tip;
  $('#layers').style.setProperty('--n', Math.max(3, o.set.length));
  $('#layers').innerHTML = o.set.map((l, i) => `<li class="layer" style="--i:${i}"><p class="layer__role"><i>${String(i + 1).padStart(2, '0')}</i>${l.role}</p>${cardHTML(byId[l.id])}</li>`).join('');
}
tempIn.addEventListener('input', updateFit);
$('.seg').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  place = b.dataset.place;
  $$('.seg button').forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
  updateFit();
});

/* ---------- New Year countdown ---------- */
function countdown() {
  const ms = new Date('2027-01-01T00:00:00+02:00') - new Date();
  const el = $('#cdN'), lab = $('.hdr__ny-t');
  if (ms <= 0) { lab.textContent = 'З Новим'; el.textContent = '2027!'; return; }
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24;
  el.textContent = d >= 1 ? `${d} ${plural(d, 'день', 'дні', 'днів')}` : `${h} год`;
}
countdown(); setInterval(countdown, 60e3);

/* ---------- canvases ---------- */
const garlands = [new Garland($('#garland'), { swags: () => innerWidth < 700 ? 2 : 3, drop: () => innerWidth < 700 ? 30 : 42 }), new Garland($('#garland2'), { swags: () => innerWidth < 700 ? 2 : 4, drop: () => 46, seed: 7 })];
const snow = new Snow($('#snow'));
const fitWeather = new FitWeather($('#fitSnow'));
updateFit();

let px = -1e4, py = -1e4, pvx = 0, pvy = 0;
addEventListener('pointermove', (e) => { pvx = e.clientX - px; pvy = e.clientY - py; px = e.clientX; py = e.clientY; }, { passive: true });

/* ---------- main loop ---------- */
let lastT = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016); lastT = t;
  scrollY = window.scrollY;
  updateIntro();
  updateCat();
  updatePill();
  updateTilts(t);
  const wind = clamp(velocity * 0.04, -3, 3);
  for (const g of garlands) g.step(dt, t, { px, py, pvx, pvy, wind });
  if (!root.classList.contains('is-intro') && !ppOpen) snow.step(dt, wind, px, py);
  fitWeather.step(dt);
  pvx *= 0.8; pvy *= 0.8;
}

function measure() { measureIntro(); measureCat(); for (const g of garlands) g.resize(); snow.resize(); fitWeather.resize(); }
addEventListener('resize', () => { clearTimeout(measure.t); measure.t = setTimeout(measure, 120); });
fine.addEventListener?.('change', measure);
wide.addEventListener?.('change', measure);
measure();
document.fonts?.ready.then(measure);
addEventListener('load', measure);

// open a shared product link
const m0 = location.hash.match(/^#p\/(.+)$/);
if (m0 && byId[m0[1]]) { history.replaceState(null, '', location.pathname + location.search); openProduct(m0[1]); }
