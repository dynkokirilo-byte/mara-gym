// Page snow (2D canvas): soft dots plus a few tiny crystals; drifts with scroll and the cursor.
export class Snow {
  constructor(canvas) { this.c = canvas; this.x = canvas.getContext('2d'); this.f = []; this.lastY = window.scrollY; this.gust = 0; this.resize(); }
  resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.w = innerWidth; this.h = innerHeight; this.dpr = dpr;
    this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
    const n = Math.round(Math.min(150, (this.w * this.h) / 9500));
    while (this.f.length < n) this.f.push(this.make(true));
    this.f.length = n;
  }
  make(any) {
    const z = Math.random();
    return { x: Math.random() * this.w, y: any ? Math.random() * this.h : -10, z, r: 0.6 + z * 2.2, vy: 18 + z * 46, ph: Math.random() * 6.28, amp: 8 + Math.random() * 18,
      cr: Math.random() < 0.07, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.2, a: 0.25 + z * 0.55 };
  }
  step(dt, wind, px, py) {
    // scrolling stirs the snow (faster fall, more sway) but never pushes it upward
    const x = this.x, sy = window.scrollY, dy = sy - this.lastY; this.lastY = sy;
    const g = Math.min(1, Math.abs(dy) / Math.max(dt, 0.001) / 2400);
    this.gust += (g - this.gust) * (g > this.gust ? 0.2 : 0.03);
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    x.clearRect(0, 0, this.w, this.h);
    for (const f of this.f) {
      f.ph += dt * 0.9;
      f.ph += dt * this.gust * 2.5;
      f.y += f.vy * (1 + this.gust * 1.6) * dt;
      f.x += (Math.sin(f.ph) * f.amp * (0.6 + this.gust * 1.4) + wind * 30 * (0.4 + f.z)) * dt;
      const ddx = f.x - px, ddy = f.y - py, d2 = ddx * ddx + ddy * ddy;
      if (d2 < 6400) { const k = (1 - d2 / 6400) * 2.2; f.x += ddx / 40 * k; f.y += Math.max(0, ddy) / 40 * k; }
      if (f.y > this.h + 12) Object.assign(f, this.make(false));
      if (f.x < -12) f.x = this.w + 10; else if (f.x > this.w + 12) f.x = -10;
      x.globalAlpha = f.a;
      if (f.cr) {
        f.rot += f.vr * dt;
        x.save(); x.translate(f.x, f.y); x.rotate(f.rot);
        x.strokeStyle = '#ece6da'; x.lineWidth = 1; x.beginPath();
        const R = 2.5 + f.r * 1.4;
        for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; x.moveTo(Math.cos(a) * R, Math.sin(a) * R); x.lineTo(-Math.cos(a) * R, -Math.sin(a) * R); }
        x.stroke(); x.restore();
      } else {
        x.fillStyle = '#ece6da';
        x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283); x.fill();
      }
    }
    x.globalAlpha = 1;
  }
}

// Weather inside the "what to wear" section: snow when it's cold, rising embers when it's hot.
export class FitWeather {
  constructor(canvas) {
    this.c = canvas; this.x = canvas.getContext('2d'); this.p = []; this.t = -8; this.visible = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }).observe(canvas); else this.visible = true;
    this.resize();
  }
  resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.w = this.c.clientWidth; this.h = this.c.clientHeight; this.dpr = dpr;
    if (!this.w) return;
    this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
  }
  setTemp(t) { this.t = t; }
  spawn(kind) {
    const z = Math.random();
    return kind === 's'
      ? { k: 's', x: Math.random() * this.w, y: -10, z, r: 0.8 + z * 2.4, vy: 30 + z * 70, ph: Math.random() * 6, a: 0.3 + z * 0.6 }
      : { k: 'e', x: Math.random() * this.w, y: this.h + 10, z, r: 0.8 + z * 1.8, vy: -(30 + z * 60), ph: Math.random() * 6, a: 0.5 + z * 0.5, life: 0 };
  }
  step(dt) {
    if (!this.visible || !this.w) return;
    const x = this.x, t = this.t;
    const cold = Math.max(0, Math.min(1, (4 - t) / 26)), hot = Math.max(0, Math.min(1, (t - 21) / 12));
    const want = Math.round(cold * 220 + hot * 90);
    const kind = cold > 0 ? 's' : 'e';
    let alive = this.p.filter(p => p.k === kind).length;
    if (alive < want && Math.random() < 0.9) { this.p.push(this.spawn(kind)); if (alive < want * 0.5) this.p.push(this.spawn(kind)); }
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    x.clearRect(0, 0, this.w, this.h);
    if (cold > 0) {
      const g = x.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.35, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.75);
      g.addColorStop(0, 'rgba(200,225,255,0)'); g.addColorStop(1, `rgba(200,225,255,${0.09 * cold})`);
      x.fillStyle = g; x.fillRect(0, 0, this.w, this.h);
    }
    if (hot > 0) {
      const g = x.createLinearGradient(0, this.h, 0, this.h * 0.4);
      g.addColorStop(0, `rgba(195,23,42,${0.16 * hot})`); g.addColorStop(1, 'rgba(195,23,42,0)');
      x.fillStyle = g; x.fillRect(0, 0, this.w, this.h);
    }
    const keep = [];
    for (const p of this.p) {
      p.ph += dt;
      p.y += p.vy * dt;
      if (p.k === 's') {
        p.x += Math.sin(p.ph * 0.9) * 14 * dt;
        if (p.y > this.h + 10 || p.k !== kind && Math.random() < 0.02) continue;
        x.globalAlpha = p.a; x.fillStyle = '#ece6da';
      } else {
        p.x += Math.sin(p.ph * 2.3) * 22 * dt; p.life += dt;
        if (p.y < -10 || p.life > 6 || p.k !== kind && Math.random() < 0.03) continue;
        x.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(p.ph * 9)) * Math.max(0, 1 - p.life / 6);
        x.fillStyle = p.z > 0.6 ? '#ff7a3a' : '#e0283a';
      }
      x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill();
      keep.push(p);
    }
    this.p = keep;
    x.globalAlpha = 1;
  }
}
