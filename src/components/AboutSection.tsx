"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PORTFOLIO_COPY, type BotBeat } from "@/data/portfolio";

interface AboutSectionProps {
  botBeat?: BotBeat;
}

const ABOUT_TAGS = ["BCA STUDENT", "FULL-STACK BUILDER", "CREATIVE WEB"] as const;
const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutSection({ botBeat = null }: AboutSectionProps) {
  const [activeTagIdx, setActiveTagIdx] = useState(-1);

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
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.75, ease: EASE }}
          className="lg:col-span-5"
        >
          <motion.div
            animate={
              botBeat === "about_bio"
                ? { rotate: [-1.4, 1.4], y: [-3, 2] }
                : { rotate: 0, y: 0 }
            }
            transition={
              botBeat === "about_bio"
                ? {
                    repeat: Infinity,
                    repeatType: "mirror",
                    duration: 2.4,
                    ease: "easeInOut",
                  }
                : { type: "spring", stiffness: 130, damping: 18 }
            }
            className="will-change-transform"
          >
            <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {PORTFOLIO_COPY.about.heading}
            </h2>
          </motion.div>
        </motion.div>

        <div className="space-y-7 lg:col-span-7">
          {PORTFOLIO_COPY.about.paragraphs.map((paragraph, idx) => {
            const isBotReading =
              (idx === 0 && botBeat === "about_bio") ||
              (idx === 1 && botBeat === "about_p2");
            return (
              <motion.p
                key={idx}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.75, delay: 0.08 * (idx + 1), ease: EASE }}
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
              </motion.p>
            );
          })}

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.75, delay: 0.24, ease: EASE }}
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
          </motion.div>
        </div>
      </div>
    </section>
  );
}
