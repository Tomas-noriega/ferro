/**
 * The app's PR animations, redrawn for the web from its own code: PRMoltenIntro (WorkoutView.swift) and ForgeSim
 * (ExtrasViews.swift). Same shapes, colors and timing. Glows are blurred once and reused, because blurring every frame
 * is what makes a canvas choppy.
 */
type G = CanvasRenderingContext2D;
type Stop = [number, string];
type Pose = [number, number, number];
const TAU = Math.PI * 2, rnd = (a: number, b: number) => a + Math.random() * (b - a), clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rgb = (r: number, g: number, b: number, a = 1) => `rgba(${r},${g},${b},${a})`;
const lin = (g: G, x0: number, y0: number, x1: number, y1: number, stops: Stop[]) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
const rad = (g: G, x: number, y: number, r0: number, r1: number, stops: Stop[]) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
const oval = (g: G, x: number, y: number, w: number, h: number) => { g.beginPath(); g.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, TAU); };

/** A drawing blurred once, to tint and reuse. */
function blurred(w: number, h: number, blur: number, paint: (g: G) => void): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), {width: w, height: h}), g = c.getContext('2d')!;
  // Drawn off the edge, so only its blurred shadow lands on the canvas.
  g.shadowBlur = blur; g.shadowOffsetX = 4000; g.shadowColor = '#fff'; g.translate(-4000, 0); paint(g); return c;
}

function tinted(from: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), {width: from.width, height: from.height}), g = c.getContext('2d')!;
  g.drawImage(from, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); return c;
}

/** Iron's color by heat, 1 white-hot to 0 dark. */
const STOPS: [number, [number, number, number]][] = [[0, [0.25, 0.04, 0.02]], [0.35, [0.75, 0.1, 0.02]], [0.6, [1, 0.42, 0.04]], [0.8, [1, 0.8, 0.25]], [1, [1, 0.98, 0.88]]];
function iron(h: number, a = 1) {
  h = clamp(h); let k = 1; while (h > STOPS[k][0]) k++;
  const [p, x] = STOPS[k - 1], [q, y] = STOPS[k], f = (h - p) / (q - p);
  const mix = (i: number) => Math.round((x[i] + (y[i] - x[i]) * f) * 255); return rgb(mix(0), mix(1), mix(2), a);
}

/** "PR ATTEMPT": slams down white-hot, throws sparks, drips, and cools to dark red. */
export class Molten {
  static length = 2.1;
  /** When it lands. */
  private s = 0.14;
  private sparks: {x: number; y: number; a: number; v: number; w: number; hue: number; d: number; l: number}[] = [];
  private drips = Array.from({length: 11}, () => ({x: rnd(0.04, 0.96), d: rnd(0.2, 0.8), len: rnd(8, 26), w: rnd(3.5, 6.5)}));
  private scale = Array.from({length: 45}, () => ({x: Math.random(), y: Math.random(), r: rnd(5, 13), when: rnd(0, 0.5)}));
  private buf = document.createElement('canvas');
  private tint = Object.assign(document.createElement('canvas'), {width: 215, height: 60});
  private halos: HTMLCanvasElement[];
  constructor() {
    const {s, sparks: S} = this;
    for (let i = 0; i < 240; i++) S.push({x: rnd(-150, 150), y: rnd(-22, 22), a: rnd(0, TAU), v: rnd(220, 820), w: rnd(1.2, 4.5), hue: rnd(0.04, 0.15), d: s + rnd(0, 0.06), l: rnd(0.7, 1.3)});
    for (const [d, bx] of [[0.55, rnd(-130, -40)], [0.9, rnd(40, 130)]]) for (let i = 0; i < 50; i++) S.push({x: bx, y: rnd(-10, 10), a: rnd(0, TAU), v: rnd(150, 480), w: rnd(1, 3.5), hue: rnd(0.05, 0.14), d, l: rnd(0.5, 0.9)});
    for (let i = 0; i < 130; i++) S.push({x: rnd(-160, 160), y: rnd(-25, 0), a: -Math.PI / 2 + rnd(-0.9, 0.9), v: rnd(120, 380), w: rnd(1, 2.8), hue: rnd(0.06, 0.15), d: s + rnd(0.15, 1.5), l: rnd(0.5, 0.9)});
    // The light around the letters, wide and tight, at half size. The canvas covers 430 x 120 around the title.
    this.halos = [15, 6].map((blur) => blurred(215, 60, blur, (g) => { g.scale(0.5, 0.5); g.font = '400 50px "Ferrolith Worn"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PR ATTEMPT', 215, 60, 322); }));
  }
  draw(g: G, W: number, H: number, t: number) {
    const s = this.s, fall = clamp(t / s), since = t - s, heat = t < s + 0.15 ? 1 : Math.max(1 - ((t - s - 0.15) / 1.4) * 0.68, 0.32), shake = since > 0 && since < 0.4 ? Math.sin(since * 70) * 16 * (1 - since / 0.4) : 0;
    // One phone point of the app is `k` pixels here.
    const k = Math.min(W / 393, H / 520), cx = W / 2, cy = H * 0.44;
    g.clearRect(0, 0, W, H); g.fillStyle = rgb(0, 0, 0, clamp(t / 0.15) * 0.88); g.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, cx, cy, 10, Math.max(W * 0.55, 295 * k), [[0, iron(heat, 0.5 * heat * fall)], [1, iron(heat, 0)]]); g.fillRect(0, 0, W, H); g.restore();
    const p = clamp(since / 0.45); if (since > 0 && p < 1) { g.strokeStyle = rgb(255, 204, 115, (1 - p) * 0.8); g.lineWidth = (2 + 10 * (1 - p)) * k; g.beginPath(); g.arc(cx, cy + 28 * k, (60 * k + W * 1.3 * p) / 2, 0, TAU); g.stroke(); }
    g.save(); g.translate(cx, cy + 28 * k); g.scale(k, k); g.lineCap = 'round';
    for (const q of this.sparks) {
      const a = t - q.d; if (a <= 0 || a >= q.l) continue;
      const vx = Math.cos(q.a) * q.v, vy = Math.sin(q.a) * q.v, x = q.x + vx * a, y = q.y + vy * a + 500 * a * a, life = 1 - a / q.l;
      g.strokeStyle = `hsla(${q.hue * 360},100%,${50 + 32 * life}%,${Math.min(life * 1.5, 1)})`; g.lineWidth = q.w * (0.4 + 0.6 * life); g.beginPath(); g.moveTo(x - vx * 0.035, y - (vy + 1000 * a) * 0.035); g.lineTo(x, y); g.stroke();
    }
    g.restore();
    const zoom = 2.6 - 1.6 * fall * fall; g.save(); g.globalAlpha = Math.min(fall * 2, 1); g.translate(cx + shake * k, cy); g.scale(zoom * k, zoom * k);
    this.flame(g, heat); this.title(g, t, heat, since, zoom * k);
    g.globalAlpha = clamp((t - 0.55) / 0.3, 0, 0.9); g.fillStyle = '#fff'; g.font = '700 18px "Barlow Condensed",sans-serif'; g.textAlign = 'center'; g.fillText('Let’s go.', 0, 74); g.restore();
  }
  private flame(g: G, heat: number) {
    g.save(); g.translate(0, -34); g.fillStyle = rad(g, 0, 0, 8, 46, [[0, iron(heat, 0.55 * heat)], [1, iron(heat, 0)]]); g.fillRect(-46, -46, 92, 92); g.fillStyle = lin(g, 0, -28, 0, 26, [[0, iron(heat + 0.25)], [1, iron(heat - 0.1)]]);
    g.beginPath(); g.moveTo(-3, -29); g.bezierCurveTo(13, -20, 21, -6, 19, 7); g.bezierCurveTo(18, 19, 10, 26, 0, 26); g.bezierCurveTo(-12, 26, -20, 18, -20, 6); g.bezierCurveTo(-20, -2, -16, -8, -12, -13); g.bezierCurveTo(-11, -8, -9, -5, -5, -4); g.bezierCurveTo(-7, -13, -7, -21, -3, -29); g.fill(); g.restore();
  }
  private title(g: G, t: number, heat: number, since: number, px: number) {
    const font = '400 50px "Ferrolith Worn"', word = 'PR ATTEMPT', b = this.buf, w = 330, h = 60, d = Math.min(3, Math.max(1.5, Math.min(px, 2) * Math.min(devicePixelRatio || 1, 2)));
    if (b.width !== Math.round(w * d)) { b.width = Math.round(w * d); b.height = Math.round(h * d); }
    // The letters are a window onto moving heat and forming scale.
    const c = b.getContext('2d')!; c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
    c.fillStyle = lin(c, 0, 0, 0, h, [[0, iron(heat + 0.18)], [0.5, iron(heat)], [1, iron(heat - 0.22)]]); c.fillRect(0, 0, w, h);
    const blob = (x: number, y: number, rx: number, ry: number, color: string, clear: string) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = rad(c, 0, 0, 0, rx, [[0, color], [1, clear]]); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); };
    for (let i = 0; i < 5; i++) blob((((i * 0.27 + t * 0.45) % 1.4) - 0.2) * w, h * 0.5 + Math.sin(t * 3 + i) * h * 0.15, w * 0.14, h * 0.8, iron(heat + 0.35, 0.85), iron(heat + 0.35, 0));
    const cool = Math.max(0, (1 - heat) / 0.68); for (const q of this.scale) if (cool > q.when) blob(q.x * w, q.y * h, q.r * 1.2, q.r * 0.6, rgb(56, 8, 3, Math.min((cool - q.when) / 0.4, 1) * 0.7), rgb(56, 8, 3, 0));
    c.globalCompositeOperation = 'destination-in'; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(word, w / 2, h / 2, w - 8); c.globalCompositeOperation = 'source-over';
    const u = this.tint.getContext('2d')!, halo = (i: number, color: string, a: number) => {
      u.globalCompositeOperation = 'copy'; u.drawImage(this.halos[i], 0, 0); u.globalCompositeOperation = 'source-in'; u.fillStyle = color; u.fillRect(0, 0, 215, 60);
      g.save(); g.globalAlpha *= a; g.drawImage(this.tint, -215, 27 - 60, 430, 120); g.restore();
    };
    halo(0, iron(heat - 0.15), 0.9 * heat); halo(1, iron(heat), 0.35 + 0.6 * heat); g.drawImage(b, -w / 2, 27 - h / 2, w, h);
    if (since > 0 && since < 0.3) { g.save(); g.globalAlpha = 1 - since / 0.3; g.fillStyle = '#fff'; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 0, 27, w - 8); g.restore(); }
    // Drips stretch off the bottom of the letters, let go and fall.
    const tw = 300, base = 27 + 15, color = iron(heat + 0.08);
    for (const q of this.drips) {
      const a = t - this.s - q.d; if (a <= 0) continue; const x = -tw / 2 + q.x * tw, len = q.len * Math.min(a / 0.45, 1), pill = (hh: number) => { g.fillStyle = color; g.beginPath(); g.roundRect(x - q.w / 2, base - 4, q.w, Math.max(hh, q.w), q.w / 2); g.fill(); };
      if (a < 0.45) { pill(len + 4); continue; }
      const f = a - 0.45, r = q.w * 0.65; pill(Math.max(len * (1 - f / 0.25), 3)); g.save(); g.globalAlpha *= Math.max(1 - f / 0.9, 0); oval(g, x - r, base + len + 700 * f * f - r * 1.4, r * 2, r * 2.8); g.fill(); g.restore();
    }
  }
}

/** The hammer, the anvil, the hot iron and the sparks. */
const FACE = 160, HX = 168, HY = 152, HANDLE = 150, REST = [318, 130], TOP = [330, 98], IMPACT = 1.15;
type Spark = {x: number; y: number; vx: number; vy: number; life: number; decay: number; w: number; g: number; kind: 'ember' | 'streak' | 'scale'};
export class Forge {
  private left: number;
  private speed: number;
  private epic: boolean;
  private onStrike?: (last: boolean) => void;
  private e = 0;
  private struck = false;
  private ring = 1;
  private sparks: Spark[] = [];
  private heat = 0.78;
  private flash = 0;
  private squash = 0;
  private shake = 0;
  private pose: Pose = [0, REST[0], REST[1]];
  private trail: Pose[] = [];
  private glow?: HTMLCanvasElement;
  private halo = blurred(182, 88, 30, (g) => { g.beginPath(); g.roundRect(40, 40, 102, 8, 2.5); g.fill(); });
  constructor({blows = 3, speed = 1, epic = false, onStrike}: {blows?: number; speed?: number; epic?: boolean; onStrike?: (last: boolean) => void} = {}) { this.left = blows - 1; this.speed = speed; this.epic = epic; this.onStrike = onStrike; }
  private at(e: number): Pose {
    const mix = (a: number, b: number, t: number) => a + (b - a) * t, eio = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);
    if (e < 0.65) { const u = eio(e / 0.65); return [38 * u, mix(REST[0], TOP[0], u), mix(REST[1], TOP[1], u)]; }
    if (e < 0.85) return [38 + 2 * Math.sin((((e - 0.65) / 0.2) * Math.PI) / 2), TOP[0], TOP[1]];
    if (e < IMPACT) { const u = ((e - 0.85) / (IMPACT - 0.85)) ** 3; return [40 * (1 - u), mix(TOP[0], REST[0], u), mix(TOP[1], REST[1], u)]; }
    const b = e - IMPACT; if (b < 0.15) { const u = 1 - (1 - b / 0.15) ** 3; return [6 * u, REST[0], REST[1] - 3 * u]; }
    if (b < 0.38) { const u = ((b - 0.15) / 0.23) ** 3; return [6 * (1 - u), REST[0], REST[1] - 3 * (1 - u)]; } return [0, REST[0], REST[1]];
  }
  step(dt: number) {
    dt = clamp(dt, 0, 0.05); this.e += dt * this.speed; this.trail.push(this.pose); if (this.trail.length > 4) this.trail.shift(); this.pose = this.at(this.e);
    if (this.e >= IMPACT && !this.struck) { this.struck = true; this.strike(); }
    if (this.struck && this.left > 0 && this.e >= IMPACT + 0.4) { this.left--; this.e = 0; this.struck = false; }
    const f = dt * 60; this.advance(f); if (Math.random() < 0.35 * f) this.ember(rnd(130, 200), FACE - 8, 0.3, rnd(-0.9, -0.3), -0.004);
    if (this.epic && this.struck && !this.left) for (let i = 0; i < 2; i++) if (Math.random() < 0.7 * f) this.ember(rnd(20, 316), rnd(30, 230), 0.9, rnd(-1.8, -0.5), -0.005);
  }
  /** One finished frame, for anyone who has asked for less motion. */
  still() { this.left = 0; this.pose = [0, REST[0], REST[1]]; this.strike(); this.ring = 1; for (let i = 0; i < 12; i++) this.advance(1); this.flash = 0.5; }
  private ember(x: number, y: number, sway: number, vy: number, gr: number) { this.sparks.push({x, y, vx: (Math.random() - 0.5) * sway, vy, life: 1, decay: rnd(0.006, 0.013), w: rnd(0.7, 1.7), g: gr, kind: 'ember'}); }
  private strike() {
    const last = !this.left, final = this.epic && last; this.onStrike?.(last); this.heat = this.flash = 1; this.shake = final ? 2.6 : 1; this.squash = Math.min(1, this.squash + 0.5); if (final) this.ring = 0;
    const power = final ? 1.75 : this.epic ? 1.25 : 1;
    for (let i = 0; i < (final ? 340 : this.epic ? 130 : 85); i++) { const dir = Math.random() < 0.5 ? -1 : 1, a = (Math.random() * (final ? 0.97 : 0.75) * Math.PI) / 2, v = rnd(3, 12) * power; this.sparks.push({x: HX + rnd(-7, 7), y: HY - 2, vx: dir * Math.cos(a) * v, vy: -Math.sin(a) * v - Math.random() * 2.5, life: 1, decay: rnd(0.006, 0.02), w: rnd(0.7, 2), g: 0.22, kind: 'streak'}); }
    for (let i = 0; i < 22; i++) this.sparks.push({x: HX + rnd(-9, 9), y: HY, vx: (Math.random() < 0.5 ? -1 : 1) * rnd(1, 5), vy: rnd(-5, -1), life: 1, decay: 0.01, w: rnd(1.6, 3), g: 0.28, kind: 'scale'});
  }
  private advance(f: number) {
    this.heat = Math.max(0.74, this.heat - 0.004 * f); this.flash = Math.max(0, this.flash - 0.08 * f); this.squash = Math.max(0, this.squash - 0.004 * f); this.shake = Math.max(0, this.shake - 0.1 * f); this.ring = Math.min(1, this.ring + 0.032 * f);
    for (const s of this.sparks) { s.x += s.vx * f; s.y += s.vy * f; s.vy += s.g * f; s.vx *= 0.988 ** f; s.life -= s.decay * f; if (s.kind !== 'ember' && s.vy > 0 && s.y > FACE - 1 && s.y < FACE + 4 && s.x > 14 && s.x < 262) { s.y = FACE - 1; s.vy *= -0.35; s.vx *= 0.7; } }
    const [a, b] = this.epic ? [-400, 700] : [-170, 470]; this.sparks = this.sparks.filter((s) => s.life > 0 && s.y < 520 && s.x > a && s.x < b);
  }
  draw(g: G) {
    const {heat, flash} = this; g.save(); if (this.shake > 0) g.translate((Math.random() - 0.5) * this.shake * 2.4, Math.random() * this.shake * 1.6);
    g.fillStyle = rad(g, HX, FACE - 10, 5, 170, [[0, rgb(255, 110, 30, 0.16 * heat + 0.25 * flash)], [1, rgb(255, 90, 20, 0)]]); oval(g, HX - 170, FACE - 180, 340, 340); g.fill();
    if (this.epic) this.stump(g); this.anvil(g); this.tongs(g); this.bar(g);
    const p = this.trail[this.trail.length - 1]; if (p && Math.abs(p[0] - this.pose[0]) > 2) this.trail.slice(0, -1).forEach((q, i) => this.hammer(g, q, 0.08 + i * 0.07));
    this.hammer(g, this.pose, 1); g.globalCompositeOperation = 'lighter';
    if (flash > 0) { g.fillStyle = rad(g, HX, HY, 0, 60, [[0, rgb(255, 245, 210, 0.9 * flash)], [0.3, rgb(255, 170, 70, 0.5 * flash)], [1, rgb(255, 120, 30, 0)]]); oval(g, HX - 60, HY - 60, 120, 120); g.fill(); }
    if (this.ring < 1) { const u = 1 - (1 - this.ring) ** 3, rx = 20 + 330 * u, o = 1 - this.ring; oval(g, HX - rx, HY - rx * 0.34, rx * 2, rx * 0.68); g.strokeStyle = rgb(255, 150, 60, 0.3 * o); g.lineWidth = 16 * o + 1; g.stroke(); g.strokeStyle = rgb(255, 235, 190, 0.75 * o); g.lineWidth = 2.5 * o + 0.3; g.stroke(); }
    g.lineCap = 'round';
    for (const s of this.sparks) {
      const a = Math.max(0, s.life); if (s.kind === 'scale') { g.fillStyle = a > 0.5 ? rgb(255, 120, 40, a) : rgb(150, 40, 15, a); g.fillRect(s.x, s.y, s.w, s.w * 0.7); continue; }
      const k = s.kind === 'ember' ? 3 : 1.7; g.strokeStyle = a > 0.65 ? rgb(255, 240, 190, a) : a > 0.35 ? rgb(255, 165, 60, a) : rgb(215, 75, 20, a); g.lineWidth = s.w; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * k, s.y - s.vy * k); g.stroke();
    }
    g.restore();
  }
  private stump(g: G) {
    const top = 222, l = 70, r = 256, rim = 11, side = new Path2D(`M${l} ${top}L${l - 6} 520L${r + 6} 520L${r} ${top}Z`);
    g.fillStyle = lin(g, l, 0, r, 0, [[0, rgb(14, 8, 5)], [0.35, rgb(62, 36, 20)], [0.55, rgb(74, 43, 23)], [1, rgb(16, 9, 5)]]); g.fill(side); g.strokeStyle = rgb(10, 5, 3, 0.6);
    for (let i = 0; i < 13; i++) { const x = l + 8 + i * 14.2; g.lineWidth = i % 3 ? 1.2 : 2.2; g.beginPath(); g.moveTo(x, top + rim); g.bezierCurveTo(x + 5, 290, x - 5, 350, x + (i % 2 ? -3 : 3), 420); g.stroke(); }
    g.fillStyle = lin(g, 0, top, 0, 330, [[0, rgb(0, 0, 0, 0)], [1, rgb(0, 0, 0, 0.92)]]); g.fill(side);
    g.fillStyle = rad(g, HX, top, 8, 100, [[0, rgb(150, 84, 38)], [0.5, rgb(66, 37, 19)], [1, rgb(30, 17, 9)]]); oval(g, l, top - rim, r - l, rim * 2); g.fill();
    g.strokeStyle = rgb(20, 10, 5, 0.35); g.lineWidth = 0.8; for (let k = 1; k < 4; k++) { const d = k * 18; oval(g, l + d, top - rim + d * 0.118, r - l - d * 2, rim * 2 - d * 0.236); g.stroke(); }
  }
  private anvil(g: G) {
    const body = new Path2D('M14 170Q40 162 82 160L262 160L262 174Q250 180 228 182Q206 186 204 198L206 210Q214 214 230 216L232 226L94 226L96 216Q112 214 120 210L122 198Q120 186 96 184Q60 180 14 170Z');
    g.fillStyle = lin(g, 0, FACE, 0, 232, [[0, rgb(107, 107, 114)], [0.08, rgb(60, 60, 66)], [0.55, rgb(35, 35, 39)], [1, rgb(18, 18, 20)]]); g.fill(body); g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1; g.stroke(body);
    g.fillStyle = lin(g, 0, 159, 0, 166, [[0, rgb(201, 201, 208)], [0.35, rgb(125, 125, 133)], [1, rgb(60, 60, 66, 0)]]); g.fill(new Path2D('M16 169Q40 161.5 82 159.5L262 159.5L262 166L82 166Q44 168 20 172Z'));
    g.fillStyle = rgb(12, 12, 14); g.fillRect(236, 159.5, 10, 4); oval(g, 220.2, 159.7, 3.6, 3.6); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.clip(body); g.fillStyle = rad(g, HX, FACE, 2, 90, [[0, rgb(255, 140, 50, Math.min(1, 0.55 * this.heat + 0.4 * this.flash))], [1, rgb(255, 100, 30, 0)]]); oval(g, HX - 90, FACE - 90, 180, 180); g.fill(); g.restore();
  }
  private tongs(g: G) {
    g.lineCap = 'round'; const l = (x0: number, y0: number, x1: number, y1: number, w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    // On a wide screen they reach further, so you never see where they end.
    l(-616, 40, 104, 150, 5, rgb(29, 29, 33)); l(-616, 76, 104, 156, 5, rgb(29, 29, 33)); l(40, 139, 104, 149, 1.2, rgb(255, 170, 90, 0.35)); g.fillStyle = rgb(38, 38, 43); oval(g, 99, 146, 18, 12); g.fill();
  }
  private bar(g: G) {
    const h = 8 * (1 - this.squash * 0.18), y = FACE - h, x0 = 112, x1 = 214, core = this.heat > 0.9 ? rgb(255, 251, 232) : rgb(255, 241, 184); g.save(); g.globalCompositeOperation = 'lighter';
    // Its glow, orange, brighter as it's struck.
    this.glow ??= tinted(this.halo, rgb(255, 120, 30)); g.globalAlpha = Math.min(1, 0.6 * this.heat + 0.5 * this.flash); g.drawImage(this.glow, 72, y - 40); g.restore(); g.save();
    g.fillStyle = lin(g, x0, 0, x1, 0, [[0, rgb(90, 26, 12)], [0.12, rgb(168, 48, 15)], [0.32, rgb(255, 122, 26)], [0.5, rgb(255, 194, 74)], [0.56, core], [0.64, rgb(255, 194, 74)], [0.85, rgb(255, 106, 20)], [1, rgb(194, 65, 12)]]); g.beginPath(); g.roundRect(x0, y, x1 - x0, h, 2.5); g.fill(); g.restore();
    g.fillStyle = lin(g, 0, y, 0, y + h / 2, [[0, rgb(255, 255, 240, 0.55)], [1, rgb(255, 255, 255, 0)]]); g.beginPath(); g.roundRect(x0 + 16, y, x1 - x0 - 32, h, 2.5); g.fill();
  }
  private hammer(g: G, [phi, x, y]: Pose, alpha: number) {
    const a = (phi * Math.PI) / 180; g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(a); g.translate(-HANDLE, 0);
    g.fillStyle = lin(g, 0, -6, 0, 6, [[0, rgb(58, 36, 20)], [0.4, rgb(138, 90, 52)], [0.6, rgb(110, 70, 40)], [1, rgb(46, 28, 16)]]); g.fill(new Path2D(`M10 -4.5L${HANDLE + 20} -5.5Q${HANDLE + 26} 0 ${HANDLE + 20} 5.5L10 4.5Z`));
    g.strokeStyle = rgb(30, 18, 8, 0.5); g.lineWidth = 0.6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(20 + i * 30, i - 2); g.quadraticCurveTo(60 + i * 30, i * 1.5 - 3, HANDLE, i - 1); g.stroke(); }
    const head = new Path2D('M-12 -6L-7 -24L7 -24L12 -6L13 18Q13 22 9 22L-9 22Q-13 22 -13 18Z'); g.fillStyle = lin(g, -13, 0, 13, 0, [[0, rgb(26, 26, 30)], [0.3, rgb(92, 92, 100)], [0.5, rgb(141, 141, 150)], [0.75, rgb(68, 68, 75)], [1, rgb(24, 24, 27)]]); g.fill(head);
    g.fillStyle = rgb(15, 15, 17); g.fillRect(-7, -25, 14, 2.5); g.fillStyle = rgb(185, 185, 194); g.fillRect(-11, 20, 22, 2.4);
    const fx = x - HANDLE * Math.cos(a) - 22 * Math.sin(a), fy = y - HANDLE * Math.sin(a) + 22 * Math.cos(a), warm = Math.max(0, 1 - Math.hypot(fx - HX, fy - HY) / 70) * this.heat + this.flash * 0.6;
    if (warm > 0) { g.globalCompositeOperation = 'lighter'; g.clip(head); g.fillStyle = lin(g, 0, 4, 0, 22, [[0, rgb(255, 120, 40, 0)], [1, rgb(255, 140, 50, 0.8 * Math.min(warm, 1))]]); g.fillRect(-13, 4, 26, 19); }
    g.restore();
  }
}
