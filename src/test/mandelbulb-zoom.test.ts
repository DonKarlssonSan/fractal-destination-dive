import { describe, expect, it } from "vitest";
import { bulbVariants, initialCamera, MAX_ZOOM, zoomAt, ZOOM_STEP } from "@/lib/mandelbulb";

describe("mandelbulb click zoom", () => {
  const cam = initialCamera(bulbVariants[0]!);
  it("each click zooms in one step", () => {
    const once = zoomAt(cam, 400, 300, 800, 600);
    const twice = zoomAt(once, 400, 300, 800, 600);
    expect(once.tan).toBeCloseTo(cam.tan / ZOOM_STEP);
    expect(twice.tan).toBeCloseTo(cam.tan / ZOOM_STEP ** 2);
  });
  it("re-centers on the clicked point", () => {
    const z = zoomAt(cam, 700, 100, 800, 600);
    const ux = (700 - 400) / 300, uy = (300 - 100) / 300;
    const d = [0, 1, 2].map((i) => cam.f[i]! + (ux * cam.r[i]! + uy * cam.u[i]!) * cam.tan);
    const l = Math.hypot(...d);
    d.forEach((x, i) => expect(z.f[i]).toBeCloseTo(x / l));
  });
  it("clicking the center keeps the direction", () => {
    const z = zoomAt(cam, 400, 300, 800, 600);
    z.f.forEach((x, i) => expect(x).toBeCloseTo(cam.f[i]!));
  });
  it("stops at the maximum zoom", () => {
    let c = cam;
    for (let i = 0; i < 30; i++) c = zoomAt(c, 400, 300, 800, 600);
    expect(0.5 / c.tan).toBeCloseTo(MAX_ZOOM);
  });
});
