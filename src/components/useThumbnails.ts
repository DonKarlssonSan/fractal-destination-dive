import { useEffect, useState } from "react";
import { createRenderer } from "@/lib/mandelbrot-gl";
import { iterationsForScale, type ZoomPoint } from "@/lib/fractals";

/** Renders one still frame per point with a single shared WebGL context. */
export function useThumbnails(points: ZoomPoint[], w = 560, h = 380) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const r = createRenderer(canvas, true);
    if (!r) return;
    let cancelled = false;
    let i = 0;
    const step = () => {
      const p = points[i];
      if (cancelled || !p) return r.dispose(true);
      r.render({ x: p.x, y: p.y, scale: p.thumbScale, iter: iterationsForScale(p.thumbScale), palette: p.palette, julia: p.julia });
      const url = canvas.toDataURL("image/jpeg", 0.88);
      setUrls((u) => ({ ...u, [p.id]: url }));
      i++;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return () => {
      cancelled = true;
    };
  }, [points, w, h]);
  return urls;
}
