import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tilt } from "@/components/ui/tilt";
import { FilmDialogButton } from "@/components/media/film-player";
import { FILMS, type Film } from "@/content/films";
import { STUDENTS, type StudentPhoto } from "@/content/students";
import { StudentReelMotion } from "./student-reel-motion";

type Card = { kind: "photo"; photo: StudentPhoto; tall?: boolean } | { kind: "film"; film: Film; label: string };

const CARDS: Card[] = [
  { kind: "photo", photo: STUDENTS.celebrate, tall: true },
  { kind: "film", film: FILMS.aDay, label: "Watch: a day at St Hugh's" },
  { kind: "photo", photo: STUDENTS.classFocus },
  { kind: "photo", photo: STUDENTS.ceremony, tall: true },
  { kind: "film", film: FILMS.campusTour, label: "Watch: a tour of the campus" },
  { kind: "photo", photo: STUDENTS.lounge },
  { kind: "photo", photo: STUDENTS.friends, tall: true },
  { kind: "film", film: FILMS.orientation, label: "Watch: orientation day" },
];

/**
 * Act 3 — the students. A reel of real moments at St Hugh's: first day, class, the lounge, the progression
 * celebration, and three short films. On large screens the section holds still and the reel moves sideways as the
 * visitor scrolls; on phones it is a strip to swipe.
 */
export function StudentReel() {
  return (
    <section aria-labelledby="life-title" data-reel className="theme-dark bg-bg text-fg relative overflow-hidden">
      <StudentReelMotion />
      <div data-reel-stage className="flex min-h-[calc(100dvh-72px)] flex-col justify-center py-16 lg:py-10">
        <div className="container-x flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-rule">Meet the students</p>
            <h2 id="life-title" className="font-display mt-5 text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1] text-fg text-balance">
              The people you&rsquo;ll <span className="text-brand-soft">study with.</span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Button href="/student-life" variant="ghost" arrow="right">Student life</Button>
            <Button href="/films" variant="ghost" arrow="right">All films</Button>
          </div>
        </div>

        <div data-reel-viewport className="mt-10 overflow-x-auto overscroll-x-contain [scrollbar-width:none] max-lg:snap-x max-lg:snap-mandatory lg:mt-12 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
          <ul data-reel-track className="flex w-max items-center gap-4 px-[var(--gutter)] sm:gap-6 lg:pl-[max(var(--gutter),calc((100vw-var(--container))/2+var(--gutter)))]">
            {CARDS.map((c, i) => (
              <li key={i} className="shrink-0 snap-start">
                {c.kind === "photo" ? (
                  <Tilt max={5}>
                    <figure className={`relative m-0 overflow-hidden rounded-[var(--radius-lg)] bg-bg-raised ${c.tall ? "h-[min(62vh,520px)] w-[min(78vw,400px)]" : "h-[min(46vh,380px)] w-[min(82vw,520px)]"}`}>
                      <Image src={c.photo.src} alt={c.photo.alt} fill sizes="(min-width:1024px) 32vw, 80vw" className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out)] hover:scale-[1.04]" style={{ objectPosition: c.photo.position }} />
                      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(25_31_96/0.75),transparent_45%)]" />
                      <figcaption className="absolute inset-x-0 bottom-0 p-4 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-white/90 sm:p-5">{c.photo.caption}</figcaption>
                    </figure>
                  </Tilt>
                ) : (
                  <div className="relative flex h-[min(46vh,380px)] w-[min(82vw,520px)] flex-col justify-end overflow-hidden rounded-[var(--radius-lg)] bg-bg-raised">
                    <Image src={c.film.poster} alt="" fill sizes="(min-width:1024px) 32vw, 80vw" className="object-cover opacity-80" />
                    <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(25_31_96/0.92),rgb(25_31_96/0.15)_60%)]" />
                    <div className="relative p-5">
                      <FilmDialogButton film={c.film} label={c.label} className="text-white" />
                    </div>
                  </div>
                )}
              </li>
            ))}
            <li className="shrink-0 snap-start pr-[var(--gutter)]">
              <Link href="/student-life" className="group flex h-[min(46vh,380px)] w-[min(70vw,300px)] flex-col justify-between rounded-[var(--radius-lg)] border border-line-strong p-6 transition-colors hover:border-white hover:bg-white/5">
                <span className="font-display text-[1.75rem] leading-tight text-fg">Life at St Hugh&rsquo;s, in full</span>
                <span className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-fg">
                  Student life <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          </ul>
        </div>

        <div className="container-x mt-8 hidden lg:block">
          <div className="h-px w-full bg-line">
            <div data-reel-progress className="h-[3px] -translate-y-px origin-left scale-x-0 bg-route" />
          </div>
        </div>
      </div>
    </section>
  );
}
