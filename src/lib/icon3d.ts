/**
 * The Ferrolith icon in 3D, built from the drawing itself.
 * Every gold line is traced off the artwork and given real thickness, then wrapped over a
 * dark, rounded body for each lifter. The front faces show the original pixels, so
 * head-on it is the drawing; turned, it has depth.
 */

// Three.js comes from the CDN through the import map in index.html, so the bundler never sees it and it carries no types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
let THREE: Any;

type Point = number[];
type Relief = {sample: (px: number, py: number) => number; inside: Float32Array; S: number; k: number};
type Materials = {front: Any; side: Any};
import {TAKEOFF, type Flight} from './ride';

export type Placement = {x: number; y: number; scale: number};

const N = 1254;                       // artwork size in pixels
const U = 1 / 100;                    // artwork pixels to scene units
const X = (x: number) => (x - 625) * U, Y = (y: number) => (608 - y) * U;

const WOMAN = [[395,405],[402,380],[430,362],[465,358],[500,372],[525,405],[528,440],[518,465],[532,500],[527,540],[520,590],[532,645],[560,682],[577,730],[575,780],[567,840],[562,890],[553,945],[528,1012],[543,1070],[540,1254],[262,1254],[288,1070],[305,1000],[325,930],[316,872],[290,893],[255,908],[236,903],[212,850],[187,790],[170,705],[172,665],[192,625],[202,590],[208,554],[269,554],[269,662],[240,668],[235,690],[208,702],[207,722],[230,772],[258,818],[272,800],[264,780],[264,750],[277,725],[312,702],[335,667],[370,640],[413,634],[412,610],[395,614],[370,621],[345,606],[332,583],[324,555],[318,605],[304,598],[291,560],[291,510],[312,455],[345,417]];
const MAN = [[640,405],[634,380],[650,312],[690,274],[750,258],[810,268],[853,297],[878,340],[882,385],[862,413],[840,402],[834,430],[818,447],[813,467],[795,485],[772,507],[738,500],[790,545],[830,550],[880,582],[903,625],[935,632],[963,655],[977,620],[974,560],[940,536],[905,518],[850,515],[847,447],[930,445],[965,433],[984,442],[998,480],[1013,550],[1030,592],[1053,650],[1066,690],[1056,760],[1048,790],[1010,801],[950,788],[880,763],[825,722],[803,790],[813,830],[833,880],[843,935],[873,1000],[893,1060],[925,1254],[542,1254],[547,1060],[580,980],[610,912],[602,872],[570,832],[552,700],[518,560],[530,517],[600,472],[648,422]];

const loadImage = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const canvas = (w: number, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** How far a body bulges toward the viewer at each point: round in the middle, flat at its outline. */
function relief(poly: Point[], max: number): Relief {
  const S = 314, k = S / N, c = canvas(S), g = c.getContext('2d', {willReadFrequently: true})!;
  g.fillStyle = '#fff'; g.beginPath(); poly.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * k, y * k)); g.closePath(); g.fill();
  const a = g.getImageData(0, 0, S, S).data, d = new Float32Array(S * S);
  for (let i = 0; i < d.length; i++) d[i] = a[i * 4 + 3] > 127 ? 1e4 : 0;
  const at = (x: number, y: number) => (x < 0 || x >= S || y < 0 ? 0 : y >= S ? 1e4 : d[y * S + x]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x; if (d[i]) d[i] = Math.min(d[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414); }
  for (let y = S - 1; y >= 0; y--) for (let x = S - 1; x >= 0; x--) { const i = y * S + x; if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414); }
  let h = d.map((v) => { const t = Math.min(v / 26, 1); return max * Math.sqrt(1 - (1 - t) * (1 - t)); });
  for (let n = 0; n < 14; n++) {
    const o = new Float32Array(h.length);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; o[i] = (h[i] * 2 + h[i - 1] + h[i + 1] + h[i - S] + h[i + S]) / 6; }
    h = o;
  }
  const sample = (px: number, py: number) => {
    const x = Math.max(0, Math.min(S - 2, px * k)), y = Math.max(0, Math.min(S - 2, py * k)), x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0 * S + x0;
    return (h[i] * (1 - fx) + h[i + 1] * fx) * (1 - fy) + (h[i + S] * (1 - fx) + h[i + S + 1] * fx) * fy;
  };
  return {sample, inside: d, S, k};
}

function bodyMesh(r: Relief, z: number, material: Any) {
  const {inside, S, k, sample} = r, id = new Int32Array(S * S).fill(-1), pos: number[] = [], idx: number[] = [];
  const v = (x: number, y: number) => { const i = y * S + x; if (id[i] < 0) { id[i] = pos.length / 3; pos.push(X(x / k), Y(y / k), z + sample(x / k, y / k)); } return id[i]; };
  const bottom = 1102 * k;
  for (let y = 0; y < S - 1 && y < bottom; y++) for (let x = 0; x < S - 1; x++) {
    const i = y * S + x; if (!inside[i] || !inside[i + 1] || !inside[i + S] || !inside[i + S + 1]) continue;
    const a = v(x, y), b = v(x + 1, y), c = v(x, y + 1), d = v(x + 1, y + 1); idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}

/** Outlines of everything brighter than `level` in a grayscale field (marching squares, bright side on the left). */
function trace(f: Float32Array, w: number, h: number, level: number) {
  const next = new Map<number, number>(), pts: Point[] = [], key = new Map<number, number>();
  const pt = (x0: number, y0: number, x1: number, y1: number) => {
    const k = (y0 * w + x0) * 2 + (y1 > y0 ? 1 : 0); let i = key.get(k);
    if (i === undefined) { const a = f[y0 * w + x0], b = f[y1 * w + x1], t = (level - a) / (b - a); i = pts.length; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]); key.set(k, i); }
    return i;
  };
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const i = y * w + x, c = (f[i] > level ? 1 : 0) | (f[i + 1] > level ? 2 : 0) | (f[i + w + 1] > level ? 4 : 0) | (f[i + w] > level ? 8 : 0);
    if (!c || c === 15) continue;
    const T = () => pt(x, y, x + 1, y), R = () => pt(x + 1, y, x + 1, y + 1), B = () => pt(x, y + 1, x + 1, y + 1), L = () => pt(x, y, x, y + 1);
    const s = (a: number, b: number) => next.set(a, b);
    switch (c) {
      case 1: s(L(), T()); break; case 2: s(T(), R()); break; case 3: s(L(), R()); break; case 4: s(R(), B()); break;
      case 5: s(L(), T()); s(R(), B()); break; case 6: s(T(), B()); break; case 7: s(L(), B()); break; case 8: s(B(), L()); break;
      case 9: s(B(), T()); break; case 10: s(T(), R()); s(B(), L()); break; case 11: s(B(), R()); break; case 12: s(R(), L()); break;
      case 13: s(R(), T()); break; case 14: s(T(), L()); break;
    }
  }
  const loops: Point[][] = [];
  while (next.size) {
    const start = next.keys().next().value as number; let at = start; const loop: Point[] = [];
    while (next.has(at)) { loop.push(pts[at]); const n = next.get(at)!; next.delete(at); at = n; }
    if (at === start && loop.length > 7) loops.push(loop);
  }
  return loops;
}

function simplify(p: Point[], tol: number) {
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const stack = [[0, p.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!; let m = 0, mi = -1; const [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, L = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) { const ex = p[i][0] - ax, ey = p[i][1] - ay, d = L < 1e-6 ? Math.hypot(ex, ey) : Math.abs(ex * dy - ey * dx) / L; if (d > m) { m = d; mi = i; } }
    if (m > tol) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
  }
  return p.filter((_, i) => keep[i]);
}
const area = (p: Point[]) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2; };
const within = ([x, y]: Point, p: Point[]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };

/** Every bright patch in a field: its outline and the holes in it. */
function patches(field: Float32Array) {
  const loops = trace(field, N, N, 0.4).map((l) => ({p: simplify(l, 0.45), a: 0})).filter((l) => l.p.length > 2);
  loops.forEach((l) => (l.a = area(l.p)));
  const big = loops.reduce((m, l) => (Math.abs(l.a) > Math.abs(m.a) ? l : m), loops[0]), sign = Math.sign(big.a);
  const outer = loops.filter((l) => Math.sign(l.a) === sign && Math.abs(l.a) > 9).sort((a, b) => Math.abs(a.a) - Math.abs(b.a)).map((l) => ({...l, holes: [] as Point[][]}));
  loops.filter((l) => Math.sign(l.a) === -sign && Math.abs(l.a) > 5).forEach((hole) => { const o = outer.find((q) => Math.abs(q.a) > Math.abs(hole.a) && within(hole.p[0], q.p)); if (o) o.holes.push(hole.p); });
  return outer;
}

/** The traced lines as solid strokes lying on top of a body. */
function strokes(field: Float32Array, r: Relief, z: number, depth: number, materials: Materials) {
  const outer = patches(field);
  const front = {pos: [] as number[], uv: [] as number[], idx: [] as number[]}, side = {pos: [] as number[], idx: [] as number[]};
  for (const o of outer) {
    const rings = [o.p, ...o.holes].map((q) => q.map(([x, y]) => new THREE.Vector2(x, y)));
    const all = rings.flat(), base = front.pos.length / 3;
    all.forEach((q: Any) => { front.pos.push(X(q.x), Y(q.y), z + r.sample(q.x, q.y) + depth); front.uv.push(q.x / N, 1 - q.y / N); });
    THREE.ShapeUtils.triangulateShape(rings[0], rings.slice(1)).forEach(([a, b, c]: number[]) => front.idx.push(base + a, base + b, base + c));
    rings.forEach((ring) => {
      const s = side.pos.length / 3, n = ring.length;
      ring.forEach((q: Any) => { const h = z + r.sample(q.x, q.y); side.pos.push(X(q.x), Y(q.y), h + depth, X(q.x), Y(q.y), h - 0.05); });
      for (let i = 0; i < n; i++) { const a = s + i * 2, b = s + ((i + 1) % n) * 2; side.idx.push(a, a + 1, b, b, a + 1, b + 1); }
    });
  }
  const make = (o: {pos: number[]; uv?: number[]; idx: number[]}, m: Any) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); if (o.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(o.uv, 2)); g.setIndex(o.idx); g.computeVertexNormals(); return new THREE.Mesh(g, m); };
  const out = new THREE.Group(); out.add(make(side, materials.side), make(front, materials.front)); return out;
}

/** A line of raised, cracked lettering in the site's title font, centered on artwork height `y` and shaded top to bottom. */
function lettering(text: string, y: number, size: number, shades: number[], side: Any) {
  const c = canvas(N), g = c.getContext('2d', {willReadFrequently: true})!;
  g.font = `400 ${size}px "Ferrolith Worn", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(text.toUpperCase(), 625, y);
  const a = g.getImageData(0, 0, N, N).data, field = new Float32Array(N * N);
  for (let i = 0; i < field.length; i++) field[i] = a[i * 4 + 3] / 255;
  const path = (p: Point[]) => p.map(([px, py]) => new THREE.Vector2(X(px), Y(py)));
  const shapes = patches(field).map((o) => { const s = new THREE.Shape(path(o.p)); s.holes = o.holes.map((h) => new THREE.Path(path(h))); return s; });
  const geo = new THREE.ExtrudeGeometry(shapes, {depth: 0.2, bevelEnabled: false}), p = geo.attributes.position, col = new Float32Array(p.count * 3);
  const [hi, mid, lo] = shades.map((h) => new THREE.Color(h)), top = Y(y - size * 0.36), tall = size * 0.72 * U;
  for (let i = 0; i < p.count; i++) { const t = Math.max(0, Math.min(1, (top - p.getY(i)) / tall)), k = t < 0.55 ? hi.clone().lerp(mid, t / 0.55) : mid.clone().lerp(lo, (t - 0.55) / 0.45); col.set([k.r, k.g, k.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(geo, [new THREE.MeshBasicMaterial({vertexColors: true}), side]);
}

function roundedRect(x0: number, y0: number, x1: number, y1: number, r: number) {
  const s = new THREE.Shape(), l = X(x0), t = Y(y0), R = X(x1), b = Y(y1), q = r * U;
  s.moveTo(l + q, t); s.lineTo(R - q, t); s.absarc(R - q, t - q, q, Math.PI / 2, 0, true); s.lineTo(R, b + q); s.absarc(R - q, b + q, q, 0, -Math.PI / 2, true);
  s.lineTo(l + q, b); s.absarc(l + q, b + q, q, -Math.PI / 2, -Math.PI, true); s.lineTo(l, t - q); s.absarc(l + q, t - q, q, Math.PI, Math.PI / 2, true); return s;
}
/** One camera-frame corner: x,y is its outer corner; sx,sy point inward. */
function bracket(x: number, y: number, sx: number, sy: number, lx: number, ly: number) {
  const w = 30, r = 48, s = new THREE.Shape(), P = (a: number, b: number) => [X(x + sx * a), Y(y + sy * b)];
  s.moveTo(...P(0, ly)); s.lineTo(...P(0, r)); s.quadraticCurveTo(...P(0, 0), ...P(r, 0)); s.lineTo(...P(lx, 0)); s.lineTo(...P(lx, w));
  s.lineTo(...P(r, w)); s.quadraticCurveTo(...P(w, w), ...P(w, r)); s.lineTo(...P(w, ly)); s.closePath(); return s;
}

/** A soft glow picture made by shrinking and enlarging, which works in every browser. */
function blurred(src: HTMLCanvasElement, steps: number[]) {
  let c = src;
  for (const s of steps) { const n = canvas(s), g = n.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, s, s); c = n; }
  return c;
}

/** Builds the icon inside `mount` and keeps drawing it. Resolves to a function that takes it down again. */
export async function mountIcon(mount: HTMLElement, {art, back, reduced, view, flight}: {art: string; back: readonly string[]; reduced: boolean; view: () => Placement; flight: Flight}): Promise<() => void> {
  const three = 'three';
  const [lib, img] = await Promise.all([import(/* @vite-ignore */ three), loadImage(art)]);
  THREE = lib;
  const src = canvas(N), g = src.getContext('2d', {willReadFrequently: true})!; g.drawImage(img, 0, 0, N, N);
  const px = g.getImageData(0, 0, N, N).data;
  const rw = relief(WOMAN, 0.62), rm = relief(MAN, 0.78);
  // Which lifter each pixel belongs to: hers if it is on or near her outline, otherwise his.
  const own = canvas(N), og = own.getContext('2d', {willReadFrequently: true})!;
  const path = (p: Point[]) => { og.beginPath(); p.forEach(([x, y], i) => og[i ? 'lineTo' : 'moveTo'](x, y)); og.closePath(); };
  og.lineJoin = 'round'; og.lineWidth = 34; og.fillStyle = og.strokeStyle = '#0f0'; path(MAN); og.fill(); og.stroke();
  og.lineWidth = 16; og.fillStyle = og.strokeStyle = '#f00'; path(WOMAN); og.fill(); og.stroke();
  og.lineWidth = 44; og.save(); og.beginPath(); og.rect(0, 0, 505, N); og.clip(); path(WOMAN); og.stroke(); og.restore();
  const who = og.getImageData(0, 0, N, N).data;
  const her = new Float32Array(N * N), his = new Float32Array(N * N);
  const lines = canvas(N), lg = lines.getContext('2d')!, li = lg.createImageData(N, N);
  for (let y = 0; y < 1101; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, j = i * 4; if (!who[j] && !who[j + 1]) continue;
    // The camera corners and the outer rim are modelled on their own.
    if ((x < 205 && y > 855) || (y > 996 && y < 1040 && x < 303) || (y > 1000 && x < 270) || (y > 1000 && x > 915)) continue;
    const v = Math.max(px[j], px[j + 1]) / 255; if (who[j] > 127) her[i] = v; else his[i] = v;
    if (v > 0.35) { li.data[j] = 255; li.data[j + 1] = 190; li.data[j + 2] = 20; li.data[j + 3] = 255 * v; }
  }
  lg.putImageData(li, 0, 0);

  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.75 : 2));
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'; mount.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), icon = new THREE.Group(); scene.add(icon);
  const tex = new THREE.Texture(src); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.needsUpdate = true;
  let gone = false;
  const materials = {
    front: new THREE.MeshBasicMaterial({map: tex, color: new THREE.Color(1.25, 1.2, 1.1), side: THREE.DoubleSide}),
    side: new THREE.MeshStandardMaterial({color: 0xc98a00, metalness: 0.75, roughness: 0.38, emissive: 0x7a4e00, emissiveIntensity: 0.55, side: THREE.DoubleSide}),
  };
  const bodyMat = new THREE.MeshStandardMaterial({color: 0x040403, metalness: 0.2, roughness: 0.55});
  const gold = new THREE.MeshStandardMaterial({color: 0xe0a800, emissive: 0xffd000, emissiveIntensity: 0.75, metalness: 0.4, roughness: 0.35});
  const goldSide = new THREE.MeshStandardMaterial({color: 0xb07c00, emissive: 0x6b4700, emissiveIntensity: 0.6, metalness: 0.8, roughness: 0.35});

  // Backing plate: black glass with light spilling in from the corners.
  const pc = canvas(512), pg = pc.getContext('2d')!; pg.fillStyle = '#070706'; pg.fillRect(0, 0, 512, 512);
  [[0, 0], [512, 0], [0, 512], [512, 512]].forEach(([x, y]) => { const q = pg.createRadialGradient(x, y, 40, x, y, 210); q.addColorStop(0, 'rgba(255,190,20,.55)'); q.addColorStop(0.45, 'rgba(255,170,0,.14)'); q.addColorStop(1, 'rgba(255,170,0,0)'); pg.fillStyle = q; pg.fillRect(0, 0, 512, 512); });
  const plateTex = new THREE.CanvasTexture(pc); plateTex.colorSpace = THREE.SRGBColorSpace;
  const plateGeo = new THREE.ExtrudeGeometry(roundedRect(80, 81, 1168, 1134, 226), {depth: 0.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 40});
  { const p = plateGeo.attributes.position, uv = plateGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - X(76)) / (X(1172) - X(76)), (p.getY(i) - Y(1138)) / (Y(77) - Y(1138))); }
  const plate = new THREE.Mesh(plateGeo, [new THREE.MeshBasicMaterial({map: plateTex}), new THREE.MeshStandardMaterial({color: 0x17130a, metalness: 0.9, roughness: 0.35})]);
  plate.position.z = -1.35; icon.add(plate);

  // The glowing rim: bright at the corners, thin and dim along the straight edges, as drawn.
  const rimPts = roundedRect(76, 77, 1172, 1138, 230).getSpacedPoints(420).map((p: Any) => new THREE.Vector3(p.x, p.y, 0));
  rimPts.pop(); const curve = new THREE.CatmullRomCurve3(rimPts, true);
  const rim = new THREE.TubeGeometry(curve, 640, 0.05, 10, true), rp = rim.attributes.position, col = new Float32Array(rp.count * 3);
  for (let i = 0; i < rp.count; i++) { const cx = Math.abs(rp.getX(i)) / 5.48, cy = Math.abs(rp.getY(i)) / 5.3, t = Math.pow(Math.max(0, Math.min(1, (cx * cy - 0.12) / 0.55)), 0.8), b = 0.22 + t * 1.15; col.set([b, b * 0.6, b * 0.03], i * 3); }
  rim.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const rimMesh = new THREE.Mesh(rim, new THREE.MeshBasicMaterial({vertexColors: true})); rimMesh.position.z = -0.78; icon.add(rimMesh);

  // The other side: the same rim and camera corners, with the title between them.
  const rear = new THREE.Group(); rear.rotation.y = Math.PI; rear.position.z = -1.39; icon.add(rear);
  rear.add(new THREE.Mesh(rim, rimMesh.material));
  const steelSide = new THREE.MeshStandardMaterial({color: 0x6f6b64, metalness: 0.8, roughness: 0.4});
  document.fonts.load('400 200px "Ferrolith Worn"', back.join(' ')).catch(() => []).then(() => {
    if (gone) return;
    rear.add(lettering(back[0], 520, 186, [0xffffff, 0xd9d4c8, 0x8f8a80], steelSide), lettering(back[1], 700, 148, [0xfff3a0, 0xffd60a, 0xb98c00], goldSide));
  });

  [[174, 179, 1, 1, 188, 174], [1080, 179, -1, 1, 187, 174], [167, 1033, 1, -1, 185, 171], [1081, 1033, -1, -1, 179, 171]].forEach((b) => {
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(bracket(b[0], b[1], b[2], b[3], b[4], b[5]), {depth: 0.3, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 16}), [gold, goldSide]);
    m.position.z = -0.62; icon.add(m);
    const twin = m.clone(); twin.position.z = 0; rear.add(twin);
  });

  // Him behind, her in front.
  const zHim = -0.35, zHer = 0.3;
  icon.add(bodyMesh(rm, zHim, bodyMat), bodyMesh(rw, zHer, bodyMat), strokes(his, rm, zHim, 0.13, materials), strokes(her, rw, zHer, 0.13, materials));

  // Light spilling off the lines onto the plate behind them.
  const glows: [Any, number][] = [];
  const glow = (steps: number[], opacity: number, z: number) => {
    const t = new THREE.CanvasTexture(blurred(lines, steps)); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(N * U, N * U), new THREE.MeshBasicMaterial({map: t, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false}));
    m.position.set(X(627), Y(627), z); glows.push([m.material, opacity]); icon.add(m);
  };
  glow([627, 313, 156, 78, 156, 313], 0.75, -0.72); glow([313, 156, 78, 39, 20, 39, 78, 156], 0.6, -0.7);

  // The two camera flashes.
  const fc = canvas(128), fg = fc.getContext('2d')!, fq = fg.createRadialGradient(64, 64, 0, 64, 64, 64); fq.addColorStop(0, 'rgba(255,250,220,1)'); fq.addColorStop(0.12, 'rgba(255,220,90,.75)'); fq.addColorStop(0.4, 'rgba(255,180,0,.16)'); fq.addColorStop(1, 'rgba(255,180,0,0)'); fg.fillStyle = fq; fg.fillRect(0, 0, 128, 128);
  const flashTex = new THREE.CanvasTexture(fc), flashes = [[215, 549, zHer + 0.3], [977, 434, zHim + 0.35]].map(([x, y, z]) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: flashTex, blending: THREE.AdditiveBlending, depthWrite: false})); s.position.set(X(x), Y(y), z); icon.add(s); return s; });

  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  [[0xffc230, 2.2, -9, 5, 2.5], [0xffb000, 2.2, 9, 3, 2], [0xfff0c0, 0.5, 1, 6, 9]].forEach(([c, i, x, y, z]: number[]) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); });

  // The middle of his phone's screen.
  const PHONE = {x: X(889.5), y: Y(481)};
  const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 100);
  let yaw = -0.5, pitch = 0.05, want = {yaw: 0, pitch: 0}, hover = {x: 0, y: 0}, touched = -1e9, held = false, active = true, raf = 0, before = 0, w = 1, h = 1;
  const resize = () => { w = mount.clientWidth || 1; h = mount.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const sizes = new ResizeObserver(resize); sizes.observe(mount); resize();
  // Only draw while the icon is on screen.
  const sight = new IntersectionObserver(([e]) => (active = e.isIntersecting)); sight.observe(mount);
  const off = new AbortController(), on = {signal: off.signal};
  if (!reduced && matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { hover = {x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5}; }, {passive: true, signal: off.signal});
  mount.addEventListener('pointerdown', (e) => {
    let x = e.clientX, y = e.clientY, far = 0;
    // One drag across the icon is a full turn, whatever its size on screen. Captured, so it keeps turning past the page's edge.
    const speed = Math.max(0.008, (Math.PI * 2) / (0.88 * view().scale * Math.min(w, h)));
    held = true; try { mount.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
    const move = (v: PointerEvent) => { if (flight.e > TAKEOFF) return; touched = performance.now(); far += Math.abs(v.clientX - x) + Math.abs(v.clientY - y); want.yaw += (v.clientX - x) * speed; want.pitch = Math.max(-0.3, Math.min(0.3, want.pitch + (v.clientY - y) * 0.004)); x = v.clientX; y = v.clientY; };
    const up = (v: PointerEvent) => {
      held = false; touched = performance.now(); if (flight.e > TAKEOFF) return finish();
      // A tap or click, rather than a drag, flips it over.
      if (v.type === 'pointerup' && far < 6) { want.yaw = (Math.round(want.yaw / Math.PI) + 1) * Math.PI; want.pitch = 0; }
      // Let go near the back, it settles facing you, so the words can be read.
      else if (Math.cos(want.yaw) < -0.35) { want.yaw = Math.round((want.yaw - Math.PI) / (Math.PI * 2)) * Math.PI * 2 + Math.PI; want.pitch = 0; }
      finish();
    };
    const finish = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointermove', move, on); addEventListener('pointerup', up, on); addEventListener('pointercancel', up, on);
  }, on);
  mount.addEventListener('keydown', (e) => { const steps: Record<string, number[]> = {ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1]}, d = steps[e.key]; if (!d || flight.e > TAKEOFF) return; e.preventDefault(); touched = performance.now(); want.yaw += d[0] * 2; want.pitch = Math.max(-0.3, Math.min(0.3, want.pitch + d[1])); }, on);
  const tick = (t: number) => {
    raf = requestAnimationFrame(tick); const f = Math.min(4, (t - before) / 16.7); before = t;
    // Out of sight, it goes back to facing you.
    if (flight.covered) { want = {yaw: 0, pitch: 0}; yaw = pitch = flight.away = 0; }
    if (!active || flight.covered) return;
    // Left alone, it comes back to the front the short way round. The back stays up longer, so it can be read.
    const flying = flight.e > TAKEOFF, turns = Math.round((flying ? yaw : want.yaw) / (Math.PI * 2)) * Math.PI * 2, idle = flying || !held && performance.now() - touched > (Math.cos(want.yaw) < 0 ? 7000 : 3500);
    if (idle) { want.yaw -= turns; yaw -= turns; const back = (flying ? 0.86 : 0.97) ** f; want.yaw *= back; want.pitch *= back; }
    const sway = reduced || !idle ? 0 : Math.sin(t / 2300) * 0.3, v = view(), k = reduced ? 1 : 1 - (flying ? 0.88 : 0.93) ** f;
    // On the way into his phone (lib/ride.ts) it turns to face you and stops swaying.
    const e = flight.e, calm = 1 - Math.min(1, e * 2.2), ty = (want.yaw + sway + hover.x * 0.35) * calm, tp = (want.pitch + hover.y * 0.14) * calm;
    if (e > 0.5) { yaw = ty; pitch = tp; }
    yaw += (ty - yaw) * k; pitch += (tp - pitch) * k; icon.rotation.set(pitch, yaw, 0);
    flight.away = Math.abs(yaw - Math.round(yaw / (Math.PI * 2)) * Math.PI * 2);
    const fit = 6.6 / Math.tan((camera.fov * Math.PI) / 360) / Math.min(1, camera.aspect) / v.scale;
    // The distance shrinks by the same share each step, so the flight feels even, and his screen slides to the middle.
    const d = fit * Math.pow(0.8 / fit, e), across = 1 - ((1 - e) * d) / fit; camera.position.set(PHONE.x * across, PHONE.y * across, d);
    camera.setViewOffset(w, h, -v.x * w * (1 - e), -v.y * h * (1 - e), w, h);
    // Up close their glow would show the stepped edges of the bodies, so it goes out on the way in.
    glows.forEach(([m, o]) => { m.opacity = o * (1 - Math.min(1, e * 2.4)); });
    flashes.forEach((s: Any, i: number) => { const p = reduced ? 1 : 0.8 + 0.35 * Math.sin(t / 420 + i * 2.1); s.scale.setScalar(1.25 * p); });
    renderer.render(scene, camera);
    const spot = (x: number, y: number) => { const q = new THREE.Vector3(X(x), Y(y), 0).applyMatrix4(icon.matrixWorld).project(camera); return [((q.x + 1) / 2) * w, ((1 - q.y) / 2) * h]; }, [left, top] = spot(847, 447), [right, foot] = spot(932, 515);
    flight.rect = [Math.min(left, right), top, Math.abs(right - left), foot - top];
  };
  raf = requestAnimationFrame(tick);
  return () => {
    gone = true; cancelAnimationFrame(raf); off.abort(); sizes.disconnect(); sight.disconnect();
    scene.traverse((o: Any) => {
      o.geometry?.dispose();
      [o.material ?? []].flat().forEach((m: Any) => { m.map?.dispose(); m.dispose(); });
    });
    renderer.dispose(); renderer.domElement.remove();
  };
}
