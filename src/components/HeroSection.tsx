"use client";

import { motion } from "framer-motion";
import { PORTFOLIO_COPY } from "@/data/portfolio";
import MagneticButton from "./MagneticButton";

export default function HeroSection() {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="home"
      className="relative z-10 flex min-h-[100svh] w-full flex-col justify-between px-6 pb-20 pt-7 sm:px-10 sm:py-9 md:pb-11 lg:px-14 lg:py-11"
    >
      {/* Top Row: Asymmetric Identity (Left) + Portfolio Label (Right) */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xs space-y-1.5"
        >
          <h1 className="text-sm font-bold tracking-[0.14em] text-white sm:text-base">
            {PORTFOLIO_COPY.name}
          </h1>
          <p className="text-xs font-medium tracking-[0.04em] text-[#999999] sm:text-sm">
            {PORTFOLIO_COPY.role}
          </p>
          <p className="pt-0.5 text-xs leading-relaxed text-[#999999]/90">
            {PORTFOLIO_COPY.tagline}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="self-start sm:text-right"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#999999] sm:text-[11px]">
            {PORTFOLIO_COPY.portfolioLabel}
          </span>
        </motion.div>
      </div>

      {/* Middle Row: Right-middle statement floating beside the central 3D particle human */}
      <div className="my-auto flex w-full items-center justify-end py-12">
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex max-w-[270px] items-start gap-3 sm:max-w-[300px] lg:mr-6"
        >
          <span
            aria-hidden="true"
            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-white"
          />
          <p className="text-xs leading-relaxed tracking-[0.01em] text-[#CCCCCC] sm:text-[13px]">
            {PORTFOLIO_COPY.heroStatement}
          </p>
        </motion.div>
      </div>

      {/* Bottom Row: Minimal Pill CTA (Left) + Scroll Cue (Right) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <MagneticButton
            onClick={() => scrollToSection("contact")}
            ariaLabel="Contact Naitik Vishwakarma"
            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-[#555555] bg-[#050505]/60 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.22em] text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-[#050505]"
          >
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span className="h-2 w-2 rounded-full bg-white transition-all duration-300 group-hover:scale-125 group-hover:bg-[#050505]" />
            </span>
            <span>{PORTFOLIO_COPY.heroCta}</span>
          </MagneticButton>
        </motion.div>

        <motion.button
          type="button"
          onClick={() => scrollToSection("about")}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.58, ease: [0.22, 1, 0.36, 1] }}
          className="group flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#999999] transition-colors duration-300 hover:text-white sm:text-[11px]"
        >
          <span className="transition-transform duration-300 group-hover:translate-y-0.5">
            {PORTFOLIO_COPY.scrollCue}
          </span>
        </motion.button>
      </div>
    </section>
  );
}
