/**
 * Paints one of the lifter pictures (.art in index.css) with its color, shading and soft edges already on it, so it can
 * be flown across the screen without redoing those effects every frame. It reads the styles off the real one: same look.
 */
const SIZE = 900;
type Step = (p: Uint8ClampedArray) => void;

/** The CSS filter functions the site uses, as the CSS spec defines them. */
function step(name: string, v: number): Step {
  if (name === 'brightness') return each((c) => c * v);
  if (name === 'contrast') return each((c) => (c - 127.5) * v + 127.5);
  const mix = (r: number[], a: number[], b: number[], c: number, s: number) => r.map((x, i) => x + a[i] * c + b[i] * s);
  const lum = [0.213, 0.715, 0.072, 0.213, 0.715, 0.072, 0.213, 0.715, 0.072], one = [0.787, -0.715, -0.072, -0.213, 0.285, -0.072, -0.213, -0.715, 0.928];
  const turn = [-0.213, -0.715, 0.928, 0.143, 0.14, -0.283, -0.787, 0.715, 0.072], a = (v * Math.PI) / 180;
  const m = name === 'saturate' ? mix(lum, one, one, v, 0) : mix(lum, one, turn, Math.cos(a), Math.sin(a));
  return (p) => { for (let i = 0; i < p.length; i += 4) { const r = p[i], g = p[i + 1], b = p[i + 2]; p[i] = m[0] * r + m[1] * g + m[2] * b; p[i + 1] = m[3] * r + m[4] * g + m[5] * b; p[i + 2] = m[6] * r + m[7] * g + m[8] * b; } };
}
const each = (f: (c: number) => number): Step => { const t = Uint8ClampedArray.from({length: 256}, (_, i) => f(i)); return (p) => { for (let i = 0; i < p.length; i += 4) { p[i] = t[p[i]]; p[i + 1] = t[p[i + 1]]; p[i + 2] = t[p[i + 2]]; } }; };
const steps = (filter: string) => [...filter.matchAll(/([a-z-]+)\((-?[\d.]+)(?:deg)?\)/g)].map((m) => step(m[1], Number(m[2])));

/** Splits at commas that aren't inside brackets. */
const split = (s: string) => s.split(/,(?![^(]*\))/).map((x) => x.trim());
const layers = (s: string) => (s.match(/(?:radial|linear)-gradient\((?:[^()]|\([^()]*\))*\)/g) ?? []).reverse();

/** Fills the picture with a CSS gradient: a vertical one, or an oval given in percent. */
function wash(g: CanvasRenderingContext2D, css: string) {
  const parts = split(css.slice(css.indexOf('(') + 1, -1)), oval = css.startsWith('radial') ? parts.shift()!.match(/-?[\d.]+(?=%)/g)!.map((n) => (Number(n) / 100) * SIZE) : null;
  const fill = oval ? g.createRadialGradient(0, 0, 0, 0, 0, 1) : g.createLinearGradient(0, 0, 0, SIZE);
  parts.forEach((p, i) => { const at = p.match(/\)\s+([\d.]+)%$/); fill.addColorStop(at ? Number(at[1]) / 100 : i / (parts.length - 1), at ? p.slice(0, p.lastIndexOf(')') + 1) : p); });
  g.save(); g.fillStyle = fill;
  if (oval) { const [rx, ry, x, y] = oval; g.translate(x, y); g.scale(rx, ry); g.fillRect(-x / rx, -y / ry, SIZE / rx, SIZE / ry); } else g.fillRect(0, 0, SIZE, SIZE);
  g.restore();
}

/** What a picture looks like right now, as a name for it. */
export const lookOf = (art: HTMLElement) => { const img = art.querySelector('img')!; return `${img.getAttribute('src')} ${getComputedStyle(img).filter}`; };

export async function bake(can: HTMLCanvasElement, art: HTMLElement): Promise<void> {
  const real = art.querySelector('img')!, img = new Image(), tint = getComputedStyle(real).filter, box = getComputedStyle(art).filter, color = getComputedStyle(art, '::after').backgroundImage, shade = getComputedStyle(art, '::before').backgroundImage;
  img.src = real.getAttribute('src')!; await img.decode();
  const work = document.createElement('canvas'); work.width = work.height = SIZE;
  const g = work.getContext('2d', {willReadFrequently: true})!, run = (all: Step[]) => { if (!all.length) return; const d = g.getImageData(0, 0, SIZE, SIZE); all.forEach((s) => s(d.data)); g.putImageData(d, 0, 0); };
  g.drawImage(img, 0, 0, SIZE, SIZE); run(steps(tint));
  g.globalCompositeOperation = 'color'; layers(color).forEach((l) => wash(g, l));
  g.globalCompositeOperation = 'source-over'; layers(shade).forEach((l) => wash(g, l)); run(steps(box));
  // The soft edges.
  g.globalCompositeOperation = 'destination-in';
  const side = g.createLinearGradient(0, 0, SIZE, 0), top = g.createLinearGradient(0, 0, 0, SIZE);
  for (const [at, c] of [[0, 'transparent'], [0.06, '#000'], [0.94, '#000'], [1, 'transparent']] as const) side.addColorStop(at, c);
  top.addColorStop(0, 'transparent'); top.addColorStop(0.06, '#000');
  for (const m of [side, top]) { g.fillStyle = m; g.fillRect(0, 0, SIZE, SIZE); }
  can.width = can.height = SIZE; can.getContext('2d')!.drawImage(work, 0, 0);
}
