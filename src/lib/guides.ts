/** The app's own guide pictures (ExerciseArt.swift), point for point, and its calculators (OneRepMax.swift). */
type P = [number, number];
type Pose = {shoulder: P; hip: P; hand: P; foot: P};
export type Move = {start: Pose; end: Pose; on: 'hand' | 'shoulder'; props?: [P, P][]};

export const moves: Record<string, Move> = {
  squat: {on: 'shoulder', start: {shoulder: [50, 27], hip: [48, 56], hand: [44, 32], foot: [50, 95]}, end: {shoulder: [51, 50], hip: [36, 75], hand: [46, 55], foot: [50, 95]}},
  bench: {on: 'hand', props: [[[22, 77], [66, 77]], [[30, 77], [30, 95]], [[60, 77], [60, 95]]], start: {shoulder: [34, 69], hip: [62, 70], hand: [38, 58], foot: [82, 95]}, end: {shoulder: [34, 69], hip: [62, 70], hand: [35, 39], foot: [82, 95]}},
  deadlift: {on: 'hand', start: {shoulder: [61, 54], hip: [37, 70], hand: [58, 84], foot: [52, 95]}, end: {shoulder: [49, 27], hip: [49, 56], hand: [53, 57], foot: [50, 95]}},
};

/** The elbow or knee between two ends. */
export function joint(a: P, b: P, length: number, side: number): P {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(Math.hypot(dx, dy), 0.01), out = Math.sqrt(Math.max(length * length - (d * d) / 4, 0)) * side;
  return [(a[0] + b[0]) / 2 - (dy / d) * out, (a[1] + b[1]) / 2 + (dx / d) * out];
}

const smooth = (p: P[]) => {
  const at = (i: number) => p[(i + p.length) % p.length];
  return `M${at(0)}${p.map((b, i) => { const a = at(i - 1), c = at(i + 1), d = at(i + 2); return `C${b[0] + (c[0] - a[0]) / 7} ${b[1] + (c[1] - a[1]) / 7} ${c[0] - (d[0] - b[0]) / 7} ${c[1] - (d[1] - b[1]) / 7} ${c}`; }).join('')}Z`;
};
const shapes = (all: Record<string, P[]>) => Object.entries(all).map(([name, p]) => ({name, d: smooth(p)}));

export const outline = smooth([[50, 18], [54, 22], [55, 29], [66, 33], [74, 38], [77, 48], [79, 62], [83, 78], [86, 92], [87, 100], [82, 103], [79, 95], [74, 80], [69, 66], [67, 56], [66, 68], [64, 80], [66, 90], [70, 104], [69, 122], [66, 142], [68, 158], [65, 176], [63, 188], [68, 195], [56, 195], [56, 186], [55, 166], [54, 150], [53, 130], [51, 108], [50, 104]]);
const forearms: P[] = [[75, 70], [80, 72], [84, 88], [82, 95], [77, 83]];
/** The body from the front and from the back. */
export const body = [
  shapes({
    traps: [[52, 27], [55, 30], [62, 33], [52, 35]], chest: [[51, 38], [60, 36], [67, 42], [66, 50], [60, 55], [51, 53]], frontDelt: [[63, 34], [70, 37], [73, 45], [68, 44]], sideDelt: [[71, 37], [76, 43], [77, 52], [74, 48]],
    biceps: [[69, 50], [75, 52], [77, 62], [74, 68], [70, 60]], forearms, abs: [[51, 57], [57, 58], [58, 80], [55, 92], [51, 97]], obliques: [[59, 58], [65, 56], [64, 70], [63, 82], [60, 88]],
    adductors: [[51, 106], [54, 108], [56, 122], [54, 130]], quads: [[56, 104], [61, 100], [68, 105], [67, 122], [63, 141], [58, 138], [56, 120]], calves: [[61, 150], [66, 158], [63, 176], [59, 168]],
  }),
  shapes({
    traps: [[51, 24], [55, 30], [64, 34], [57, 42], [51, 56]], rearDelt: [[65, 34], [72, 37], [75, 46], [67, 44]], upperBack: [[58, 43], [66, 46], [66, 53], [58, 56], [53, 57]], lats: [[66, 55], [65, 66], [62, 77], [54, 82], [52, 62], [59, 58]],
    lowerBack: [[51, 72], [53, 84], [61, 80], [62, 90], [51, 95]], triceps: [[70, 48], [76, 50], [78, 63], [74, 67], [70, 58]], forearms, glutes: [[51, 97], [61, 93], [69, 102], [67, 112], [52, 113]],
    hamstrings: [[54, 116], [68, 115], [66, 130], [63, 143], [57, 143], [54, 128]], calves: [[56, 150], [64, 148], [67, 158], [63, 174], [57, 168]],
  }),
];

/** Average of the Epley and Brzycki formulas, as in the app. */
export const oneRepMax = (weight: number, reps: number) => (reps <= 1 ? weight : reps > 10 ? weight * (1 + reps / 30) : (weight * (1 + reps / 30) + (weight * 36) / (37 - reps)) / 2);
/** The plates on each side of a 45 lb bar. */
export function platesFor(total: number): number[] {
  const used: number[] = []; let left = (total - 45) / 2;
  for (const p of [45, 35, 25, 10, 5, 2.5]) while (left >= p - 1e-9) { used.push(p); left -= p; }
  return used;
}
