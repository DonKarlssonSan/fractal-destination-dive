import { useEffect, useState } from "react";
import { createNewtonRenderer } from "@/lib/newton-gl";
import { newtonIterations, type NewtonPoint } from "@/lib/newton";

/** One offscreen context for all Newton thumbnails; never one context per card. */
export function useNewtonThumbnails(points: NewtonPoint[], width = 560, height = 380) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width; canvas.height = height;
    let renderer: ReturnType<typeof createNewtonRenderer>;
    try { renderer = createNewtonRenderer(canvas, true); } catch { return; }
    if (!renderer) return;
    const r = renderer;
    let index = 0, disposed = false, raf = 0;
    const dispose = () => { if (!disposed) { disposed = true; r.dispose(true); } };
    const step = () => {
      const point = points[index];
      if (!point) { dispose(); return; }
      r.render({ ...point, x: point.thumbCenter[0], y: point.thumbCenter[1], scale: point.thumbScale, iter: newtonIterations(point.thumbScale) });
      const url = canvas.toDataURL("image/jpeg", 0.88);
      setUrls((old) => ({ ...old, [point.id]: url }));
      index++; raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); dispose(); };
  }, [points, width, height]);
  return urls;
}