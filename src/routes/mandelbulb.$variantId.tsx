import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { bulbVariants, initialCamera, MAX_ZOOM, zoomAt, type Camera } from "@/lib/mandelbulb";
import { createBulbRenderer } from "@/lib/mandelbulb-gl";

export const Route = createFileRoute("/mandelbulb/$variantId")({
  loader: ({ params }) => {
    const variant = bulbVariants.find((v) => v.id === params.variantId);
    if (!variant) throw notFound();
    return { variant };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.variant.name} — Abyss` : "Mandelbulb — Abyss" },
      { name: "description", content: loaderData?.variant.description ?? "Mandelbulb explorer" },
      { property: "og:title", content: loaderData ? `${loaderData.variant.name} — Abyss` : "Mandelbulb — Abyss" },
      { property: "og:description", content: loaderData?.variant.description ?? "Mandelbulb explorer" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Bulb,
  errorComponent: () => <p className="p-12">This view could not load.</p>,
  notFoundComponent: () => (
    <div className="p-12">Unknown variant. <Link to="/mandelbulb" className="text-primary">Back</Link></div>
  ),
});

function Bulb() {
  const { variant } = Route.useLoaderData();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<typeof createBulbRenderer>>(null);
  const [history, setHistory] = useState<Camera[]>(() => [initialCamera(variant)]);
  const [noGl, setNoGl] = useState(false);
  const cam = history[history.length - 1]!;

  useEffect(() => { setHistory([initialCamera(variant)]); }, [variant]);

  useEffect(() => {
    const r = createBulbRenderer(canvasRef.current!);
    if (!r) return setNoGl(true);
    rendererRef.current = r;
    return () => { r.dispose(); rendererRef.current = null; };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      rendererRef.current?.render(variant, cam);
    };
    const raf = requestAnimationFrame(draw);
    window.addEventListener("resize", draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", draw); };
  }, [variant, cam]);

  const atMax = 0.5 / cam.tan >= MAX_ZOOM - 1e-6;
  const onClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (atMax) return;
    const b = e.currentTarget.getBoundingClientRect();
    setHistory((h) => [...h, zoomAt(h[h.length - 1]!, e.clientX - b.left, e.clientY - b.top, b.width, b.height)]);
  };
  const zoom = 0.5 / cam.tan;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-background">
      <canvas ref={canvasRef} onClick={onClick} className={`absolute inset-0 h-full w-full ${atMax ? "cursor-default" : "cursor-zoom-in"}`} data-testid="bulb-canvas" />
      {noGl && <p className="absolute inset-0 grid place-items-center">Your browser does not support WebGL2.</p>}
      <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-background/80 to-transparent p-6">
        <div className="pointer-events-auto inline-block">
          <Link to="/mandelbulb" className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-primary">← All variants</Link>
          <h1 className="mt-2 font-display text-3xl md:text-5xl">{variant.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{atMax ? "Maximum detail reached — zoom out or reset." : "Click anywhere to zoom in there."}</p>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-linear-to-t from-background/80 to-transparent p-6">
        <p className="font-mono text-sm">
          <span className="text-muted-foreground">zoom </span>
          <span className="text-primary">×{zoom < 1e4 ? zoom.toFixed(0) : zoom.toExponential(2)}</span>
        </p>
        <div className="pointer-events-auto flex gap-2">
          <button disabled={history.length < 2} onClick={() => setHistory((h) => h.slice(0, -1))}
            className="rounded-full border border-border bg-card/70 px-5 py-2 text-sm backdrop-blur hover:border-primary disabled:opacity-40">
            Zoom out
          </button>
          <button onClick={() => setHistory([initialCamera(variant)])} className="rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground hover:opacity-90">
            Reset
          </button>
        </div>
      </div>
    </main>
  );
}
