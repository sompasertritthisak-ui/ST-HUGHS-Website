import type { Metadata } from "next";
import { absoluteUrl, parseStringArray } from "@/lib/utils";
import { getContactSettings, getMessagingSettings, getProgrammes } from "@/lib/content";
import { getInstitutionSettings } from "@/components/sections/home/data";
import { parseCostRows } from "@/components/programme/cost-at-a-glance";
import { StudentHero } from "@/components/sections/home/student-hero";
import { ProgrammeFinder, type FinderProgramme } from "@/components/sections/home/programme-finder";
import { StudentReel } from "@/components/sections/home/student-reel";
import { HowToJoin } from "@/components/sections/home/how-to-join";
import { FinalCta } from "@/components/sections/final-cta";
import { SectionSpine } from "@/components/site/section-spine";

const TITLE = "St Hugh's College Vientiane — International university pathways from Laos";
const DESCRIPTION =
  "St Hugh's College Vientiane is an NCUK Study Centre in Lao PDR. Begin in Vientiane with an NCUK programme or a partner degree route, and progress to universities in the UK, Europe, Australia, New Zealand, North America and Asia.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", type: "website" },
};

/** The five acts of the homepage, in order, for the wayfinding spine. Ids are the act headings. */
const SPINE = [
  { id: "hero-title", label: "Our students" },
  { id: "programmes-title", label: "Programmes" },
  { id: "life-title", label: "Student life" },
  { id: "join-title", label: "How to join" },
  { id: "final-cta", label: "Visit us" },
];

/** First part of a label: the homepage shows the short form, the programme page the rest. */
const short = (v?: string | null) => v?.split(/[(;:—]/)[0].trim() || null;

/** "St Hugh's College Vientiane (Year 1) · Assumption University, Bangkok (Years 2–4)" → "Vientiane (Year 1) · Bangkok (Years 2–4)". */
function places(location: string) {
  return location
    .split(/\s+·\s+/)
    .map((part) => {
      const m = part.match(/^(.*?)(?:\s*\(([^)]*)\))?$/);
      const names = (m?.[1] ?? part).replace(/St Hugh['’]s College Vientiane/, "Vientiane").split(/[,—]/).map((s) => s.trim()).filter(Boolean);
      const place = names.includes("Vientiane") ? "Vientiane" : names.at(-1) ?? part;
      const when = m?.[2]?.split(",")[0].trim();
      return when ? `${place} (${when})` : place;
    })
    .join(" · ");
}

function firstCost(costRowsJson: string) {
  const row = parseCostRows(parseStringArray(costRowsJson))[0];
  return row ? `${row.tuition} ${row.period.toLowerCase().startsWith("each") ? "each level" : `for ${row.period.toLowerCase()}`}` : null;
}

/**
 * The homepage, in five acts and nothing more (Dec 2026 brief: "instructive, very user friendly, not too much
 * information at the front"). Students first, then one question that leads to a programme, then the students
 * again, then three steps to join, then the invitation to visit. Book a tour is always the main action; Talk to an
 * advisor the second. Everything else lives on its own page.
 *
 *  1. Students    StudentHero     a 3D fan of real students; the main photo fills the screen on scroll
 *  2. Programmes  ProgrammeFinder "Where do you want to graduate?" → the programmes that fit
 *  3. Life        StudentReel     moments and films, moving sideways as you scroll
 *  4. Join        HowToJoin       Book a tour → Talk to an advisor → Start, with the partners behind it
 *  5. Visit       FinalCta        the closing invitation
 */
export default async function HomePage() {
  const [messaging, contact, institution, programmes] = await Promise.all([getMessagingSettings(), getContactSettings(), getInstitutionSettings(), getProgrammes()]);

  const finder: FinderProgramme[] = programmes.map((p) => ({
    slug: p.slug,
    name: p.title,
    awardingBody: p.awardingBody ?? "St Hugh's College Vientiane",
    duration: short(p.durationLabel),
    where: places(p.studyLocation),
    cost: firstCost(p.costRowsJson),
    summary: p.summary.match(/^.*?[.!?](\s|$)/)?.[0]?.trim() ?? p.summary,
  }));

  const sameAs = Object.values(contact.social ?? {}).filter((v): v is string => typeof v === "string" && v.length > 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: contact.institutionName,
    alternateName: contact.shortName,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/shv-mark.png"),
    foundingDate: String(institution.established ?? 2023),
    description: DESCRIPTION,
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.addressLines.join(", "),
      addressLocality: "Vientiane",
      addressCountry: "LA",
    },
    ...(contact.emails[0] ? { email: contact.emails[0] } : {}),
    ...(contact.phones[0] ? { telephone: contact.phones[0] } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SectionSpine stops={SPINE} />

      <StudentHero messaging={messaging} established={institution.established} />
      <ProgrammeFinder programmes={finder} />
      <StudentReel />
      <HowToJoin />
      <FinalCta />
    </>
  );
}
