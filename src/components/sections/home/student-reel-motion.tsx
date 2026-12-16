"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * The reel's sideways travel (≥ 1024px, motion allowed): the section is pinned below the header and vertical
 * scrolling moves the track from its first card to its last, with the red line under it showing how far along.
 */
export function StudentReelMotion() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>("[data-reel]");
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const track = section.querySelector<HTMLElement>("[data-reel-track]");
      const progress = section.querySelector<HTMLElement>("[data-reel-progress]");
      if (!track) return;
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top+=72",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (st) => progress && gsap.set(progress, { scaleX: st.progress }),
        },
      });
    });
    return () => mm.revert();
  }, []);
  return null;
}
