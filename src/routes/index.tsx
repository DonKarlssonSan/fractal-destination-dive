import { createFileRoute, Link } from "@tanstack/react-router";
import { juliaPoints, mandelbrotPoints } from "@/lib/fractals";
import { useThumbnails } from "@/components/useThumbnails";
import { bulbVariants } from "@/lib/mandelbulb";
import { useBulbThumbnails } from "@/components/useBulbThumbnails";
import { newtonPoints } from "@/lib/newton";
import { useNewtonThumbnails } from "@/components/useNewtonThumbnails";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Abyss — Fractal Explorer" },
      { name: "description", content: "Explore infinite fractals with real-time GPU zoom animations." },
      { property: "og:title", content: "Abyss — Fractal Explorer" },
      { property: "og:description", content: "Explore infinite fractals with real-time GPU zoom animations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const preview = mandelbrotPoints.slice(0, 1);
const juliaPreview = juliaPoints.slice(0, 1);
const bulbPreview = bulbVariants.slice(0, 1);
const newtonPreview = newtonPoints.slice(0, 1);

function Index() {
  const thumbs = useThumbnails(preview, 900, 600);
  const first = preview[0];
  const src = first ? thumbs[first.id] : undefined;
  const juliaThumbs = useThumbnails(juliaPreview, 900, 600);
  const firstJulia = juliaPreview[0];
  const juliaSrc = firstJulia ? juliaThumbs[firstJulia.id] : undefined;
  const bulbThumbs = useBulbThumbnails(bulbPreview, 900, 600);
  const firstBulb = bulbPreview[0];
  const bulbSrc = firstBulb ? bulbThumbs[firstBulb.id] : undefined;
  const newtonThumbs = useNewtonThumbnails(newtonPreview, 900, 600);
  const firstNewton = newtonPreview[0];
  const newtonSrc = firstNewton ? newtonThumbs[firstNewton.id] : undefined;
  return (
    <main className="min-h-screen px-6 py-16 md:px-12">
      <header className="mx-auto max-w-6xl">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Fractal explorer</p>
        <h1 className="mt-4 font-display text-6xl leading-none md:text-8xl">Abyss</h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          Infinite shapes drawn from a single equation. Choose a family, pick a destination, and fall in.
        </p>
      </header>
      <section className="mx-auto mt-16 grid max-w-6xl gap-6 md:grid-cols-3">
        <Link
          to="/mandelbrot"
          className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary"
        >
          <div className="aspect-[3/2] overflow-hidden bg-muted">
            {src && <img src={src} alt="Mandelbrot set close-up" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
          </div>
          <div className="p-6">
            <p className="font-mono text-xs text-primary">01 · Escape-time</p>
            <h2 className="mt-2 font-display text-3xl">Mandelbrot set</h2>
            <p className="mt-2 text-muted-foreground">z → z² + c. Six hand-picked deep zooms into the most famous fractal.</p>
          </div>
        </Link>
        <Link
          to="/julia"
          className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary"
        >
          <div className="aspect-[3/2] overflow-hidden bg-muted">
            {juliaSrc && <img src={juliaSrc} alt="Julia set close-up" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
          </div>
          <div className="p-6">
            <p className="font-mono text-xs text-primary">02 · Escape-time</p>
            <h2 className="mt-2 font-display text-3xl">Julia sets</h2>
            <p className="mt-2 text-muted-foreground">z → z² + c with c fixed. Six famous shapes, each with an animated deep zoom.</p>
          </div>
        </Link>
        <Link
          to="/mandelbulb"
          className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary"
        >
          <div className="aspect-[3/2] overflow-hidden bg-muted">
            {bulbSrc && <img src={bulbSrc} alt="Mandelbulb 3D fractal" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
          </div>
          <div className="p-6">
            <p className="font-mono text-xs text-primary">03 · 3D raymarched</p>
            <h2 className="mt-2 font-display text-3xl">Mandelbulb</h2>
            <p className="mt-2 text-muted-foreground">The Mandelbrot idea in three dimensions. Six variants — click to dive in.</p>
          </div>
        </Link>
        <Link to="/newton" className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary">
          <div className="aspect-[3/2] overflow-hidden bg-muted">
            {newtonSrc && <img src={newtonSrc} alt="Newton fractal basin boundaries" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
          </div>
          <div className="p-6">
            <p className="font-mono text-xs text-primary">04 · Basins of attraction</p>
            <h2 className="mt-2 font-display text-3xl">Newton fractals</h2>
            <p className="mt-2 text-muted-foreground">Newton’s method, infinite boundaries. Six classic equations with animated deep zooms.</p>
          </div>
        </Link>
        <div className="flex flex-col justify-end rounded-2xl border border-dashed border-border p-6 text-muted-foreground">
          <p className="font-mono text-xs">05 · More families</p>
          <h2 className="mt-2 font-display text-2xl text-foreground/60">Coming soon</h2>
          <p className="mt-2 text-sm">Burning Ship and more.</p>
        </div>
      </section>
    </main>
  );
}
