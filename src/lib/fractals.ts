export type ZoomPoint = {
  id: string;
  name: string;
  description: string;
  x: number;
  y: number;
  /** half-height of the view (complex units) where the zoom ends */
  endScale: number;
  /** scale used for the thumbnail snapshot */
  thumbScale: number;
  /** cosine palette phase offsets */
  palette: [number, number, number];
  /** Julia constant c; when set, the point is rendered as a Julia set */
  julia?: [number, number];
};

export const START_SCALE = 1.6;

export const mandelbrotPoints: ZoomPoint[] = [
  {
    id: "seahorse-valley",
    name: "Seahorse Valley",
    description:
      "The crevice between the main cardioid and the period-2 bulb, where curling seahorse tails spiral endlessly inward.",
    x: -0.743643887037151,
    y: 0.13182590420533,
    endScale: 2e-11,
    thumbScale: 0.004,
    palette: [0.0, 0.1, 0.2],
  },
  {
    id: "elephant-valley",
    name: "Elephant Valley",
    description:
      "On the right side of the cardioid, parades of trunked elephants march toward the cusp in ever-shrinking rows.",
    x: 0.28693186889504513,
    y: 0.014286693904085048,
    endScale: 2e-11,
    thumbScale: 0.006,
    palette: [0.8, 0.9, 0.3],
  },
  {
    id: "dendrite",
    name: "Dendrite Spark",
    description:
      "A Misiurewicz point near the top of the set: lightning-like branches that repeat themselves at every scale.",
    x: -0.10109636384562,
    y: 0.95628651080914,
    endScale: 5e-11,
    thumbScale: 0.002,
    palette: [0.55, 0.4, 0.25],
  },
  {
    id: "mini-mandelbrot",
    name: "Hidden Minibrot",
    description:
      "Deep on the western antenna sits a perfect tiny copy of the whole set, wrapped in its own filigree halo.",
    x: -1.768778833,
    y: -0.001738996,
    endScale: 2e-7,
    thumbScale: 0.0002,
    palette: [0.3, 0.2, 0.9],
  },
  {
    id: "double-spiral",
    name: "Double Spiral",
    description:
      "A classic twin spiral in the seahorse region, arms of lace coiling around a central eye.",
    x: -0.761574,
    y: -0.0847596,
    endScale: 1e-5,
    thumbScale: 0.003,
    palette: [0.1, 0.33, 0.67],
  },
  {
    id: "starburst-hub",
    name: "Starburst Hub",
    description:
      "A Misiurewicz point in the upper half of the set: the critical orbit snaps onto a repelling cycle, leaving snowflake hubs that repeat forever.",
    x: -0.56220262152303724,
    y: 0.64281714907277532,
    endScale: 2e-11,
    thumbScale: 0.006,
    palette: [0.85, 0.55, 0.15],
  },
];

export function iterationsForScale(scale: number): number {
  const depth = Math.max(0, Math.log2(START_SCALE / scale));
  return Math.min(4000, Math.round(160 + depth * 42));
}

/** Repelling fixed point of z² + c: always on the Julia set, and self-similar under zoom. */
export function repellingFixedPoint(cx: number, cy: number): [number, number] {
  // z = (1 + sqrt(1 - 4c)) / 2
  const ax = 1 - 4 * cx, ay = -4 * cy;
  const m = Math.hypot(ax, ay);
  let sx = Math.sqrt((m + ax) / 2);
  let sy = Math.sign(ay || 1) * Math.sqrt(Math.max(0, (m - ax) / 2));
  const a: [number, number] = [(1 + sx) / 2, sy / 2];
  const b: [number, number] = [(1 - sx) / 2, -sy / 2];
  return Math.hypot(...a) >= Math.hypot(...b) ? a : b;
}

function julia(id: string, name: string, description: string, c: [number, number], palette: [number, number, number], thumbScale = 0.08): ZoomPoint {
  const [x, y] = repellingFixedPoint(c[0], c[1]);
  return { id, name, description, x, y, endScale: 1e-9, thumbScale, palette, julia: c };
}

export const juliaPoints: ZoomPoint[] = [
  julia("douady-rabbit", "Douady's Rabbit", "c = −0.123 + 0.745i. Three-eared rabbits linked at their pinch points, nested forever.", [-0.123, 0.745], [0.6, 0.2, 0.1]),
  julia("dendrite", "Lightning Dendrite", "c = i. No interior at all: a single branching tree of lightning that never closes.", [0, 1], [0.15, 0.35, 0.55], 0.15),
  julia("siegel-disk", "Siegel Disk", "c = −0.391 − 0.587i. A golden-mean rotation carves a smooth eye ringed by turbulent lace.", [-0.390541, -0.586788], [0.0, 0.15, 0.3]),
  julia("galaxy-spiral", "Galaxy Spiral", "c = −0.7269 + 0.1889i. Spiral arms wind around each other like colliding galaxies.", [-0.7269, 0.1889], [0.8, 0.5, 0.2]),
  julia("dragon", "Dragon", "c = −0.8 + 0.156i. Coiled dragon bodies chain into ever-finer spirals.", [-0.8, 0.156], [0.35, 0.6, 0.9]),
  julia("fatou-dust", "Fatou Dust", "c = 0.285 + 0.01i. Just outside the Mandelbrot set, the shape shatters into swirling dust.", [0.285, 0.01], [0.5, 0.8, 0.95]),
];
