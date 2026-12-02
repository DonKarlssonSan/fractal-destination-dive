import type { ZoomPoint } from "./fractals";

export type NewtonPoint = ZoomPoint & { degree: number; thumbCenter: readonly [number, number] };
/** Semantic CSS tokens in root order; boundary shading changes brightness only. */
export const newtonColorThemes: Record<number, readonly string[]> = {
  3: ["lime", "pink", "cyan"],
  4: ["coral", "yellow", "violet", "turquoise"],
  5: ["pink", "cobalt", "mint", "peach", "violet"],
  6: ["cyan", "fuchsia", "yellow", "cobalt", "tangerine", "mint"],
  7: ["lime", "violet", "coral", "cyan", "yellow", "cobalt", "pink"],
  8: ["pink", "mint", "tangerine", "cobalt", "yellow", "violet", "cyan", "coral"],
};
export type Complex = readonly [number, number];

/** Newton's method for z^degree − 1, used to verify the curated boundary cycles. */
export function newtonStep([x, y]: Complex, degree: number): [number, number] {
  const norm = x * x + y * y;
  if (norm === 0) return [NaN, NaN];
  const rx = x / norm, ry = -y / norm;
  let px = 1, py = 0;
  for (let i = 0; i < degree - 1; i++) {
    const nx = px * rx - py * ry;
    py = px * ry + py * rx;
    px = nx;
  }
  return [((degree - 1) * x + px) / degree, ((degree - 1) * y + py) / degree];
}

/** Six standard roots-of-unity Newton fractals. Targets are repelling 2-cycles,
 * not arbitrarily chosen pixels: N(N(z)) = z and |(N²)'(z)| > 1.
 * Solve ((d−1)w+1)^(d−1)((d−1)−(2d−1)w)+d^d w^(d−1)=0,
 * discard w=1, then take z=w^(1/d). Descriptive names are not historical place names. */
export const newtonPoints: NewtonPoint[] = [
  { id: "cubic-trinity", name: "Cubic Trinity", degree: 3, x: 0.5386086725079711, y: 0.41720448374925123,
    description: "z³ − 1. The classic three-root Newton fractal: interlocking basins meet in chains of tiny, repeating islands.",
    thumbCenter: [0, 0], thumbScale: 0.9, endScale: 1.6e-10, palette: [0.0, 0.33, 0.67] },
  { id: "quartic-cross", name: "Quartic Cross", degree: 4, x: 0.693631908381303, y: 0.3102016197006999,
    description: "z⁴ − 1. Four roots form a cross; the zoom follows a repeating junction where their colored basins intertwine.",
    thumbCenter: [0.02, 0.035], thumbScale: 0.1, endScale: 1.6e-10, palette: [0.15, 0.5, 0.85] },
  { id: "quintic-star", name: "Quintic Star", degree: 5, x: 0.7700659611868377, y: 0.24578000151698137,
    description: "z⁵ − 1. A five-root star with feathered borders and nested islands along a self-repeating boundary.",
    thumbCenter: [0.7700659611868377, -0.24578000151698137], thumbScale: 0.12, endScale: 1.6e-10, palette: [0.6, 0.1, 0.3] },
  { id: "sextic-snowflake", name: "Sextic Snowflake", degree: 6, x: 0.8158288469956193, y: 0.2032727261772287,
    description: "z⁶ − 1. Sixfold symmetry gives way to intricate branching seams, with new miniature basins at every depth.",
    thumbCenter: [0.03, -0.04], thumbScale: 0.72, endScale: 1.6e-10, palette: [0.2, 0.4, 0.8] },
  { id: "septic-crown", name: "Septic Crown", degree: 7, x: 0.846349033873052, y: 0.17322195500369586,
    description: "z⁷ − 1. Seven roots surround a delicate crown of basin boundaries; the zoom traces one endlessly repeating seam.",
    thumbCenter: [0.846349033873052, 0.17322195500369586], thumbScale: 0.3, endScale: 1.6e-10, palette: [0.8, 0.55, 0.15] },
  { id: "octic-rosette", name: "Octic Rosette", degree: 8, x: 0.868170856783659, y: 0.15088004373345656,
    description: "z⁸ − 1. Eight roots weave a rosette of colored petals, with fine filigree hidden between neighboring basins.",
    thumbCenter: [0.868170856783659, -0.15088004373345656], thumbScale: 0.025, endScale: 1.6e-10, palette: [0.4, 0.7, 0.0] },
];

export function newtonIterations(scale: number): number {
  return Math.min(256, 96 + Math.ceil(Math.max(0, Math.log2(1.6 / scale))) * 4);
}