import { mandelbrotPoints, juliaPoints } from "./fractals";
import { bulbVariants } from "./mandelbulb";
import { newtonPoints } from "./newton";

/** Enumerate concrete URLs: Pages has no server to resolve dynamic routes. */
function familyPaths(family: string, points: readonly { id: string }[]): string[] {
  return [`/${family}`, ...points.map((point) => `/${family}/${point.id}`)];
}

export const staticPagePaths = [
  "/",
  ...familyPaths("mandelbrot", mandelbrotPoints),
  ...familyPaths("julia", juliaPoints),
  ...familyPaths("mandelbulb", bulbVariants),
  ...familyPaths("newton", newtonPoints),
];

export function pagesBasePath(path = "/"): string {
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}/` : "/";
}