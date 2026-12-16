import Image from "next/image";
import { getMessagingSettings } from "@/lib/content";
import { CtaTrio } from "@/components/ui/cta-trio";
import { SplitHeading } from "@/components/ui/split-heading";
import { RouteLine } from "@/components/ui/route-line";
import { FlagStripe } from "@/components/ui/flag-stripe";
import { STUDENTS } from "@/content/students";

/**
 * Act 5 — the closing invitation. Our students fill the screen behind two choices: Book a tour (primary) and
 * Talk to an advisor. The photograph settles from a slight zoom as the section scrolls into view (CSS scroll-driven
 * animation where supported; still elsewhere).
 */
export async function FinalCta() {
  const m = await getMessagingSettings();
  const [first, ...rest] = m.finalCtaTitle.split(" ");
  const photo = STUDENTS.lineUp;
  return (
    <section aria-labelledby="final-cta" className="theme-dark bg-bg text-fg relative overflow-hidden">
      <FlagStripe className="relative z-10" />
      <Image src={photo.src} alt="" fill sizes="100vw" className="final-photo object-cover" style={{ objectPosition: photo.position }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgb(25_31_96/0.95)_0%,rgb(25_31_96/0.82)_45%,rgb(11_55_158/0.35)_100%)]" />
      <div className="container-x relative z-10 flex min-h-[min(88vh,760px)] flex-col justify-center py-20">
        <RouteLine className="absolute left-[var(--gutter)] right-[var(--gutter)] top-0" node="start" />
        <div className="max-w-3xl">
          <p className="eyebrow eyebrow-rule">Come and see us</p>
          <SplitHeading id="final-cta" text={first} accent={rest.join(" ")} accentClassName="" className="font-display mt-6 text-[clamp(2.75rem,6.6vw,6rem)] leading-[0.98] text-fg text-balance [&>span:first-child_.split-word]:text-brand-soft" />
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-fg-muted text-pretty">{m.finalCtaBody}</p>
          <CtaTrio className="mt-9" size="lg" pair />
        </div>
      </div>
    </section>
  );
}
