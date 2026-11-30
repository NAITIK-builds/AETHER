"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ACHIEVEMENTS } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

export default function AchievementsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-achievement-row]", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 75%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="relative z-10 mx-auto max-w-6xl px-6 py-28 sm:px-10 sm:py-36 lg:px-14"
    >
      <div className="mb-14 flex items-center gap-4 border-b border-[#555555]/40 pb-4">
        <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
          SECTION 04
        </span>
        <span className="h-px flex-1 bg-[#555555]/30" />
        <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
          ACHIEVEMENTS &amp; RESEARCH
        </span>
      </div>

      <h2 className="mb-14 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
        MILESTONES &amp; RESEARCH.
      </h2>

      <div className="relative border-l border-[#555555]/50 pl-6 sm:pl-10">
        {ACHIEVEMENTS.map((item) => (
          <div
            key={item.index}
            data-achievement-row
            className="group relative border-b border-[#555555]/30 py-7 last:border-b-0 sm:py-9"
          >
            {/* Timeline node dot */}
            <span
              aria-hidden="true"
              className="absolute -left-[29px] top-9 h-2 w-2 rounded-full border border-[#555555] bg-[#050505] transition-colors duration-300 group-hover:border-white group-hover:bg-white sm:-left-[45px] sm:top-11"
            />

            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-baseline">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#999999]">
                  <span>{item.index}</span>
                  <span className="text-[#555555]">—</span>
                  <span>{item.yearOrTag}</span>
                </div>
                <h3 className="text-xl font-light tracking-tight text-white transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">
                  {item.title}
                </h3>
              </div>

              <div className="flex flex-col items-start gap-2 md:items-end">
                <p className="font-mono text-xs text-[#999999] md:text-right">
                  {item.context}
                </p>
                {item.link && (
                  <a
                    href={item.link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#555555]/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-[#050505]"
                  >
                    <span>{item.link.label}</span>
                    <span>↗</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
