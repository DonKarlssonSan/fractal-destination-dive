import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { PersonNoteContent } from "@/lib/people";
import { assetUrl } from "@/lib/asset-url";

export function PersonNote({ person }: { person: PersonNoteContent }) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label={`About ${person.name}`}
        className="flex cursor-pointer items-center gap-2.5 rounded-full border border-border bg-card/70 py-1.5 pl-1.5 pr-4 backdrop-blur transition hover:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <img
          src={assetUrl(person.thumb)}
          alt=""
          aria-hidden="true"
          className="h-7 w-7 rounded-full object-cover"
          style={{ objectPosition: person.thumbPosition }}
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {person.label}
        </span>
      </DialogTrigger>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl border-border bg-card p-0">
        <div className="flex shrink-0 items-center gap-4 border-b border-border p-4 sm:p-5">
          <img
            src={assetUrl(person.thumb)}
            alt={person.thumbAlt}
            className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover sm:h-16 sm:w-16"
            style={{ objectPosition: person.thumbPosition }}
          />
          <DialogHeader className="min-w-0 text-left">
            <DialogTitle className="truncate font-display text-xl sm:text-2xl">
              {person.name}
            </DialogTitle>
            <DialogDescription className="font-mono text-xs text-muted-foreground">
              {person.dates} · {person.role}
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-4 text-[13px] leading-relaxed text-muted-foreground sm:space-y-3 sm:p-6 sm:text-sm">
          {person.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {person.fullPhoto && (
            <img
              src={assetUrl(person.fullPhoto)}
              alt={person.fullPhotoAlt ?? ""}
              className="mx-auto mt-3 block h-auto max-h-[18vh] w-auto max-w-full rounded-xl border border-border sm:mt-4 sm:max-h-[28vh]"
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
