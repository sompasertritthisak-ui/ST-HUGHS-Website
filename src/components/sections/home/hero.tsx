import { CtaTrio } from "@/components/ui/cta-trio";
import { GlobeStage } from "@/components/three/globe-stage";
import type { GlobeDestination } from "@/components/three/geo";
import type { MessagingSettings } from "@/lib/content";
import { FilmDialogButton } from "@/components/media/film-player";
import { FILMS } from "@/content/films";
import { HeroMotion } from "./hero-motion";

const WORD_BASE_DELAY = 480; // let the loading plate begin to dissolve first
const WORD_STAGGER = 40;

function Words({ text, offset = 0, className }: { text: string; offset?: number; className?: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`}>
          <span className="inline-block overflow-hidden pb-[0.06em] align-baseline">
            <span className="anim-fade-up inline-block" style={{ animationDelay: `${WORD_BASE_DELAY + (offset + i) * WORD_STAGGER}ms` }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

export function Hero({
  messaging,
  destinations,
  established,
}: {
  messaging: MessagingSettings;
  destinations: GlobeDestination[];
  established: number;
}) {
  const line1Words = messaging.heroLine1.split(/\s+/).filter(Boolean).length;
  const supportDelay = WORD_BASE_DELAY + (line1Words + messaging.heroLine2.split(/\s+/).length) * WORD_STAGGER + 120;

  return (
    <section aria-labelledby="hero-title" className="bg-bg text-fg relative overflow-hidden">
      <link rel="preload" as="image" href="/textures/earth/earth_atmos_2048.jpg" />
      <link rel="preload" as="image" href="/textures/earth/earth_clouds_1024.png" />
      <link rel="preload" as="image" href="/textures/earth/earth_normal_2048.jpg" />
      <HeroMotion />
      {/* Soft blue atmosphere behind the globe so the white field has depth without a dark ground */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-[-10vw] z-0 hidden w-[70vw] bg-[radial-gradient(ellipse_at_center,rgb(16_48_144/0.14)_0%,rgb(16_48_144/0.05)_38%,transparent_62%)] lg:block" />
      {/* Globe — the visual centre: ~60vw, right-anchored, vertically centred, bleeding ~8vw past the edge.
          Interactive (drag / click) wherever the copy column does not sit above it. */}
      <div data-hero-globe className="absolute inset-y-0 right-[-8vw] z-[1] hidden w-[min(60vw,calc(100dvh-72px))] items-center lg:flex" aria-hidden>
        {/* A narrow, soft fade where the headline's longest line can meet the globe; the rest of the Earth stays clear */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[14%] bg-linear-to-r from-bg/80 via-bg/25 to-transparent" />
        <GlobeStage destinations={destinations} className="aspect-square w-full" tone="light" media="(min-width: 1024px)" />
      </div>

      <div className="container-x relative grid min-h-[calc(100dvh-72px-3.25rem)] grid-cols-12 content-center gap-y-6 pb-10 pt-6 lg:gap-y-12 lg:pb-14 lg:pt-12">
        <div data-hero-copy className="relative z-10 col-span-12 lg:col-span-7">
          <p className="eyebrow eyebrow-rule anim-fade-up" style={{ animationDelay: "320ms" }}>
            St Hugh&rsquo;s College Vientiane · NCUK Study Centre · Est. {established}
          </p>
          <h1 id="hero-title" className="font-display mt-5 text-[clamp(2.5rem,9.2vw,8.5rem)] leading-[0.94] text-fg lg:mt-8">
            <Words text={messaging.heroLine1} className="block" />
            <Words text={messaging.heroLine2} offset={line1Words} className="block" />
            <span aria-hidden className="anim-fade-up mt-5 block h-1 w-36 origin-left bg-route" style={{ animationDelay: `${supportDelay}ms` }} />
          </h1>
          <p className="anim-fade-up mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-fg-muted text-pretty md:text-xl lg:mt-8" style={{ animationDelay: `${supportDelay}ms` }}>
            {messaging.heroSupport}
          </p>
          <div className="anim-fade-up mt-7 lg:mt-10" style={{ animationDelay: `${supportDelay + 120}ms` }}>
            <CtaTrio size="lg" />
          </div>
          <div className="anim-fade-up mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 lg:mt-8" style={{ animationDelay: `${supportDelay + 240}ms` }}>
            <FilmDialogButton film={FILMS.aDay} label="Watch the film" />
            <p className="hidden font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-fg-subtle lg:block">Drag the globe · Click a destination</p>
          </div>
          <span aria-hidden className="scroll-cue anim-fade-up mt-8 hidden opacity-50 lg:block" style={{ animationDelay: `${supportDelay + 400}ms`, height: "1.75rem" }} />
        </div>

        {/* Small and medium screens: the Earth comes first, so it is in view before any scrolling */}
        <div className="order-first col-span-12 -mt-4 lg:hidden" aria-hidden>
          <div className="relative mx-auto w-full max-w-[min(72vw,360px)] md:max-w-[440px]">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(16_48_144/0.14)_0%,rgb(16_48_144/0.05)_40%,transparent_64%)]" />
            <GlobeStage destinations={destinations} className="aspect-square w-full" tone="light" media="(max-width: 1023.98px)" />
          </div>
        </div>

      </div>

      {/* Wayfinding band — the flag's red stripe under the blue field */}
      <div className="theme-brand bg-bg text-fg anim-fade-up relative z-10" style={{ animationDelay: `${supportDelay + 300}ms` }}>
        <div className="container-x flex flex-wrap items-center gap-x-8 gap-y-2 py-4 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-fg-muted">
          <span className="inline-flex items-center gap-2 text-fg">
            <span aria-hidden className="size-1.5 rounded-full bg-route shadow-[0_0_10px_var(--route)]" />
            Official NCUK Study Centre in Laos
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="size-1.5 rounded-full bg-route" />
            100+ university partners worldwide · Global university pathways
          </span>
          <span className="ml-auto hidden text-fg lg:inline">{messaging.tagline}</span>
        </div>
      </div>
    </section>
  );
}
