import { createFileRoute, Link } from "@tanstack/react-router";
import { bulbVariants } from "@/lib/mandelbulb";
import { mandelbulbPerson } from "@/lib/people";
import { PersonNote } from "@/components/PersonNote";
import { useBulbThumbnails } from "@/components/useBulbThumbnails";

export const Route = createFileRoute("/mandelbulb/")({
  head: () => ({
    meta: [
      { title: "Mandelbulb variants — Abyss" },
      { name: "description", content: "Six 3D Mandelbulb variants. Click anywhere to zoom in." },
      { property: "og:title", content: "Mandelbulb variants — Abyss" },
      { property: "og:description", content: "Six 3D Mandelbulb variants. Click anywhere to zoom in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BulbIndex,
});

function BulbIndex() {
  const thumbs = useBulbThumbnails(bulbVariants);
  return (
    <main className="min-h-screen px-6 py-12 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-start justify-between gap-4">
          <Link to="/" className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-primary">← Abyss</Link>
          <PersonNote person={mandelbulbPerson} />
        </div>
        <h1 className="mt-6 font-display text-5xl md:text-7xl">Mandelbulb</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">Pick a variant, then click anywhere on the shape to dive in closer.</p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bulbVariants.map((v, i) => (
            <Link key={v.id} to="/mandelbulb/$variantId" params={{ variantId: v.id }}
              className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-primary">
              <div className="aspect-[3/2] overflow-hidden bg-muted">
                {thumbs[v.id] && <img src={thumbs[v.id]} alt={v.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />}
              </div>
              <div className="p-5">
                <p className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")} · power {v.power}{v.julia ? " · julia" : ""}</p>
                <h2 className="mt-1 font-display text-2xl">{v.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{v.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
