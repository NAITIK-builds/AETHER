"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO_COPY } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-about-reveal]", {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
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
      id="about"
      ref={sectionRef}
      className="relative z-10 mx-auto max-w-6xl px-6 py-28 sm:px-10 sm:py-36 lg:px-14"
    >
      <div className="mb-12 flex items-center gap-4 border-b border-[#555555]/40 pb-4">
        <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
          SECTION {PORTFOLIO_COPY.about.index}
        </span>
        <span className="h-px flex-1 bg-[#555555]/30" />
        <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
          {PORTFOLIO_COPY.about.label}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2
            data-about-reveal
            className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            {PORTFOLIO_COPY.about.heading}
          </h2>
        </div>

        <div className="space-y-7 lg:col-span-7">
          {PORTFOLIO_COPY.about.paragraphs.map((paragraph, idx) => (
            <p
              key={idx}
              data-about-reveal
              className={`leading-relaxed ${
                idx === 0
                  ? "text-xl font-light text-white/95 sm:text-2xl sm:leading-relaxed"
                  : "text-base font-normal text-[#999999] sm:text-lg sm:leading-relaxed"
              }`}
            >
              {paragraph}
            </p>
          ))}

          <div
            data-about-reveal
            className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#555555]/30 pt-7 font-mono text-xs uppercase tracking-[0.18em] text-[#999999]"
          >
            <span>BCA STUDENT</span>
            <span className="text-[#555555]">/</span>
            <span>FULL-STACK BUILDER</span>
            <span className="text-[#555555]">/</span>
            <span>CREATIVE WEB</span>
          </div>
        </div>
      </div>
    </section>
  );
}
