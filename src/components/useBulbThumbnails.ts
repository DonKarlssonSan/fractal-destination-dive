import { useEffect, useState } from "react";
import { createBulbRenderer } from "@/lib/mandelbulb-gl";
import { initialCamera, type BulbVariant } from "@/lib/mandelbulb";

/** Renders one still per variant with a single shared WebGL context. */
export function useBulbThumbnails(variants: BulbVariant[], w = 560, h = 380) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const r = createBulbRenderer(canvas, true);
    if (!r) return;
    let cancelled = false;
    let i = 0;
    const step = () => {
      const v = variants[i];
      if (cancelled || !v) return r.dispose(true);
      r.render(v, initialCamera(v));
      const url = canvas.toDataURL("image/jpeg", 0.88);
      setUrls((u) => ({ ...u, [v.id]: url }));
      i++;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return () => { cancelled = true; };
  }, [variants, w, h]);
  return urls;
}
