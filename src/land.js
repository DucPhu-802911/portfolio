import days from './vnindex.json';

// The land of the VN-Index: each row is one year, each step up is STEP points.
export const W = 19;
const ROW = 1.75, LOW = 640, HIGH = 1930, TALL = 3.5, STEP = 38;
const years = {};
for (const [date, close] of days) (years[date.slice(0, 4)] ||= []).push([date, close]);
export const names = Object.keys(years), rows = names.map((y) => years[y]);
export const slots = Math.max(...rows.map((r) => r.length));
export const D = ROW * (rows.length - 1);

const smooth = rows.map((r) => Array.from({ length: slots }, (_, i) => {
  let sum = 0, n = 0;
  for (let k = -5; k <= 5; k++) { sum += r[Math.min(r.length - 1, Math.max(0, i + k))][1]; n++; }
  return sum / n;
}));
const sample = (r, x) => { const i = Math.min(slots - 1.001, Math.max(0, x)), a = Math.floor(i); return smooth[r][a] + (smooth[r][a + 1] - smooth[r][a]) * (i - a); };
/** Index points at a place: x in sessions, z in years, eased from one year to the next. */
export function points(x, z) {
  const c = Math.min(rows.length - 1, Math.max(0, z)), a = Math.min(rows.length - 2, Math.floor(c)), t = c - a, e = t * t * (3 - 2 * t);
  return sample(a, x) * (1 - e) + sample(a + 1, x) * e;
}
export const terrace = (p) => LOW + Math.floor((p - LOW) / STEP) * STEP;
export const toY = (p) => ((p - LOW) / (HIGH - LOW)) * TALL;
const toX = (i) => (i / (slots - 1) - 0.5) * W, toZ = (r) => D / 2 - r * ROW;

export const wave = (x, z) => Math.sin(x * 0.55 + z * 0.35) + Math.sin(z * 0.8 - x * 0.27 + 1.7) * 0.8 + Math.sin(x * 1.25 + z * 1.05 + 0.6) * 0.45;
export const ease = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
export { days, LOW, HIGH, TALL, STEP, ROW, toX, toZ };

// Where the hamlet stands: [x, z, turn, size]; people also bend; areca palms are [x, z, height, size].
export const HAMLET = {
  wide: { houses: [[-3.6, -1.9, 0.35, 1], [-2.1, -2.5, -0.15, 0.95], [-4.9, -2.7, 0.5, 0.9], [-0.6, -1.7, -0.4, 0.95]], hut: [3.5, -5.5, -0.35, 1.15], buffalo: [1.8, 0.35, 2.7, 0.75],
    areca: [[-4.4, -1.8, 1.9, 1], [-2.9, -2.9, 2.1, 1], [-1.4, -2.6, 1.8, 1], [0.2, -2.1, 2, 1]], bamboo: [[-5.9, -2.2, 1.1], [5.9, -2.6, 1.2], [6.5, -2.2, 1]],
    people: [[3.1, -0.3, -0.6, 0.62, 0.8], [3.8, -0.7, 0.5, 0.62, 0.9], [0.75, 0.9, 1.3, 0.62, 0]],
    roads: [[[-0.6, 6], [0.2, 3.6], [-0.9, 1.8], [-0.1, 0.2], [-1.6, -1], [-3.6, -1]], [[-0.1, 0.2], [1.3, -1.1], [2.4, -2.4], [1.9, -3.6], [2.9, -4.5], [3.4, -5]]], rice: [-9.5, 9.5, -5.2, 5.5], gap: 0.105 },
  tall: { houses: [[-1.6, -1.9, 0.35, 0.95], [0, -2.4, -0.2, 0.9]], hut: [2.1, -5.5, -0.35, 1.15], buffalo: [1.35, 0.7, 2.7, 0.75],
    areca: [[-2.4, -2.1, 1.9, 1], [-0.8, -2.8, 2.1, 1]], bamboo: [[2.9, -2.4, 1.1]], people: [[2.3, -0.1, -0.6, 0.62, 0.8], [0.45, 0.9, 1.3, 0.62, 0]],
    roads: [[[-0.8, 6], [0, 3.4], [-0.9, 1.8], [-0.2, 0.2], [-0.8, -1.1], [-1.6, -1.2]], [[-0.2, 0.2], [0.9, -1.2], [1.7, -2.6], [1.3, -3.7], [2, -5]]], rice: [-4.6, 5, -5.2, 7], gap: 0.115 },
};
