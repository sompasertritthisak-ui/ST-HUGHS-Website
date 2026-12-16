"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Motion for the student hero (see student-hero.tsx).
 *  • Pointer: the back cards turn a few degrees towards the cursor (fine pointers only).
 *  • Scroll (≥ 1024px): while the stage is pinned, the copy lifts away, the back cards fly apart into depth and the
 *    main photograph grows from its card into the whole screen, then the closing line rises over it.
 * Nothing runs under reduced motion; phones keep the still composition.
 */
export function StudentHeroMotion() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>("[data-student-hero]");
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    // Pointer tilt, eased towards the target each frame.
    const tilt = section.querySelector<HTMLElement>("[data-hero-tilt]");
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let raf = 0;
    const step = () => {
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      tilt?.style.setProperty("--fan-rx", `${now.y.toFixed(2)}deg`);
      tilt?.style.setProperty("--fan-ry", `${now.x.toFixed(2)}deg`);
      raf = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.01 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = (e.clientX / window.innerWidth - 0.5) * 10;
      target.y = (e.clientY / window.innerHeight - 0.5) * -8;
      if (!raf) raf = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const stage = section.querySelector<HTMLElement>("[data-hero-stage]");
      const slot = section.querySelector<HTMLElement>("[data-hero-slot]");
      const main = section.querySelector<HTMLElement>("[data-hero-main]");
      if (!stage || !slot || !main) return;
      const copy = section.querySelector("[data-hero-copy]");
      const flyers = gsap.utils.toArray<HTMLElement>("[data-hero-fly]", section);
      const reveal = section.querySelector("[data-hero-reveal]");
      const rect = () => {
        const s = slot.getBoundingClientRect();
        const st = stage.getBoundingClientRect();
        return { left: st.left - s.left, top: st.top - s.top, width: st.width, height: st.height };
      };

      gsap.set(reveal, { y: 40 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: section, start: "top top+=72", end: "bottom bottom", scrub: 0.9, invalidateOnRefresh: true },
      });
      tl.to(copy, { y: -90, autoAlpha: 0, duration: 0.3, ease: "power1.in" }, 0)
        .to(flyers, { x: (_, el: HTMLElement) => Number(el.dataset.heroFly) * window.innerWidth * 0.45, z: -500, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, 0.02)
        .to(section.querySelector("[data-hero-caption]"), { autoAlpha: 0, duration: 0.1 }, 0.1)
        .to(main, { left: () => rect().left, top: () => rect().top, width: () => rect().width, height: () => rect().height, borderRadius: 0, duration: 0.55, ease: "power2.inOut" }, 0.12)
        .to(section.querySelector("[data-hero-shade]"), { opacity: 1, duration: 0.3 }, 0.45)
        .to(reveal, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, 0.62)
        .to({}, { duration: 0.13 });
      return () => gsap.set([main, copy, ...flyers, reveal], { clearProps: "all" });
    });

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      mm.revert();
    };
  }, []);
  return null;
}
