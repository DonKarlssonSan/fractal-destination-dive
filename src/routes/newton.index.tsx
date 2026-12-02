import { createFileRoute, Link } from "@tanstack/react-router";
import { newtonPoints } from "@/lib/newton";
import { newtonPerson } from "@/lib/people";
import { PersonNote } from "@/components/PersonNote";
import { useNewtonThumbnails } from "@/components/useNewtonThumbnails";

export const Route = createFileRoute("/newton/")({
  head: () => ({ meta: [
    { title: "Newton fractal zooms — Abyss" },
    { name: "description", content: "Six classic Newton fractals, with real-time deep zooms into repeating basin boundaries." },
    { property: "og:title", content: "Newton fractal zooms — Abyss" },
    { property: "og:description", content: "Explore six roots-of-unity Newton fractals and the history of Newton’s method." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: NewtonIndex,
});

function NewtonIndex() {
  const thumbs = useNewtonThumbnails(newtonPoints);
  return (
    <main className="min-h-screen px-6 py-12 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-start justify-between gap-4">
          <Link to="/" className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-primary">← Abyss</Link>
          <PersonNote person={newtonPerson} />
        </div>
        <h1 className="mt-6 font-display text-5xl md:text-7xl">Newton fractals</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">One method, six classic equations. Colored basins meet along endlessly intricate boundaries.</p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {newtonPoints.map((point, index) => (
            <Link key={point.id} to="/newton/$pointId" params={{ pointId: point.id }}
              className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-primary">
              <div className="aspect-[3/2] overflow-hidden bg-muted">
                {thumbs[point.id] && <img src={thumbs[point.id]} alt={point.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-110 motion-reduce:transform-none motion-reduce:transition-none" />}
              </div>
              <div className="p-5">
                <p className="font-mono text-xs text-primary">{String(index + 1).padStart(2, "0")} · depth ×{(1.6 / point.endScale).toExponential(0)}</p>
                <h2 className="mt-1 font-display text-2xl">{point.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{point.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}