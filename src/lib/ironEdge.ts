/**
 * The thin iron edge around the Ferrolith lettering. It's a picture laid behind the real text, so the letters keep
 * their own color and cracks. It outlines plain Rubik Black, the font ours was worn down from, so the line stays smooth.
 * If that font doesn't load, the titles simply have no edge.
 */
const CLEAN = 'Rubik', WIDTH = 0.024;
// Black iron: nearly black, with just enough light along the top to stand off the dark page.
const IRON: [number, string][] = [[0.03, '#77716a'], [0.16, '#46423c'], [0.5, '#211f1b'], [0.62, '#34312c'], [0.95, '#2a2723']];

type Letter = {char: string; x: number; y: number};

/** Where the browser put each letter, measured from the title's own corner. */
function letters(title: HTMLElement): Letter[] {
  const home = title.getBoundingClientRect(), upper = getComputedStyle(title).textTransform === 'uppercase', zoom = home.width / title.offsetWidth || 1;
  const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT), range = document.createRange(), out: Letter[] = [];
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    [...(node.nodeValue ?? '')].forEach((char, i) => {
      if (!char.trim()) return;
      range.setStart(node, i); range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      if (box.width) out.push({char: upper ? char.toUpperCase() : char, x: (box.left - home.left) / zoom, y: (box.top - home.top) / zoom});
    });
  }
  return out;
}

function draw(title: HTMLElement, canvas: HTMLCanvasElement) {
  const style = getComputedStyle(title), size = parseFloat(style.fontSize), all = letters(title), g = canvas.getContext('2d');
  if (!g || !all.length) return;
  const scale = Math.min(devicePixelRatio || 1, 2), k = size / 88, edge = Math.max(0.8, Math.min(WIDTH * size, 1.5 + size * 0.005)), pad = Math.ceil(size * 0.16 + 4);
  const w = title.offsetWidth + pad * 2, h = title.offsetHeight + pad * 2;
  canvas.width = Math.ceil(w * scale); canvas.height = Math.ceil(h * scale);
  canvas.style.cssText = `left:${-pad}px;top:${-pad}px;width:${canvas.width / scale}px;height:${canvas.height / scale}px`;
  g.scale(scale, scale); g.translate(pad, pad); g.lineJoin = 'round';
  g.font = `400 ${size}px "Ferrolith Worn"`; const up = g.measureText('H').fontBoundingBoxAscent;
  g.font = `900 ${size}px ${CLEAN}`;
  const outline = (width: number, dy: number, paint: (base: number) => string | CanvasGradient) => {
    g.lineWidth = width * 2;
    for (const {char, x, y} of all) { const base = y + up; g.strokeStyle = g.fillStyle = paint(base); g.strokeText(char, x, base + dy); g.fillText(char, x, base + dy); }
  };
  // From the back: a soft shadow and the dark side of the metal, the iron, then the dark bed the letters sit in.
  const side = Math.max(1, 2.2 * k);
  g.shadowColor = 'rgb(0 0 0/.75)'; g.shadowBlur = 6 * k * scale; g.shadowOffsetY = 2 * k * scale;
  outline(edge, side, () => '#0c0b09'); g.shadowColor = 'transparent';
  outline(edge, side / 2, () => '#0c0b09');
  outline(edge, 0, (base) => {
    const iron = g.createLinearGradient(0, base - size * (0.74 + WIDTH), 0, base + size * WIDTH);
    IRON.forEach(([at, color]) => iron.addColorStop(at, color)); return iron;
  });
  outline(Math.min(0.5, size * 0.006), 0, () => '#080706');
}

/** Puts the edge on every title in `selector` and redraws it when a title changes size. Returns the clean-up. */
export function ironEdge(selector: string) {
  let live = true; const made: HTMLCanvasElement[] = [];
  const watch = new ResizeObserver((seen) => { for (const {target} of seen) { const canvas = target.querySelector<HTMLCanvasElement>(':scope > .iron-edge'); if (canvas) draw(target as HTMLElement, canvas); } });
  Promise.all([document.fonts.load(`900 40px ${CLEAN}`, 'Ferrolith'), document.fonts.load('400 40px "Ferrolith Worn"', 'Ferrolith')]).then(([clean, worn]) => {
    if (!live || !clean.length || !worn.length) return;
    document.querySelectorAll<HTMLElement>(selector).forEach((title) => {
      const canvas = document.createElement('canvas'); canvas.className = 'iron-edge'; canvas.setAttribute('aria-hidden', 'true');
      title.append(canvas); made.push(canvas); watch.observe(title);
    });
  }).catch(() => {});
  return () => { live = false; watch.disconnect(); made.forEach((canvas) => canvas.remove()); };
}
