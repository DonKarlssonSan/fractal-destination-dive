import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { newtonIterations, newtonPoints } from "@/lib/newton";
import { createNewtonRenderer } from "@/lib/newton-gl";
import { START_SCALE } from "@/lib/fractals";

export const Route = createFileRoute("/newton/$pointId")({
  loader: ({ params }) => {
    const point = newtonPoints.find((p) => p.id === params.pointId);
    if (!point) throw notFound();
    return { point };
  },
  head: ({ loaderData }) => ({ meta: [
    { title: loaderData ? `${loaderData.point.name} · Newton — Abyss` : "Newton zoom — Abyss" },
    { name: "description", content: loaderData?.point.description ?? "Explore Newton fractal basin boundaries." },
    { property: "og:title", content: loaderData ? `${loaderData.point.name} · Newton — Abyss` : "Newton zoom — Abyss" },
    { property: "og:description", content: loaderData?.point.description ?? "Explore Newton fractal basin boundaries." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: NewtonZoom,
  errorComponent: () => <p className="p-12">This zoom could not load. <Link to="/newton" className="text-primary">All Newton zooms</Link></p>,
  notFoundComponent: () => <p className="p-12">Unknown location. <Link to="/newton" className="text-primary">All Newton zooms</Link></p>,
});

const SPEED = 0.35;

function NewtonZoom() {
  const { point } = Route.useLoaderData();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [scale, setScale] = useState(START_SCALE);
  const [unavailable, setUnavailable] = useState(false);
  const state = useRef({ elapsed: 0, playing: true });
  state.current.playing = playing;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: ReturnType<typeof createNewtonRenderer>;
    try { renderer = createNewtonRenderer(canvas); } catch { setUnavailable(true); return; }
    if (!renderer) { setUnavailable(true); return; }
    const r = renderer;
    state.current.elapsed = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      state.current.playing = false; setPlaying(false);
    }
    const total = Math.log(START_SCALE / point.endScale) / SPEED + 0.75;
    let last = performance.now(), raf = 0, lastDrawn = -1, quality = 0.6;
    let smoothDt = 1 / 60, sharpDrawn = false, lastLabel = 0;
    const frame = (now: number) => {
      const rawDt = (now - last) / 1000; last = now;
      const s = state.current;
      if (s.playing) s.elapsed = Math.min(total, s.elapsed + Math.min(rawDt, 0.1));
      smoothDt = smoothDt * 0.9 + Math.min(rawDt, 1) * 0.1;
      if (s.playing) {
        if (smoothDt > 1 / 40) quality = Math.max(0.25, quality * 0.95);
        else if (smoothDt < 1 / 55) quality = Math.min(1, quality * 1.01);
        sharpDrawn = false;
      }
      const sharp = !s.playing && !sharpDrawn;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * (s.playing ? quality : 1);
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      const resized = canvas.width !== width || canvas.height !== height;
      if (resized) { canvas.width = width; canvas.height = height; }
      if (resized || sharp || s.elapsed !== lastDrawn) {
        if (!s.playing) sharpDrawn = true;
        const t = s.elapsed < 1.5 ? s.elapsed * s.elapsed / 3 : s.elapsed - 0.75;
        const sc = s.elapsed >= total ? point.endScale : Math.max(point.endScale, START_SCALE * Math.exp(-SPEED * t));
        const approach = Math.min(1, s.elapsed / 3);
        r.render({ ...point, x: point.x * approach, y: point.y * approach, scale: sc, iter: newtonIterations(sc) });
        lastDrawn = s.elapsed;
        if (now - lastLabel > 200 || sharp || s.elapsed >= total) { setScale(sc); lastLabel = now; }
        if (s.elapsed >= total && s.playing) { s.playing = false; setPlaying(false); }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); r.dispose(); };
  }, [point]);

  const restart = () => { state.current.elapsed = 0; setScale(START_SCALE); setPlaying(true); };
  const magnification = START_SCALE / scale;
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-background">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="fractal-canvas" aria-label={`${point.name} Newton fractal animation`} />
      {unavailable && <p role="alert" className="absolute inset-0 grid place-items-center px-6 text-center">Newton rendering is unavailable. Try a browser with WebGL2 and hardware acceleration enabled.</p>}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 bg-linear-to-b from-background/80 to-transparent p-6">
        <div className="pointer-events-auto min-w-0">
          <Link to="/newton" className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-primary">← All zooms</Link>
          <h1 className="mt-2 font-display text-3xl md:text-5xl">{point.name}</h1>
        </div>
        <div className="hidden shrink-0 text-right font-mono text-xs text-muted-foreground sm:block"><p>re {point.x}</p><p>im {point.y}</p></div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-4 bg-linear-to-t from-background/80 to-transparent p-6">
        <p className="font-mono text-sm"><span className="text-muted-foreground">zoom </span><span className="text-primary" data-testid="magnification">×{magnification < 1e4 ? magnification.toFixed(1) : magnification.toExponential(2)}</span></p>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full border-border bg-card/70 backdrop-blur" disabled={unavailable} onClick={() => setPlaying((p) => !p)} title={playing ? "Pause zoom" : "Play zoom"}>
            {playing ? <Pause /> : <Play />}{playing ? "Pause" : "Play"}
          </Button>
          <Button className="rounded-full" disabled={unavailable} onClick={restart} title="Restart zoom"><RotateCcw />Restart</Button>
        </div>
      </div>
    </main>
  );
}