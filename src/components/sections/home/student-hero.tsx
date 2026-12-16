import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CtaTrio } from "@/components/ui/cta-trio";
import { FilmDialogButton } from "@/components/media/film-player";
import { FILMS } from "@/content/films";
import { STUDENTS, type StudentPhoto } from "@/content/students";
import type { MessagingSettings } from "@/lib/content";
import { StudentHeroMotion } from "./student-hero-motion";

/** The fan of photo cards behind the main one: offsets in % of the stage, depth in px, turn in degrees. */
const FAN: { photo: StudentPhoto; x: number; y: number; z: number; ry: number; w: number; delay: number }[] = [
  { photo: STUDENTS.celebrate, x: -88, y: 18, z: -140, ry: 18, w: 34, delay: 0 },
  { photo: STUDENTS.classFocus, x: 90, y: -16, z: -120, ry: -18, w: 34, delay: 1.2 },
  { photo: STUDENTS.friends, x: -230, y: -58, z: -380, ry: 26, w: 26, delay: 0.6 },
  { photo: STUDENTS.ceremony, x: 230, y: 62, z: -360, ry: -26, w: 26, delay: 1.8 },
];

/**
 * Act 1 — students first. A deep-blue stage (the brand gradient) with the headline on the left and a 3D fan of
 * real St Hugh's students on the right. On large screens the stage is pinned while the visitor scrolls: the fan
 * flies apart and the main photograph grows to fill the screen, so the page opens onto the students themselves.
 * Phones and reduced motion get the same composition, still, with a gentle float.
 */
export function StudentHero({ messaging, established }: { messaging: MessagingSettings; established: number }) {
  const main = STUDENTS.graduate;
  return (
    <section aria-labelledby="hero-title" data-student-hero className="theme-dark bg-bg text-fg relative lg:h-[240vh]">
      <StudentHeroMotion />
      <div data-hero-stage className="relative overflow-hidden lg:sticky lg:top-[72px] lg:h-[calc(100dvh-72px)]">
        {/* Primary gradient from the guideline, a soft light from the right, and the red route arc */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(115deg,#191f60_0%,#122b85_55%,#0b379e_100%)]" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_70%_at_78%_45%,rgb(255_255_255/0.12),transparent_70%)]" />
        <div aria-hidden className="hero-grid absolute inset-0 opacity-[0.18]" />
        <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full">
          <path data-hero-arc d="M -40 760 C 360 700 520 300 900 260 S 1380 200 1500 90" fill="none" stroke="#ce0e04" strokeWidth="2.5" strokeLinecap="round" pathLength={1} className="hero-arc" />
        </svg>

        <div className="container-x relative grid h-full grid-cols-12 content-center gap-y-8 pb-14 pt-6 lg:gap-x-8 lg:py-0">
          <div data-hero-copy className="relative z-10 col-span-12 lg:col-span-5">
            <Link href="/admissions" className="anim-fade-up group inline-flex min-h-9 items-center gap-2.5 rounded-full border border-white/25 bg-white/10 py-1 pl-1.5 pr-4 text-[0.8125rem] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15" style={{ animationDelay: "40ms" }}>
              <span className="rounded-full bg-brand px-2.5 py-1 text-[0.6875rem] uppercase tracking-[0.1em]">Now open</span>
              March 2027 intake
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <p className="eyebrow eyebrow-rule anim-fade-up mt-6" style={{ animationDelay: "80ms" }}>
              NCUK Study Centre · Vientiane · Est. {established}
            </p>
            <p lang="lo" className="anim-fade-up mt-6 text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold text-brand-soft" style={{ animationDelay: "160ms" }}>
              ຈາກລາວ ໄປທົ່ວໂລກ.
            </p>
            <h1 id="hero-title" className="font-display anim-fade-up mt-2 text-[clamp(2.75rem,6.4vw,6rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-white" style={{ animationDelay: "220ms" }}>
              <span className="block">{messaging.heroLine1.replace(/\.$/, "")}</span>
              <span className="block">{messaging.heroLine2}</span>
            </h1>
            <span aria-hidden className="anim-fade-up mt-6 block h-1 w-28 bg-route" style={{ animationDelay: "320ms" }} />
            <p className="anim-fade-up mt-6 max-w-md text-[1.0625rem] leading-relaxed text-fg-muted text-pretty md:text-lg" style={{ animationDelay: "380ms" }}>
              {messaging.heroSupport}
            </p>
            <div className="anim-fade-up mt-8" style={{ animationDelay: "460ms" }}>
              <CtaTrio size="lg" pair />
            </div>
            <div className="anim-fade-up mt-7" style={{ animationDelay: "540ms" }}>
              <FilmDialogButton film={FILMS.aDay} label="Watch: a day at St Hugh's" className="text-white" />
            </div>
          </div>

          {/* The fan. The slot fixes the main card's place; the cards around it sit back in depth. */}
          <div className="relative order-first col-span-12 lg:col-span-7 -mx-[var(--gutter)] overflow-hidden px-[var(--gutter)] pt-2 lg:order-none lg:mx-0 lg:h-full lg:overflow-visible lg:px-0 lg:pt-0">
            <div data-hero-fan className="relative mx-auto aspect-[4/3] w-full max-w-[min(100%,560px)] lg:absolute lg:inset-y-0 lg:right-0 lg:my-auto lg:h-[min(78%,620px)] lg:w-auto lg:max-w-none">
              {/* Back cards: placed in depth (outer), flown apart on scroll (fly), floating at rest (float) */}
              <div data-hero-tilt className="hero-fan absolute inset-0">
                {FAN.map((c, i) => (
                  <div
                    key={c.photo.src}
                    className="hero-3d absolute left-1/2 top-1/2 aspect-[4/5]"
                    style={{ width: `${c.w}%`, transform: `translate(-50%,-50%) translate3d(${c.x}%, ${c.y}%, ${c.z}px) rotateY(${c.ry}deg)` }}
                  >
                    <div data-hero-fly={i % 2 ? 1 : -1} className="size-full">
                      <div className="hero-float relative size-full overflow-hidden rounded-[var(--radius-lg)] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.65)] ring-1 ring-white/15" style={{ animationDelay: `${-c.delay}s` }}>
                        <Image src={c.photo.src} alt="" fill sizes="(min-width:1024px) 18vw, 30vw" className="object-cover" style={{ objectPosition: c.photo.position }} />
                        <span aria-hidden className="absolute inset-0 bg-[#191f60]/25" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div data-hero-slot className="absolute left-1/2 top-1/2 aspect-[4/5] w-[44%] -translate-x-1/2 -translate-y-1/2">
                <figure data-hero-main className="absolute left-0 top-0 z-20 m-0 size-full overflow-hidden rounded-[var(--radius-lg)] shadow-[0_40px_100px_-30px_rgb(0_0_0/0.7)] ring-1 ring-white/20">
                  <Image src={main.src} alt={main.alt} fill priority sizes="(min-width:1024px) 100vw, 60vw" className="object-cover" style={{ objectPosition: main.position }} />
                  <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(25_31_96/0.85)_0%,rgb(25_31_96/0)_45%)]" />
                  <span data-hero-shade aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(25_31_96/0.92)_0%,rgb(25_31_96/0.35)_45%,rgb(25_31_96/0.1)_100%)] opacity-0" />
                  <figcaption data-hero-caption className="absolute inset-x-0 bottom-0 hidden p-4 sm:block text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-white/85 sm:p-5">
                    {main.caption}
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>

        {/* Shown once the photograph fills the screen (large screens) */}
        <div data-hero-reveal aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-30 hidden opacity-0 lg:block">
          <div className="container-x pb-14">
            <p className="font-display max-w-4xl text-[clamp(2.5rem,5.4vw,5.25rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-white">
              Our students <span className="text-brand-soft">go further.</span>
            </p>
            <p className="mt-4 text-[0.8125rem] font-semibold uppercase tracking-[0.16em] text-white/80">Scroll to find your programme</p>
          </div>
        </div>
      </div>
    </section>
  );
}
