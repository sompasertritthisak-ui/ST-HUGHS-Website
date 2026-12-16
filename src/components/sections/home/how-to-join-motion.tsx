"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * The join steps: the red line grows with scroll; a step lights up (and its photograph shows) once the line passes
 * its icon. Under reduced motion every step is shown lit and the line is drawn in full.
 */
export function HowToJoinMotion() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>("[data-join]");
    if (!section) return;
    const line = section.querySelector<HTMLElement>("[data-join-line]");
    const steps = Array.from(section.querySelectorAll<HTMLElement>("[data-join-step]"));
    const photos = Array.from(section.querySelectorAll<HTMLElement>("[data-join-photo]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      steps.forEach((s) => s.classList.add("is-reached"));
      if (line) line.style.transform = "scaleY(1)";
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const show = (n: number) => {
      steps.forEach((s, i) => s.classList.toggle("is-reached", i <= n));
      photos.forEach((p, i) => p.classList.toggle("opacity-0", i !== n));
      photos.forEach((p, i) => p.classList.toggle("opacity-100", i === n));
    };
    const list = steps[0]?.parentElement;
    const ctx = gsap.context(() => {
      gsap.to(line, { scaleY: 1, ease: "none", scrollTrigger: { trigger: list, start: "top 65%", end: "bottom 65%", scrub: 0.6 } });
      steps.forEach((s, i) =>
        ScrollTrigger.create({ trigger: s, start: "top 65%", onEnter: () => show(i), onLeaveBack: () => show(Math.max(0, i - 1)) }),
      );
    }, section);
    return () => ctx.revert();
  }, []);
  return null;
}
