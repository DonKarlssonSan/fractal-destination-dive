import { describe, expect, it } from "vitest";
import { newtonColorThemes, newtonPoints, newtonStep, type Complex } from "@/lib/newton";

describe("Newton destinations", () => {
  it.each([3, 4, 5, 6, 7, 8])("assigns exactly %i distinct base colors to its roots", (degree) => {
    const colors = newtonColorThemes[degree];
    expect(colors).toHaveLength(degree);
    expect(new Set(colors).size).toBe(degree);
  });
  it("provides exactly six distinct zoom destinations", () => {
    expect(newtonPoints).toHaveLength(6);
    expect(new Set(newtonPoints.map((p) => p.id)).size).toBe(6);
  });

  for (const point of newtonPoints) {
    it(`${point.id} targets a repelling boundary cycle rather than a root interior`, () => {
      const start: Complex = [point.x, point.y];
      const next = newtonStep(start, point.degree);
      const back = newtonStep(next, point.degree);
      expect(Math.hypot(back[0] - point.x, back[1] - point.y)).toBeLessThan(2e-13);
      expect(Math.hypot(next[0] - point.x, next[1] - point.y)).toBeGreaterThan(0.1);
      const eps = 1e-6;
      const plus = newtonStep(newtonStep([point.x + eps, point.y], point.degree), point.degree);
      const minus = newtonStep(newtonStep([point.x - eps, point.y], point.degree), point.degree);
      const multiplier = Math.hypot(plus[0] - minus[0], plus[1] - minus[1]) / (2 * eps);
      expect(multiplier).toBeGreaterThan(1);
    });
  }
});