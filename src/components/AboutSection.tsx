"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { PORTFOLIO_COPY, type BotBeat } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger);

interface AboutSectionProps {
  botBeat?: BotBeat;
}

const ABOUT_TAGS = ["BCA STUDENT", "FULL-STACK BUILDER", "CREATIVE WEB"] as const;

export default function AboutSection({ botBeat = null }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeTagIdx, setActiveTagIdx] = useState(-1);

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

  useEffect(() => {
    if (botBeat !== "about_bca") {
      setActiveTagIdx(-1);
      return;
    }
    let idx = 0;
    setActiveTagIdx(0);
    const id = setInterval(() => {
      idx = (idx + 1) % ABOUT_TAGS.length;
      setActiveTagIdx(idx);
    }, 950);
    return () => clearInterval(id);
  }, [botBeat]);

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
        <motion.div
          animate={
            botBeat === "about_bio"
              ? { rotate: [-1.5, 1.5, -1.5], y: [0, -3, 0] }
              : { rotate: 0, y: 0 }
          }
          transition={
            botBeat === "about_bio"
              ? { repeat: Infinity, duration: 2.0, ease: "easeInOut" }
              : { type: "spring", stiffness: 180, damping: 18 }
          }
          className="lg:col-span-5"
        >
          <h2
            data-about-reveal
            className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            {PORTFOLIO_COPY.about.heading}
          </h2>
        </motion.div>

        <div className="space-y-7 lg:col-span-7">
          {PORTFOLIO_COPY.about.paragraphs.map((paragraph, idx) => {
            const isBotReading =
              (idx === 0 && botBeat === "about_bio") ||
              (idx === 1 && botBeat === "about_p2");
            return (
              <p
                key={idx}
                data-about-reveal
                className={`leading-relaxed transition-all duration-500 ${
                  idx === 0
                    ? isBotReading
                      ? "translate-x-1 text-xl font-light text-white sm:text-2xl sm:leading-relaxed"
                      : "text-xl font-light text-white sm:text-2xl sm:leading-relaxed"
                    : isBotReading
                    ? "translate-x-1 text-base font-normal text-white sm:text-lg sm:leading-relaxed"
                    : "text-base font-normal text-[#B5B5B5] sm:text-lg sm:leading-relaxed"
                }`}
              >
                {paragraph}
              </p>
            );
          })}

          <div
            data-about-reveal
            className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#555555]/30 pt-7 font-mono text-xs uppercase tracking-[0.18em] text-[#999999]"
          >
            {ABOUT_TAGS.map((tag, idx) => {
              const highlighted = activeTagIdx === idx;
              return (
                <span key={tag} className="inline-flex items-center gap-8">
                  <span
                    className={`inline-block transition-all duration-300 ${
                      highlighted ? "-translate-y-1 text-white" : ""
                    }`}
                  >
                    {tag}
                  </span>
                  {idx < ABOUT_TAGS.length - 1 && (
                    <span className="text-[#555555]">/</span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
