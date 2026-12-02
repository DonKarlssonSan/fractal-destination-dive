export type Vec3 = [number, number, number];

export type BulbVariant = {
  id: string;
  name: string;
  description: string;
  power: number;
  /** extra angle added to phi each iteration — twists the bulbs */
  phase: number;
  /** when set, iterate as a Julia bulb with this constant */
  julia?: Vec3;
  palette: Vec3;
  /** starting camera orbit: yaw, pitch (radians), distance */
  yaw: number;
  pitch: number;
  dist: number;
};

export const bulbVariants: BulbVariant[] = [
  { id: "classic", name: "Classic Bulb", description: "Power 8 — the original White & Nylander shape, ringed with cauliflower buds.", power: 8, phase: 0, palette: [0.0, 0.15, 0.3], yaw: 0.6, pitch: 0.45, dist: 2.6 },
  { id: "quad", name: "Quad Bloom", description: "Power 4 — fewer, fatter lobes that open like petals.", power: 4, phase: 0, palette: [0.8, 0.9, 0.3], yaw: 0.9, pitch: 0.3, dist: 2.6 },
  { id: "triad", name: "Triad Seed", description: "Power 3 — a lumpy, organic seed with deep folds.", power: 3, phase: 0, palette: [0.5, 0.2, 0.25], yaw: 2.2, pitch: 0.2, dist: 2.7 },
  { id: "coral", name: "Deep Coral", description: "Power 12 — dense spiky reefs packed onto every bulb.", power: 12, phase: 0, palette: [0.3, 0.45, 0.6], yaw: 0.3, pitch: 0.7, dist: 2.5 },
  { id: "twisted", name: "Twisted Shell", description: "Power 8 with a phase twist per iteration — the bulbs spiral into shells.", power: 8, phase: 0.9, palette: [0.95, 0.6, 0.1], yaw: 1.2, pitch: 0.5, dist: 2.6 },
  { id: "julia", name: "Julia Bulb", description: "A fixed constant instead of the position — a floating, alien Julia variant.", power: 8, phase: 0, julia: [0.35, 0.5, -0.3], palette: [0.6, 0.0, 0.8], yaw: 0.4, pitch: 0.3, dist: 2.4 },
];

export type Camera = { pos: Vec3; f: Vec3; r: Vec3; u: Vec3; /** tan of half the vertical field of view */ tan: number };

const norm = (v: Vec3): Vec3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function lookAlong(pos: Vec3, dir: Vec3, tan: number): Camera {
  const f = norm(dir);
  let r = cross(f, [0, 0, 1]);
  if (Math.hypot(...r) < 1e-9) r = cross(f, [0, 1, 0]);
  r = norm(r);
  return { pos, f, r, u: cross(r, f), tan };
}

export function initialCamera(v: BulbVariant): Camera {
  const pos: Vec3 = [v.dist * Math.cos(v.pitch) * Math.cos(v.yaw), v.dist * Math.cos(v.pitch) * Math.sin(v.yaw), v.dist * Math.sin(v.pitch)];
  return lookAlong(pos, [-pos[0], -pos[1], -pos[2]], 0.5);
}

export const ZOOM_STEP = 2;
/** Past this, float32 GPU math can't resolve pixel-sized detail and the surface turns to noise. */
export const MAX_ZOOM = 8192;

/** Deeper views need more fractal iterations for an accurate surface. */
export function iterationsForZoom(zoom: number): number {
  return Math.min(40, Math.round(12 + 2 * Math.log2(Math.max(1, zoom))));
}

/**
 * Re-aim the camera through a clicked pixel and zoom in one step.
 * px, py: click in canvas pixels from the top-left; w, h: canvas size.
 */
export function zoomAt(cam: Camera, px: number, py: number, w: number, h: number): Camera {
  const ux = (px - 0.5 * w) / (0.5 * h);
  const uy = (0.5 * h - py) / (0.5 * h);
  const d: Vec3 = [0, 1, 2].map((i) => cam.f[i]! + (ux * cam.r[i]! + uy * cam.u[i]!) * cam.tan) as Vec3;
  return lookAlong(cam.pos, d, Math.max(cam.tan / ZOOM_STEP, 0.5 / MAX_ZOOM));
}
