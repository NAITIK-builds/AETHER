"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SKILL_GROUPS, type BotBeat } from "@/data/portfolio";

interface SkillsSectionProps {
  botBeat?: BotBeat;
}

const BEAT_CATEGORY_MAP: Partial<Record<Exclude<BotBeat, null>, string[]>> = {
  skills_prog: ["Programming"],
  skills_fe: ["Frontend"],
  skills_be: ["Backend", "Database"],
  skills_other: ["Other"],
};

const EASE = [0.16, 1, 0.3, 1] as const;

export default function SkillsSection({ botBeat = null }: SkillsSectionProps) {
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [botScanSkill, setBotScanSkill] = useState<string | null>(null);

  useEffect(() => {
    const activeCats = botBeat ? BEAT_CATEGORY_MAP[botBeat] : undefined;
    if (!activeCats) {
      setBotScanSkill(null);
      return;
    }
    const items = SKILL_GROUPS.filter((g) =>
      activeCats.includes(g.category)
    ).flatMap((g) => g.items);
    if (items.length === 0) return;

    let idx = 0;
    setBotScanSkill(items[0]);
    const id = setInterval(() => {
      idx = (idx + 1) % items.length;
      setBotScanSkill(items[idx]);
    }, 650);
    return () => clearInterval(id);
  }, [botBeat]);

  const activeCats = botBeat ? BEAT_CATEGORY_MAP[botBeat] : undefined;

  return (
    <section
      id="skills"
      className="relative z-10 mx-auto max-w-6xl px-6 py-28 sm:px-10 sm:py-36 lg:px-14"
    >
      <div className="mb-14 flex items-center gap-4 border-b border-[#555555]/40 pb-4">
        <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
          SECTION 02
        </span>
        <span className="h-px flex-1 bg-[#555555]/30" />
        <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
          SKILLS &amp; TECHNOLOGIES
        </span>
      </div>

      <div className="mb-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
          CORE STACK &amp; DISCIPLINES.
        </h2>
        <p className="max-w-sm text-sm text-[#999999]">
          Foundational systems programming paired with modern web architecture
          and problem solving.
        </p>
      </div>

      <div className="divide-y divide-[#555555]/40 border-y border-[#555555]/40">
        {SKILL_GROUPS.map((group, idx) => {
          const isCatFocused = activeCats?.includes(group.category) ?? false;
          return (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.65, delay: idx * 0.06, ease: EASE }}
              className="grid grid-cols-1 gap-5 py-7 transition-colors duration-300 md:grid-cols-12 md:items-baseline md:py-9"
            >
              <div className="flex items-baseline gap-4 md:col-span-4">
                <span
                  className={`font-mono text-xs transition-colors ${
                    isCatFocused ? "text-white" : "text-[#555555]"
                  }`}
                >
                  {group.index}
                </span>
                <h3
                  className={`font-mono text-xs uppercase tracking-[0.2em] transition-colors ${
                    isCatFocused ? "text-white" : "text-[#999999]"
                  }`}
                >
                  {group.category}
                </h3>
              </div>

              <div className="flex flex-wrap gap-x-8 gap-y-3 md:col-span-8">
                {group.items.map((skill) => {
                  const isBotScan = botScanSkill === skill;
                  const activeFocus =
                    hoveredSkill !== null ? hoveredSkill === skill : isBotScan;
                  const isDimmed =
                    (hoveredSkill !== null && hoveredSkill !== skill) ||
                    (hoveredSkill === null && activeCats && !isCatFocused);

                  return (
                    <span
                      key={skill}
                      onMouseEnter={() => setHoveredSkill(skill)}
                      onMouseLeave={() => setHoveredSkill(null)}
                      className={`group relative cursor-default text-2xl font-light tracking-tight transition-all duration-300 sm:text-3xl ${
                        isDimmed
                          ? "text-[#4A4A4A]"
                          : activeFocus
                          ? "-translate-y-1 text-white"
                          : "text-white hover:translate-x-1"
                      }`}
                    >
                      {skill}
                      <span
                        className={`absolute -bottom-1 left-0 h-px bg-white transition-all duration-300 ${
                          isBotScan ? "w-full" : "w-0 group-hover:w-full"
                        }`}
                      />
                    </span>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
