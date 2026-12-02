import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { iterationsForScale, mandelbrotPoints, START_SCALE } from "@/lib/fractals";
import { createRenderer } from "@/lib/mandelbrot-gl";

export const Route = createFileRoute("/mandelbrot/$pointId")({
  loader: ({ params }) => {
    const point = mandelbrotPoints.find((p) => p.id === params.pointId);
    if (!point) throw notFound();
    return { point };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.point.name} — Abyss` : "Zoom — Abyss" },
      { name: "description", content: loaderData?.point.description ?? "Mandelbrot zoom" },
      { property: "og:title", content: loaderData ? `${loaderData.point.name} — Abyss` : "Zoom — Abyss" },
      { property: "og:description", content: loaderData?.point.description ?? "Mandelbrot zoom" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Zoom,
  errorComponent: () => <p className="p-12">This zoom could not load.</p>,
  notFoundComponent: () => (
    <div className="p-12">
      Unknown location. <Link to="/mandelbrot" className="text-primary">Back</Link>
    </div>
  ),
});

const SPEED = 0.35; // e-folds per second

function Zoom() {
  const { point } = Route.useLoaderData();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [scale, setScale] = useState(START_SCALE);
  const [noGl, setNoGl] = useState(false);
  const state = useRef({ elapsed: 0, playing: true, restart: 0 });
  state.current.playing = playing;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const r = createRenderer(canvas);
    if (!r) return setNoGl(true);
    const total = Math.log(START_SCALE / point.endScale) / SPEED;
    let last = performance.now();
    let raf = 0;
    let lastDrawn = -1;
    // Adaptive resolution: deep zooms switch to slower emulated-double math and
    // more iterations, so lower the render resolution while animating to keep ~50fps.
    let quality = 1;
    let smoothDt = 1 / 60;
    let sharpDrawn = false;
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const s = state.current;
      if (s.playing) s.elapsed = Math.min(total, s.elapsed + dt);
      smoothDt = smoothDt * 0.9 + dt * 0.1;
      if (s.playing) {
        if (smoothDt > 1 / 40) quality = Math.max(0.35, quality * 0.97);
        else if (smoothDt < 1 / 55) quality = Math.min(1, quality * 1.01);
        sharpDrawn = false;
      }
      const sharp = !s.playing && !sharpDrawn;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * (s.playing ? quality : 1);
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      const resized = canvas.width !== w || canvas.height !== h;
      if (resized) { canvas.width = w; canvas.height = h; }
      if (resized || sharp || s.elapsed !== lastDrawn) {
        if (!s.playing) sharpDrawn = true;
        // ease in at the very start so the zoom doesn't jerk
        const t = s.elapsed < 1.5 ? (s.elapsed * s.elapsed) / 3 : s.elapsed - 0.75;
        const sc = Math.max(point.endScale, START_SCALE * Math.exp(-SPEED * t));
        const x0 = point.julia ? 0 : -0.5;
        const cx = x0 + (point.x - x0) * Math.min(1, s.elapsed / 3);
        const cy = point.y * Math.min(1, s.elapsed / 3);
        r.render({ x: s.elapsed >= 3 ? point.x : cx, y: s.elapsed >= 3 ? point.y : cy, scale: sc, iter: iterationsForScale(sc), palette: point.palette, julia: point.julia });
        lastDrawn = s.elapsed;
        setScale(sc);
        if (s.elapsed >= total) setPlaying(false);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); r.dispose(); };
  }, [point]);

  const restart = () => { state.current.elapsed = 0; setPlaying(true); };
  const magnification = START_SCALE / scale;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-background">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="fractal-canvas" />
      {noGl && <p className="absolute inset-0 grid place-items-center">Your browser does not support WebGL2.</p>}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between bg-linear-to-b from-background/80 to-transparent p-6">
        <div className="pointer-events-auto">
          <Link to="/mandelbrot" className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-primary">← All zooms</Link>
          <h1 className="mt-2 font-display text-3xl md:text-5xl">{point.name}</h1>
        </div>
        <div className="text-right font-mono text-xs text-muted-foreground">
          <p>re {point.x}</p>
          <p>im {point.y}</p>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-linear-to-t from-background/80 to-transparent p-6">
        <p className="font-mono text-sm">
          <span className="text-muted-foreground">zoom </span>
          <span className="text-primary">×{magnification < 1e4 ? magnification.toFixed(1) : magnification.toExponential(2)}</span>
        </p>
        <div className="flex gap-2">
          <button onClick={() => setPlaying((p) => !p)} className="rounded-full border border-border bg-card/70 px-5 py-2 text-sm backdrop-blur hover:border-primary">
            {playing ? "Pause" : "Play"}
          </button>
          <button onClick={restart} className="rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground hover:opacity-90">
            Restart
          </button>
        </div>
      </div>
    </main>
  );
}
