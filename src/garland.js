// A real string of lights: verlet rope that sags, sways with scroll and reacts to the cursor.
// Bulbs alternate between classic glass lamps and little glowing ghosts.
const GHOST = new Path2D('M50 2 C31 11 17 28 16 54 C15 74 14 90 9 104 C7 109 5 113 2 118 C10 116 18 111 24 104 C27 110 31 114 37 118 C42 114 46 109 50 103 C54 109 58 114 63 118 C69 114 73 110 76 104 C82 111 90 116 98 118 C95 113 93 109 91 104 C86 90 85 74 84 54 C83 28 69 11 50 2 Z M27 49 C34 51 41 55 46 61 C44 67 37 70 31 66 C27 62 26 56 27 49 Z M73 49 C66 51 59 55 54 61 C56 67 63 70 69 66 C73 62 74 56 73 49 Z');
const KINDS = [
  { type: 'bulb', core: '#ff4a5c', glow: '255,40,60' },
  { type: 'bulb', core: '#ffe2b0', glow: '255,196,120' },
  { type: 'ghost', core: '#f6f1e6', glow: '236,230,218' },
  { type: 'bulb', core: '#cfe8ff', glow: '160,205,255' },
  { type: 'bulb', core: '#ff4a5c', glow: '255,40,60' },
  { type: 'bulb', core: '#ffe2b0', glow: '255,196,120' },
];

export class Garland {
  constructor(canvas, { swags = () => 3, drop = () => 50, seed = 1 } = {}) {
    this.c = canvas; this.x = canvas.getContext('2d');
    this.opt = { swags, drop }; this.seed = seed;
    this.visible = true; this.pts = []; this.bulbs = [];
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }).observe(canvas);
    this.resize();
  }
  resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = this.c.clientWidth, h = this.c.clientHeight;
    if (!w || !h) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.c.width = Math.round(w * dpr); this.c.height = Math.round(h * dpr);
    const n = this.opt.swags(), drop = this.opt.drop();
    const pts = [];
    const ax = [];
    for (let i = 0; i <= n; i++) ax.push(-8 + (w + 16) * (i / n));
    const ay = (i) => 2 + ((i * 37 + this.seed * 13) % 3) * 3;
    for (let s = 0; s < n; s++) {
      const x0 = ax[s], x1 = ax[s + 1], y0 = ay(s), y1 = ay(s + 1), chord = Math.hypot(x1 - x0, y1 - y0);
      const len = chord * (1 + (8 / 3) * (drop / chord) ** 2);
      const k = Math.max(10, Math.min(30, Math.round(len / 18)));
      for (let j = s ? 1 : 0; j <= k; j++) {
        const t = j / k, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * drop;
        pts.push({ x, y, px: x, py: y, pin: j === 0 || j === k, rest: (len / k) * 0.985 });
      }
    }
    this.pts = pts;
    this.bulbs = [];
    let ki = this.seed;
    for (let i = 1; i < pts.length - 1; i += 2) {
      if (pts[i].pin) continue;
      this.bulbs.push({ i, a: 0, va: 0, kind: KINDS[ki++ % KINDS.length], ph: Math.random() * 6.28 });
    }
  }
  step(dt, t, { px, py, pvx, pvy, wind }) {
    if (!this.visible || !this.w) return;
    const r = this.c.getBoundingClientRect();
    const mx = px - r.left, my = py - r.top;
    const g = 520 * dt * dt, pts = this.pts;
    for (const p of pts) {
      if (p.pin) continue;
      const vx = (p.x - p.px) * 0.982, vy = (p.y - p.py) * 0.982;
      p.px = p.x; p.py = p.y;
      p.x += vx + wind * 0.08 * Math.sin(t * 0.002 + p.y * 0.05);
      p.y += vy + g;
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 2800) { const f = (1 - d2 / 2800) * 0.35; p.x += pvx * f; p.y += pvy * f; }
    }
    for (let k = 0; k < 40; k++) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, diff = (d - a.rest) / d * 0.5;
        if (!a.pin) { a.x += dx * diff; a.y += dy * diff; }
        if (!b.pin) { b.x -= dx * diff; b.y -= dy * diff; }
      }
    }
    for (const b of this.bulbs) {
      const p = pts[b.i];
      const acc = (p.x - p.px) * 0.9;
      b.va += (-b.a * 0.08 - acc * 0.05) - b.va * 0.06;
      b.a += b.va;
    }
    this.draw(t);
  }
  draw(t) {
    const x = this.x, pts = this.pts;
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    x.clearRect(0, 0, this.w, this.h);
    x.lineWidth = 1.6; x.strokeStyle = '#3d3d44'; x.lineCap = 'round';
    x.beginPath(); x.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) x.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
    x.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    x.stroke();
    const mode = Math.floor(t / 7000) % 3;
    for (let n = 0; n < this.bulbs.length; n++) {
      const b = this.bulbs[n], p = pts[b.i], k = b.kind;
      let br;
      if (mode === 0) br = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.004 - n * 0.85), 3);
      else if (mode === 1) br = 0.55 + 0.45 * Math.sin(t * 0.0016 + b.ph);
      else br = 0.6 + 0.4 * (Math.sin(t * 0.011 + b.ph * 9) > 0.86 ? 1 : 0.2 + 0.2 * Math.sin(t * 0.003 + n));
      x.save();
      x.translate(p.x, p.y);
      x.rotate(b.a);
      // glow
      x.globalCompositeOperation = 'lighter';
      const R = k.type === 'ghost' ? 30 : 26;
      const gr = x.createRadialGradient(0, 14, 0, 0, 14, R);
      gr.addColorStop(0, `rgba(${k.glow},${0.42 * br})`); gr.addColorStop(1, `rgba(${k.glow},0)`);
      x.fillStyle = gr; x.fillRect(-R, 14 - R, R * 2, R * 2);
      x.globalCompositeOperation = 'source-over';
      // socket
      x.fillStyle = '#26262b'; x.fillRect(-3, 0, 6, 6);
      if (k.type === 'ghost') {
        x.translate(-8, 5); x.scale(0.16, 0.16);
        x.globalAlpha = 0.45 + 0.55 * br; x.fillStyle = k.core; x.fill(GHOST, 'evenodd');
      } else {
        x.globalAlpha = 0.4 + 0.6 * br;
        x.beginPath(); x.moveTo(-4, 6); x.bezierCurveTo(-7, 10, -7, 18, 0, 25); x.bezierCurveTo(7, 18, 7, 10, 4, 6); x.closePath();
        x.fillStyle = k.core; x.fill();
        x.globalAlpha = 0.5 * br; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-1.6, 12, 1.2, 3.6, 0.2, 0, 6.28); x.fill();
      }
      x.restore();
    }
  }
}
