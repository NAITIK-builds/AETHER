"use client";

import { motion } from "framer-motion";
import { ACHIEVEMENTS, type BotBeat } from "@/data/portfolio";

interface AchievementsSectionProps {
  botBeat?: BotBeat;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AchievementsSection({
  botBeat = null,
}: AchievementsSectionProps) {
  return (
    <section
      id="achievements"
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
        {ACHIEVEMENTS.map((item, idx) => {
          const isBotTarget =
            (botBeat === "ach_leet" && item.index === "01") ||
            (botBeat === "ach_ieee" && item.index === "02") ||
            (botBeat === "ach_gtss" && item.index === "03") ||
            (botBeat === "ach_certs" &&
              (item.index === "04" || item.index === "05"));

          return (
            <motion.div
              key={item.index}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.65, delay: idx * 0.06, ease: EASE }}
              className="group relative border-b border-[#555555]/30 py-7 last:border-b-0 sm:py-9"
            >
              {/* Timeline node dot */}
              <span
                aria-hidden="true"
                className={`absolute -left-[29px] top-9 h-2 w-2 rounded-full border transition-all duration-300 sm:-left-[45px] sm:top-11 ${
                  isBotTarget
                    ? "scale-150 border-white bg-white"
                    : "border-[#555555] bg-[#050505] group-hover:border-white group-hover:bg-white"
                }`}
              />

              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-baseline">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#999999]">
                    <span>{item.index}</span>
                    <span className="text-[#555555]">—</span>
                    <span>{item.yearOrTag}</span>
                  </div>
                  <h3
                    className={`text-xl font-light tracking-tight text-white transition-transform duration-300 sm:text-2xl ${
                      isBotTarget ? "translate-x-2" : "group-hover:translate-x-1"
                    }`}
                  >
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
                      className={`inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors duration-300 ${
                        isBotTarget
                          ? "border-white bg-white text-[#050505]"
                          : "border-[#555555]/60 text-white hover:border-white hover:bg-white hover:text-[#050505]"
                      }`}
                    >
                      <span>{item.link.label}</span>
                      <span>↗</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
