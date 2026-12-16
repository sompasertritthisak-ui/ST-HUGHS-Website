import Image from "next/image";
import { CalendarCheck, GraduationCap, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STUDENTS } from "@/content/students";
import { HowToJoinMotion } from "./how-to-join-motion";

const STEPS = [
  {
    Icon: CalendarCheck,
    title: "Book a tour",
    body: "Visit our campus in Vientiane with your family. See the classrooms, meet the teachers, ask anything.",
    cta: { href: "/enquire?type=visit", label: "Book a tour", primary: true },
    photo: STUDENTS.lounge,
  },
  {
    Icon: MessagesSquare,
    title: "Talk to an advisor",
    body: "A free conversation about your goals, your English and your budget. We suggest the route that fits.",
    cta: { href: "/consultation", label: "Talk to an advisor", primary: false },
    photo: STUDENTS.classRow,
  },
  {
    Icon: GraduationCap,
    title: "Start your programme",
    body: "Apply with our help and begin in September or March. Enrolment for March 2027 is open now.",
    cta: { href: "/admissions", label: "How admissions work", primary: false },
    photo: STUDENTS.celebrate,
  },
] as const;

const PARTNERS = [
  { src: "/brand/ncuk-logo.svg", alt: "NCUK", w: 134, h: 49, className: "h-10" },
  { src: "/brand/Assumption_LOGO.png", alt: "Assumption University of Thailand", w: 314, h: 318, className: "h-16" },
  { src: "/brand/ESDES-LOGO.png", alt: "ESDES Business School, Lyon", w: 400, h: 400, className: "h-16 rounded-[var(--radius-sm)]" },
];

/**
 * Act 4 — how to join, in three steps. The red line draws down the steps as the visitor scrolls and each step lights
 * up as the line reaches it; on large screens a photograph beside the steps changes with them. Ends with the
 * partners that stand behind the programmes.
 */
export function HowToJoin() {
  return (
    <section aria-labelledby="join-title" data-join className="bg-bg text-fg relative">
      <HowToJoinMotion />
      <div className="container-x section-y grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <p className="eyebrow eyebrow-rule">How to join</p>
          <h2 id="join-title" className="font-display mt-5 text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1] text-fg text-balance">
            Three steps to <span className="text-blue">your first day.</span>
          </h2>

          <ol className="relative mt-12 grid gap-12">
            <span aria-hidden className="absolute bottom-6 left-[1.6875rem] top-6 w-px bg-line" />
            <span aria-hidden data-join-line className="absolute bottom-6 left-[1.625rem] top-6 w-[3px] origin-top scale-y-0 rounded-full bg-route" />
            {STEPS.map((s, i) => (
              <li key={s.title} data-join-step={i} className={`join-step relative grid grid-cols-[3.5rem_1fr] gap-5 ${i === 0 ? "is-reached" : ""}`}>
                <span className="join-icon relative z-10 flex size-14 items-center justify-center rounded-full border-2 border-line-strong bg-bg text-blue">
                  <s.Icon aria-hidden className="size-6" strokeWidth={2} />
                </span>
                <div className="pt-1">
                  <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-brand-soft">Step {i + 1}</p>
                  <h3 className="font-display mt-1 text-[clamp(1.5rem,2.4vw,2rem)] leading-tight text-fg">{s.title}</h3>
                  <p className="mt-2 max-w-md text-[1.0625rem] leading-relaxed text-fg-muted text-pretty">{s.body}</p>
                  <div className="mt-4">
                    {s.cta.primary ? (
                      <Button href={s.cta.href} arrow="right">{s.cta.label}</Button>
                    ) : (
                      <Button href={s.cta.href} variant={i === 1 ? "secondary" : "ghost"} arrow={i === 1 ? "none" : "right"}>{s.cta.label}</Button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative hidden lg:col-span-6 lg:block">
          <div className="sticky top-[calc(72px+3rem)] aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-lg)] bg-bg-hover shadow-[0_40px_90px_-40px_rgb(25_31_96/0.55)]">
            {STEPS.map((s, i) => (
              <Image key={s.title} data-join-photo={i} src={s.photo.src} alt={i === 0 ? s.photo.alt : ""} fill sizes="45vw" className={`object-cover transition-opacity duration-700 ${i === 0 ? "opacity-100" : "opacity-0"}`} style={{ objectPosition: s.photo.position }} />
            ))}
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(25_31_96/0.6),transparent_45%)]" />
          </div>
        </div>

        <div className="border-t border-line pt-10 lg:col-span-12">
          <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
            <p className="max-w-xs text-[0.9375rem] leading-snug text-fg-muted">
              <span className="font-semibold text-fg">Official NCUK Study Centre in Laos</span>, with partner universities in Thailand and France.
            </p>
            {PARTNERS.map((p) => (
              <Image key={p.src} src={p.src} alt={p.alt} width={p.w} height={p.h} className={`${p.className} w-auto object-contain`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
