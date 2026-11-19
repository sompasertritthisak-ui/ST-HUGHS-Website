import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Film } from "@/content/films";
import { Section } from "@/components/pages";
import { Reveal } from "@/components/ui/reveal";
import { FilmPlayer } from "./film-player";

/** A page's films: one lead film large, any others stacked beside it, and a way to every film. */
export function FilmSection({
  id = "films",
  eyebrow = "On film",
  title,
  lede,
  lead,
  versions,
  more = [],
  allLink = true,
}: {
  id?: string;
  eyebrow?: ReactNode;
  title: string;
  lede?: ReactNode;
  lead: Film;
  /** Alternative cuts of the lead film (e.g. Lao and English subtitles). */
  versions?: Film[];
  more?: Film[];
  /** Link to /films under the section (off when a page shows two film sections). */
  allLink?: boolean;
}) {
  return (
    <Section id={id} eyebrow={eyebrow} title={title} lede={lede} layout="full">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-6">
        <Reveal className={more.length ? "lg:col-span-8" : "lg:col-span-10"}>
          <FilmPlayer film={lead} versions={versions} size="lg" />
        </Reveal>
        {more.length ? (
          <div className={cn("grid gap-6 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1 lg:content-start", versions && versions.length > 1 && "lg:pt-[3.25rem]")}>
            {more.map((f, i) => (
              <Reveal key={f.slug} delay={80 + i * 60}>
                <FilmPlayer film={f} size="sm" />
                <p className="mt-3 text-[0.875rem] leading-relaxed text-fg-muted text-pretty">{f.summary}</p>
              </Reveal>
            ))}
          </div>
        ) : null}
      </div>
      {allLink ? (
        <Link href="/films" className="group mt-8 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-fg hover:text-route">
          Every SHV film
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" strokeWidth={1.75} />
        </Link>
      ) : null}
    </Section>
  );
}
