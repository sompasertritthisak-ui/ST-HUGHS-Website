"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Building2, Clock, Compass, Globe2, GraduationCap, Languages, MapPin, Plane, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { STUDENTS, type StudentPhoto } from "@/content/students";

/** What the homepage needs from a programme record (plain JSON from the server). */
export type FinderProgramme = {
  slug: string;
  name: string;
  awardingBody: string;
  duration: string | null;
  where: string | null;
  cost: string | null;
  summary: string;
};

type Goal = {
  id: string;
  label: string;
  hint: string;
  Icon: typeof Plane;
  /** The route drawn from Vientiane: where the student ends up. */
  to: string;
  slugs: string[];
  photo: StudentPhoto;
};

const GOALS: Goal[] = [
  { id: "laos", label: "A degree in Laos", hint: "Study at home, with English and internships built in", Icon: Building2, to: "Vientiane", slugs: ["bba-entrepreneurship-innovation-gen-ai"], photo: STUDENTS.classFocus },
  { id: "abroad", label: "University abroad", hint: "One year here, then the UK, Australia, New Zealand and more", Icon: Plane, to: "UK · Australia · NZ", slugs: ["ncuk-international-foundation-year", "ncuk-international-year-one-business-management"], photo: STUDENTS.graduate },
  { id: "partner", label: "Thailand or France", hint: "Year one in Vientiane, three years at a partner university", Icon: Globe2, to: "Bangkok · Lyon", slugs: ["bachelor-master-pathway-assumption-university", "bachelor-international-business-esdes"], photo: STUDENTS.lineUp },
  { id: "english", label: "English first", hint: "Build your English level by level before you choose", Icon: Languages, to: "Your next step", slugs: ["intensive-english-programme"], photo: STUDENTS.classRow },
];

/** The little map line: Vientiane on the left, the goal on the right, a plane flying the arc. */
function RouteLine({ to, local }: { to: string; local: boolean }) {
  const d = local ? "M 24 40 C 90 10, 170 10, 236 40" : "M 24 52 C 80 -6, 180 -6, 236 30";
  return (
    <div className="flex items-center gap-3 text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-fg-muted">
      <span className="inline-flex items-center gap-1.5 text-fg"><MapPin aria-hidden className="size-4 text-route" /> Vientiane</span>
      <svg aria-hidden viewBox="0 0 260 60" className="h-auto min-w-0 max-w-[460px] flex-1 overflow-visible">
        <path d={d} pathLength={1} fill="none" stroke="var(--line-strong)" strokeWidth="1.5" strokeDasharray="0.01 0.02" />
        <path key={d + to} d={d} pathLength={1} fill="none" stroke="var(--route)" strokeWidth="2.5" strokeLinecap="round" className="finder-route" />
        <g key={`p-${to}`} className="finder-plane" style={{ offsetPath: `path("${d}")` }}>
          <circle r="9" fill="var(--color-brand)" />
          <path d="M -4 -3 L 5 0 L -4 3 L -2 0 Z" fill="#fff" />
        </g>
      </svg>
      <span className="text-right text-fg">{to}</span>
    </div>
  );
}

/**
 * Act 2 — find your programme. One question, four answers: the visitor taps what they want and sees only the
 * programmes that fit, each with the few facts that decide it (how long, where, how much). Everything else is a
 * click away on the programme page.
 */
export function ProgrammeFinder({ programmes }: { programmes: FinderProgramme[] }) {
  const [goalId, setGoalId] = useState(GOALS[1].id);
  const goal = GOALS.find((g) => g.id === goalId) ?? GOALS[0];
  const bySlug = new Map(programmes.map((p) => [p.slug, p]));
  const shown = goal.slugs.map((s) => bySlug.get(s)).filter((p): p is FinderProgramme => Boolean(p));

  return (
    <section aria-labelledby="programmes-title" className="bg-bg text-fg relative overflow-hidden">
      <div className="container-x section-y">
        <div className="max-w-3xl">
          <p className="eyebrow eyebrow-rule">Find your programme</p>
          <h2 id="programmes-title" className="font-display mt-5 text-[clamp(2.25rem,4.8vw,4rem)] leading-[1] text-fg text-balance">
            Where do you want to <span className="text-blue">graduate?</span>
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-fg-muted text-pretty">Choose one. We&rsquo;ll show you the programmes that fit, and how long and how much.</p>
        </div>

        <div role="tablist" aria-label="Where do you want to graduate?" className="mt-10 grid grid-cols-2 gap-3 lg:mt-14 lg:grid-cols-4">
          {GOALS.map((g) => {
            const active = g.id === goal.id;
            return (
              <button
                key={g.id}
                role="tab"
                id={`goal-${g.id}`}
                aria-selected={active}
                aria-controls="goal-panel"
                type="button"
                onClick={() => setGoalId(g.id)}
                className={cn(
                  "group relative flex min-h-[7.5rem] flex-col items-start gap-3 rounded-[var(--radius-lg)] border p-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-[var(--dur)] ease-[var(--ease-out)] sm:p-5",
                  active ? "border-blue bg-blue text-white shadow-[0_24px_50px_-24px_rgb(11_55_158/0.7)]" : "border-line bg-bg-raised hover:-translate-y-0.5 hover:border-blue/50",
                )}
              >
                <span className={cn("flex size-11 items-center justify-center rounded-full transition-colors", active ? "bg-white text-blue" : "bg-blue/8 text-blue group-hover:bg-blue group-hover:text-white")}>
                  <g.Icon aria-hidden className="size-5" strokeWidth={2} />
                </span>
                <span className="font-display text-[1.0625rem] leading-tight sm:text-[1.25rem]">{g.label}</span>
                <span className={cn("hidden text-[0.875rem] leading-snug sm:block", active ? "text-white/80" : "text-fg-muted")}>{g.hint}</span>
                {active ? <span aria-hidden className="absolute inset-x-5 -bottom-px h-1 rounded-full bg-brand" /> : null}
              </button>
            );
          })}
        </div>

        <div id="goal-panel" role="tabpanel" aria-labelledby={`goal-${goal.id}`} className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-12 lg:gap-8">
          <div key={`photo-${goal.id}`} className="anim-fade-up relative hidden overflow-hidden rounded-[var(--radius-lg)] lg:col-span-4 lg:block">
            <Image src={goal.photo.src} alt={goal.photo.alt} fill sizes="30vw" className="object-cover" style={{ objectPosition: goal.photo.position }} />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(25_31_96/0.8),transparent_55%)]" />
            <span className="absolute inset-x-0 bottom-0 p-5 text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-white/85">{goal.photo.caption}</span>
          </div>

          <div className="lg:col-span-8">
            <RouteLine to={goal.to} local={goal.id === "laos"} />
            <ul key={goal.id} className={cn("mt-5 grid gap-4", shown.length > 1 && "md:grid-cols-2")}>
              {shown.map((p, i) => (
                <li key={p.slug} className="anim-fade-up" style={{ animationDelay: `${i * 90}ms` }}>
                  <Link href={`/programmes/${p.slug}`} className="group flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-bg-raised p-5 shadow-[0_20px_50px_-34px_rgb(25_31_96/0.45)] transition-[border-color,transform,box-shadow] duration-[var(--dur)] ease-[var(--ease-out)] hover:-translate-y-1 hover:border-blue hover:shadow-[0_28px_60px_-30px_rgb(11_55_158/0.5)] sm:p-6">
                    <span className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-brand-soft">{p.awardingBody}</span>
                    <span className="font-display mt-2 text-[clamp(1.375rem,2.2vw,1.75rem)] leading-[1.1] text-fg text-balance">{p.name}</span>
                    <span className="mt-3 line-clamp-2 text-[0.9375rem] leading-relaxed text-fg-muted">{p.summary}</span>
                    <dl className="mt-5 grid gap-2.5 border-t border-line pt-4 text-[0.9375rem]">
                      {[
                        { Icon: Clock, k: "How long", v: p.duration },
                        { Icon: MapPin, k: "Where", v: p.where },
                        { Icon: Wallet, k: "Cost", v: p.cost ?? "Ask an advisor" },
                      ]
                        .filter((f) => f.v)
                        .map((f) => (
                          <div key={f.k} className="flex items-start gap-3">
                            <dt className="flex w-24 shrink-0 items-center gap-2 text-fg-subtle"><f.Icon aria-hidden className="size-4 text-blue" /> {f.k}</dt>
                            <dd className="min-w-0 font-medium text-fg">{f.v}</dd>
                          </div>
                        ))}
                    </dl>
                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-[0.9375rem] font-semibold text-blue">
                      Explore the programme <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-line pt-8">
          <Button href="/programmes" arrow="right" variant="secondary">
            Compare all programmes
          </Button>
          <Link href="/pathway-explorer" className="inline-flex min-h-11 items-center gap-2.5 text-[0.9375rem] font-semibold text-fg hover:text-blue">
            <Compass aria-hidden className="size-5 text-route" /> Not sure yet? Answer three questions
            <ArrowRight aria-hidden className="size-4" />
          </Link>
          <span className="inline-flex items-center gap-2 text-[0.9375rem] text-fg-muted">
            <GraduationCap aria-hidden className="size-5 text-blue" /> Official NCUK Study Centre in Laos
          </span>
        </div>
      </div>
    </section>
  );
}
