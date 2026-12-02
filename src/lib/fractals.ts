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
];

export function iterationsForScale(scale: number): number {
  const depth = Math.max(0, Math.log2(START_SCALE / scale));
  return Math.min(4000, Math.round(160 + depth * 42));
}
