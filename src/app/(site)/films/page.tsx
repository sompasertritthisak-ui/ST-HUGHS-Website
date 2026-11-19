import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";
import { PageHero } from "@/components/sections/page-hero";
import { ConsultationBand } from "@/components/sections/consultation-band";
import { JsonLd } from "@/components/site/json-ld";
import { Section } from "@/components/pages";
import { Reveal } from "@/components/ui/reveal";
import { FilmPlayer } from "@/components/media/film-player";
import { ALL_FILMS, FILMS, filmSrc } from "@/content/films";

export const metadata: Metadata = pageMetadata({
  title: "Films",
  description: "Films from St Hugh's College Vientiane: a day on campus, a campus tour, orientation day, our teachers, NCUK explained and university visits.",
  path: "/films",
  image: FILMS.aDay.poster,
});

/** VideoObject per film so search engines can list them; durations are ISO 8601. */
function videoJsonLd() {
  return ALL_FILMS.map((f) => ({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: f.title,
    description: f.summary,
    thumbnailUrl: absoluteUrl(f.poster),
    contentUrl: absoluteUrl(filmSrc(f)),
    uploadDate: f.uploaded,
    duration: `PT${Math.floor(f.seconds / 60)}M${Math.round(f.seconds % 60)}S`,
  }));
}

export default function FilmsPage() {
  const [lead, ...rest] = ALL_FILMS;
  return (
    <>
      <PageHero
        media={{ poster: lead.poster, position: "50% 40%" }}
        eyebrow="Films"
        title={
          <>
            See it <span className="italic text-brand-soft">for yourself.</span>
          </>
        }
        lede="Filmed at St Hugh's College Vientiane: the campus, a day of classes, our teachers, and the universities that visit us."
      />

      <Section eyebrow="The film" title={lead.title} layout="full">
        <Reveal>
          <FilmPlayer film={lead} size="lg" />
        </Reveal>
      </Section>

      <Section eyebrow="Every film" title="Campus, teachers and visits" layout="full">
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((f, i) => (
            <Reveal key={f.slug} as="li" delay={(i % 3) * 60}>
              <FilmPlayer film={f} versions={f === FILMS.ncukLao ? [FILMS.ncukLao, FILMS.ncukEnglish] : undefined} size="sm" />
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg-muted text-pretty">{f.summary}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      <JsonLd data={videoJsonLd()} />
      <ConsultationBand title="Rather see it in person?" body="Book a campus tour with an advisor, or start with a free consultation." />
    </>
  );
}
