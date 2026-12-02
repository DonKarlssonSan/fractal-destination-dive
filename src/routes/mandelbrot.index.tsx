import { createFileRoute, Link } from "@tanstack/react-router";
import { mandelbrotPoints } from "@/lib/fractals";
import { mandelbrotPerson } from "@/lib/people";
import { PersonNote } from "@/components/PersonNote";
import { useThumbnails } from "@/components/useThumbnails";

export const Route = createFileRoute("/mandelbrot/")({
  head: () => ({
    meta: [
      { title: "Mandelbrot zooms — Abyss" },
      { name: "description", content: "Pick one of six famous Mandelbrot locations and watch an animated deep zoom." },
      { property: "og:title", content: "Mandelbrot zooms — Abyss" },
      { property: "og:description", content: "Pick one of six famous Mandelbrot locations and watch an animated deep zoom." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MandelbrotIndex,
});

function MandelbrotIndex() {
  const thumbs = useThumbnails(mandelbrotPoints);
  return (
    <main className="min-h-screen px-6 py-12 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-start justify-between gap-4">
          <Link to="/" className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-primary">
            ← Abyss
          </Link>
          <PersonNote person={mandelbrotPerson} />
        </div>
        <h1 className="mt-6 font-display text-5xl md:text-7xl">Mandelbrot set</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">Choose a destination. The zoom starts the moment you click.</p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mandelbrotPoints.map((p, i) => (
            <Link
              key={p.id}
              to="/mandelbrot/$pointId"
              params={{ pointId: p.id }}
              className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-primary"
            >
              <div className="aspect-[3/2] overflow-hidden bg-muted">
                {thumbs[p.id] && (
                  <img src={thumbs[p.id]} alt={p.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                )}
              </div>
              <div className="p-5">
                <p className="font-mono text-xs text-primary">
                  {String(i + 1).padStart(2, "0")} · depth ×{(1.6 / p.endScale).toExponential(0)}
                </p>
                <h2 className="mt-1 font-display text-2xl">{p.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
