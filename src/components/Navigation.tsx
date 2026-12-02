"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { NAV_ITEMS } from "@/data/portfolio";
import type { BotBeat } from "@/lib/particleSculptor";

interface NavigationProps {
  ready?: boolean;
  botBeat?: BotBeat;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Navigation({
  ready = true,
  botBeat = null,
}: NavigationProps) {
  const [activeId, setActiveId] = useState<string>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [botWaveIdx, setBotWaveIdx] = useState<number>(-1);

  useEffect(() => {
    if (botBeat !== "nav") {
      setBotWaveIdx(-1);
      return;
    }
    let idx = 0;
    setBotWaveIdx(0);
    const id = setInterval(() => {
      idx = (idx + 1) % NAV_ITEMS.length;
      setBotWaveIdx(idx);
    }, 450);
    return () => clearInterval(id);
  }, [botBeat]);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.0005,
  });

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleNavigate = (href: string) => {
    setMobileOpen(false);
    const targetId = href.replace("#", "");
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Desktop minimal vertical left-rail navigation */}
      <motion.nav
        aria-label="Primary navigation"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.5, delay: 0.25, ease: EASE }}
        className="fixed left-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-start md:flex lg:left-12 xl:left-14"
      >
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={ready ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
          transition={{ duration: 0.6, delay: 0.28, ease: EASE }}
          className="mb-3 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.26em] text-[#555555]"
        >
          <span className="h-1 w-1 rounded-full bg-[#555555]" />
          <span>INDEX</span>
        </motion.div>

        <div className="relative flex flex-col gap-1 border-l border-[#555555]/30 pl-4">
          {/* GPU-smoothed vertical scroll-progress hairline */}
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[1px] top-0 h-full w-[1px] origin-top rounded-full bg-white/50 will-change-transform"
            style={{ scaleY: smoothProgress }}
          />
          {NAV_ITEMS.map((item, idx) => {
            const isActive = activeId === item.id;
            const isBotPoking = botWaveIdx === idx;
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, x: -14 }}
                animate={
                  !ready
                    ? { opacity: 0, x: -14 }
                    : isBotPoking
                    ? { opacity: 1, x: 8, rotate: 0 }
                    : botBeat === "bored_juggle"
                    ? {
                        opacity: 1,
                        x: idx % 2 === 0 ? 12 : -4,
                        rotate: idx % 2 === 0 ? 4 : -4,
                      }
                    : botBeat === "bored_dizzy"
                    ? {
                        opacity: 1,
                        x: Math.sin(idx * 1.1) * 6,
                        rotate: idx % 2 === 0 ? -3 : 3,
                      }
                    : { opacity: 1, x: 0, rotate: 0 }
                }
                transition={
                  isBotPoking
                    ? { type: "spring", stiffness: 160, damping: 18 }
                    : botBeat === "bored_juggle" || botBeat === "bored_dizzy"
                    ? { type: "spring", stiffness: 100, damping: 16 }
                    : {
                        duration: 0.55,
                        delay: ready ? 0 : 0.32 + idx * 0.055,
                        ease: EASE,
                      }
                }
                onClick={() => handleNavigate(item.href)}
                className="group relative flex items-center gap-2.5 rounded-sm py-1.5 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-rail"
                    transition={{ type: "spring", stiffness: 300, damping: 28 }}
                    className="absolute -left-[17.5px] top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-white"
                  />
                )}

                <span
                  className={`font-mono text-[10px] transition-colors duration-300 ${
                    isActive || isBotPoking
                      ? "text-white"
                      : "text-[#555555] group-hover:text-[#999999]"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>

                <span
                  aria-hidden="true"
                  className={`h-px transition-all duration-300 ${
                    isActive || isBotPoking
                      ? "w-3 bg-white"
                      : "w-0 bg-[#999999] group-hover:w-2.5"
                  }`}
                />

                <span
                  className={`font-mono text-[11px] uppercase tracking-[0.18em] transition-all duration-300 ${
                    isActive || isBotPoking
                      ? "text-white"
                      : "text-[#888888] group-hover:text-white"
                  }`}
                >
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.nav>

      {/* Mobile floating menu trigger */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
        className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 md:hidden"
      >
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="flex items-center gap-2.5 rounded-full border border-[#555555] bg-[#050505]/95 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-white transition-colors hover:border-white"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${mobileOpen ? "bg-[#999999]" : "bg-white"
              }`}
          />
          {mobileOpen ? "CLOSE" : "MENU"}
        </button>
      </motion.div>

      {/* Mobile full-screen monochrome navigation overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#050505]/98 px-7 pb-24 pt-12 md:hidden"
          >
            <div className="flex items-center justify-between border-b border-[#555555]/40 pb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#999999]">
                NAVIGATION
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#555555]">
                01 — 06
              </span>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeId === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.045, duration: 0.35 }}
                    onClick={() => handleNavigate(item.href)}
                    className="group flex items-baseline justify-between border-b border-white/10 py-3 text-left"
                  >
                    <span
                      className={`text-3xl font-light tracking-tight transition-colors ${isActive ? "text-white" : "text-[#999999] group-hover:text-white"
                        }`}
                    >
                      {item.label}
                    </span>
                    <span className="font-mono text-xs text-[#555555]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </motion.button>
                );
              })}
            </nav>

            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#555555]">
              NAITIK VISHWAKARMA
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
