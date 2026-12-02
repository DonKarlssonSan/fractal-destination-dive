import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { PersonNoteContent } from "@/lib/people";

export function PersonNote({ person }: { person: PersonNoteContent }) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label={`About ${person.name}`}
        className="flex cursor-pointer items-center gap-2.5 rounded-full border border-border bg-card/70 py-1.5 pl-1.5 pr-4 backdrop-blur transition hover:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <img
          src={person.thumb}
          alt=""
          aria-hidden="true"
          className="h-7 w-7 rounded-full object-cover"
          style={{ objectPosition: person.thumbPosition }}
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {person.label}
        </span>
      </DialogTrigger>
      <DialogContent className="max-w-lg gap-0 overflow-hidden rounded-2xl border-border bg-card p-0">
        <div className="flex items-center gap-4 border-b border-border p-6">
          <img
            src={person.thumb}
            alt={person.thumbAlt}
            className="h-20 w-20 shrink-0 rounded-xl border border-border object-cover"
            style={{ objectPosition: person.thumbPosition }}
          />
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-2xl">{person.name}</DialogTitle>
            <DialogDescription className="font-mono text-xs text-muted-foreground">
              {person.dates} · {person.role}
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="space-y-3 p-6 text-sm leading-relaxed text-muted-foreground">
          {person.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {person.fullPhoto && (
            <img
              src={person.fullPhoto}
              alt={person.fullPhotoAlt ?? ""}
              className="mt-4 w-full rounded-xl border border-border"
            />
          )}
          <p className="pt-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground/70">
            {person.credit}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
