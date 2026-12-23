/** The loaded bar, drawn from the front. Its own units: the bar is about 560 long, centered on 0, 0. */
export type Disc = {
  /** Pounds, on each side. */
  w: number;
  /** 0 just added, 1 on the bar. */
  t: number;
  id: number;
};
export type Metal = {accent: string; hi: string; lo: string};

/** Width and height of each plate as drawn. */
const SIZE: Record<number, [number, number]> = {45: [17, 152], 25: [13, 120], 10: [10, 86], 5: [8, 66], 2.5: [6, 52]};
const SLEEVE = 112;
const GAP = 1.5;
export const fits = (discs: Disc[], w: number) => discs.reduce((a, d) => a + SIZE[d.w][0] + GAP, SIZE[w][0]) <= SLEEVE;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function metalOf(el: Element): Metal {
  const css = getComputedStyle(el), v = (name: string, or: string) => css.getPropertyValue(name).trim() || or;
  return {accent: v('--accent', '#ffd60a'), hi: v('--hi', '#fff3a0'), lo: v('--lo', '#8a6a00')};
}

/** Matches a canvas to its size on screen, and returns that size. */
export function fit(g: CanvasRenderingContext2D, sharpness = 2): [number, number] {
  const c = g.canvas, w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, sharpness), pw = Math.round(w * d), ph = Math.round(h * d);
  if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
  g.setTransform(d, 0, 0, d, 0, 0);
  return [w, h];
}

export function drawBarbell(g: CanvasRenderingContext2D, discs: Disc[], metal: Metal, bend = 0) {
  const sag = (x: number) => bend * (Math.abs(x) / 270) ** 2;
  const steel = (y0: number, y1: number) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#77777e'); q.addColorStop(0.3, '#e8e8ec'); q.addColorStop(1, '#4c4c52'); return q; };
  const tube = (x0: number, x1: number, w: number) => { g.beginPath(); for (let i = 0; i <= 24; i++) { const x = x0 + ((x1 - x0) * i) / 24; if (i) g.lineTo(x, sag(x)); else g.moveTo(x, sag(x)); } g.lineWidth = w; g.stroke(); };
  g.lineCap = 'butt'; g.strokeStyle = steel(-4, 4 + bend); tube(-152, 152, 7);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.setLineDash([1.2, 1.6]); tube(-120, -34, 6); tube(34, 120, 6); g.setLineDash([]);
  g.strokeStyle = steel(-7, 7 + bend); tube(152, 276, 12); tube(-276, -152, 12);
  const order = [...discs].sort((a, b) => b.w - a.w || a.id - b.id);
  for (const s of [-1, 1]) {
    const y = sag(158); g.fillStyle = steel(y - 13, y + 13); g.beginPath(); g.roundRect(s * 156 - 5, y - 13, 10, 26, 3); g.fill();
    let x = 163;
    for (const {w: lb, t} of order) {
      const [w, h] = SIZE[lb], e = 1 - (1 - clamp(t)) ** 3, px = s * (x + w / 2 + (1 - e) * 170), py = sag(x), face = g.createLinearGradient(px - w / 2, 0, px + w / 2, 0), edge = g.createLinearGradient(0, py - h / 2, 0, py + h / 2);
      face.addColorStop(0, '#0d0c0b'); face.addColorStop(0.35, '#4a463d'); face.addColorStop(0.6, '#26231f'); face.addColorStop(1, '#0b0a09');
      edge.addColorStop(0, metal.hi); edge.addColorStop(0.45, metal.accent); edge.addColorStop(1, metal.lo);
      g.globalAlpha = clamp(t * 4); g.fillStyle = face; g.beginPath(); g.roundRect(px - w / 2, py - h / 2, w, h, 3.5); g.fill(); g.strokeStyle = edge; g.lineWidth = 1.6; g.stroke(); g.globalAlpha = 1; x += w + GAP;
    }
  }
}
