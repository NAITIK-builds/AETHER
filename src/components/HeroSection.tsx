"use client";

import { motion } from "framer-motion";
import { PORTFOLIO_COPY } from "@/data/portfolio";
import MagneticButton from "./MagneticButton";
import type { BotBeat } from "@/lib/particleSculptor";

interface HeroSectionProps {
  ready?: boolean;
  botBeat?: BotBeat;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export default function HeroSection({
  ready = true,
  botBeat = null,
}: HeroSectionProps) {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Smooth, symmetric mirror-loop poses (zero seam jumps!)
  const identityPose =
    botBeat === "wander_name"
      ? { rotate: [-1.5, 2.5], x: [6, 16], y: [2, 6], opacity: 1 }
      : botBeat === "bored_juggle"
      ? { rotate: [-4, 4.5], x: [-6, 16], y: [-8, 6], opacity: 1 }
      : botBeat === "bored_dizzy"
      ? { rotate: [-3, 3], x: [-4, 4], y: 0, opacity: 1 }
      : botBeat === "bored_nap"
      ? { rotate: -1.5, x: 0, y: 6, opacity: 0.72 }
      : { rotate: 0, x: 0, y: 0, opacity: 1 };

  const labelPose =
    botBeat === "bored_juggle"
      ? { rotate: [4.5, -5], x: [-16, 6], y: [6, -8], opacity: 1 }
      : botBeat === "bored_dizzy"
      ? { rotate: [3.5, -3.5], x: [4, -4], y: 0, opacity: 1 }
      : botBeat === "bored_nap"
      ? { rotate: 1, x: 0, y: 6, opacity: 0.72 }
      : { rotate: 0, x: 0, y: 0, opacity: 1 };

  const statementPose =
    botBeat === "bump_statement"
      ? { rotate: [-5, -2.5], x: [-24, -14], y: [-7, -2], opacity: 1 }
      : botBeat === "bored_juggle"
      ? { rotate: [-4.5, 4], x: [-18, 4], y: [8, -8], opacity: 1 }
      : botBeat === "bored_dizzy"
      ? { rotate: [-2.5, 2.5], x: 0, y: [-3, 3], opacity: 1 }
      : botBeat === "bored_nap"
      ? { rotate: 1, x: 0, y: 8, opacity: 0.7 }
      : { rotate: 0, x: 0, y: 0, opacity: 1 };

  const isLoopingPose =
    botBeat === "bored_juggle" ||
    botBeat === "bored_dizzy" ||
    botBeat === "wander_name" ||
    botBeat === "bump_statement";

  return (
    <section
      id="home"
      className="relative z-10 flex min-h-[100svh] w-full flex-col justify-between px-6 pb-20 pt-7 sm:px-10 sm:py-9 md:pb-11 lg:px-14 lg:py-11"
    >
      {/* Top Row: Editorial Identity (Left) + Portfolio Label (Right) */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <motion.div
          animate={ready ? identityPose : { opacity: 1 }}
          transition={
            isLoopingPose
              ? {
                  repeat: Infinity,
                  repeatType: "mirror",
                  duration: 2.2,
                  ease: "easeInOut",
                }
              : { type: "spring", stiffness: 120, damping: 18 }
          }
          className="max-w-sm space-y-2.5 will-change-transform"
        >
          <div className="space-y-1">
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "110%", opacity: 0 }}
                animate={
                  ready ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }
                }
                transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
                className="text-base font-semibold tracking-[0.2em] text-white sm:text-lg"
              >
                {PORTFOLIO_COPY.name}
              </motion.h1>
            </div>
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: "110%", opacity: 0 }}
                animate={
                  ready ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }
                }
                transition={{ duration: 0.7, delay: 0.16, ease: EASE }}
                className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B3B3B3] sm:text-xs"
              >
                {PORTFOLIO_COPY.role}
              </motion.p>
            </div>
          </div>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={ready ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.65, delay: 0.24, ease: EASE }}
            style={{ transformOrigin: "left" }}
            className="h-px w-10 bg-[#555555]/80"
          />

          <div className="overflow-hidden">
            <motion.p
              initial={{ y: "100%", opacity: 0 }}
              animate={
                ready ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }
              }
              transition={{ duration: 0.7, delay: 0.28, ease: EASE }}
              className="max-w-[260px] text-xs leading-relaxed text-[#888888]"
            >
              {PORTFOLIO_COPY.tagline}
            </motion.p>
          </div>
        </motion.div>

        <motion.div
          animate={ready ? labelPose : { opacity: 1 }}
          transition={
            botBeat === "bored_juggle" || botBeat === "bored_dizzy"
              ? {
                  repeat: Infinity,
                  repeatType: "mirror",
                  duration: 2.4,
                  ease: "easeInOut",
                }
              : { type: "spring", stiffness: 120, damping: 18 }
          }
          className="flex items-center gap-3 self-start will-change-transform sm:text-right"
        >
          <motion.span
            initial={{ scaleX: 0 }}
            animate={ready ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.65, delay: 0.2, ease: EASE }}
            style={{ transformOrigin: "right" }}
            className="hidden h-px w-8 bg-[#555555]/70 sm:inline-block"
          />
          <div className="overflow-hidden">
            <motion.span
              initial={{ y: "110%", opacity: 0 }}
              animate={
                ready ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }
              }
              transition={{ duration: 0.7, delay: 0.24, ease: EASE }}
              className="inline-block font-mono text-[10px] uppercase tracking-[0.24em] text-[#999999] sm:text-[11px]"
            >
              {PORTFOLIO_COPY.portfolioLabel}
            </motion.span>
          </div>
        </motion.div>
      </div>

      {/* Middle Row: Right-middle architectural monochrome statement */}
      <div className="my-auto flex w-full items-center justify-end py-12">
        <motion.div
          animate={ready ? statementPose : { opacity: 1 }}
          transition={
            isLoopingPose
              ? {
                  repeat: Infinity,
                  repeatType: "mirror",
                  duration: 2.3,
                  ease: "easeInOut",
                }
              : { type: "spring", stiffness: 120, damping: 18 }
          }
          className="w-full max-w-[280px] will-change-transform sm:max-w-[310px] lg:mr-4"
        >
          <div className="mb-3.5 flex items-center gap-3">
            <motion.span
              aria-hidden="true"
              initial={{ scale: 0, opacity: 0 }}
              animate={
                ready ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
              }
              transition={{ duration: 0.5, delay: 0.36, ease: EASE }}
              className="relative flex h-2 w-2 shrink-0 items-center justify-center rounded-full bg-white"
            >
              <span className="absolute h-4 w-4 animate-ping rounded-full border border-white/30 [animation-duration:2.8s]" />
            </motion.span>
            <motion.span
              initial={{ scaleX: 0 }}
              animate={ready ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 0.7, delay: 0.4, ease: EASE }}
              style={{ transformOrigin: "left" }}
              className="h-px flex-1 bg-white/20"
            />
          </div>

          <div className="overflow-hidden border-l border-white/15 pl-4">
            <motion.p
              initial={{ y: 24, opacity: 0 }}
              animate={ready ? { y: 0, opacity: 1 } : { y: 24, opacity: 0 }}
              transition={{ duration: 0.85, delay: 0.44, ease: EASE }}
              className="text-[13px] font-light leading-[1.75] tracking-[0.015em] text-[#888888] sm:text-[14px]"
            >
              Developer passionate about creating{" "}
              <span className="font-normal text-white">
                interactive digital experiences
              </span>
              , building{" "}
              <span className="font-normal text-white">useful products</span>,
              and solving{" "}
              <span className="font-normal text-white">
                real-world problems
              </span>{" "}
              through technology.
            </motion.p>
          </div>
        </motion.div>
      </div>

      {/* Bottom Row: Minimal Pill CTA (Left) + Scroll Cue (Right) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <motion.div
          initial={{ y: 18, opacity: 0 }}
          animate={
            !ready
              ? { y: 18, opacity: 0 }
              : botBeat === "contact"
              ? {
                  y: [-5, 1],
                  rotate: [-2.5, 2.5],
                  x: 0,
                  opacity: 1,
                }
              : botBeat === "bored_juggle"
              ? { x: [-4, 24], y: [-12, 2], rotate: [-5, 6], opacity: 1 }
              : botBeat === "bored_nap"
              ? { x: 0, y: 4, rotate: -2, opacity: 0.75 }
              : { y: 0, x: 0, rotate: 0, opacity: 1 }
          }
          transition={
            botBeat === "contact"
              ? {
                  repeat: Infinity,
                  repeatType: "mirror",
                  duration: 1.35,
                  ease: "easeInOut",
                }
              : botBeat === "bored_juggle"
              ? {
                  repeat: Infinity,
                  repeatType: "mirror",
                  duration: 2.2,
                  ease: "easeInOut",
                }
              : { type: "spring", stiffness: 120, damping: 18 }
          }
          className="will-change-transform"
        >
          <MagneticButton
            onClick={() => scrollToSection("contact")}
            ariaLabel="Contact Naitik Vishwakarma"
            className={`group relative inline-flex items-center gap-3 overflow-hidden rounded-full border bg-[#050505]/70 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.22em] text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-[#050505] ${
              botBeat === "contact" ? "border-white" : "border-[#555555]"
            }`}
          >
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span className="h-2 w-2 rounded-full bg-white transition-all duration-300 group-hover:scale-125 group-hover:bg-[#050505]" />
            </span>
            <span>{PORTFOLIO_COPY.heroCta}</span>
          </MagneticButton>
        </motion.div>

        <div className="overflow-visible">
          <motion.button
            type="button"
            onClick={() => scrollToSection("about")}
            initial={{ y: "110%", opacity: 0 }}
            animate={
              !ready
                ? { y: "110%", opacity: 0 }
                : botBeat === "scroll"
                ? { y: [-3, 5], x: 0, rotate: 0, opacity: 1 }
                : botBeat === "bored_juggle"
                ? { x: [-22, 4], y: [-10, 4], rotate: [6, -5], opacity: 1 }
                : botBeat === "bored_nap"
                ? { x: 0, y: 4, rotate: 2, opacity: 0.72 }
                : { y: "0%", x: 0, rotate: 0, opacity: 1 }
            }
            transition={
              botBeat === "scroll"
                ? {
                    repeat: Infinity,
                    repeatType: "mirror",
                    duration: 1.2,
                    ease: "easeInOut",
                  }
                : botBeat === "bored_juggle"
                ? {
                    repeat: Infinity,
                    repeatType: "mirror",
                    duration: 2.1,
                    ease: "easeInOut",
                  }
                : { type: "spring", stiffness: 120, damping: 18 }
            }
            className={`group flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] transition-colors duration-300 hover:text-white will-change-transform sm:text-[11px] ${
              botBeat === "scroll" ? "text-white" : "text-[#999999]"
            }`}
          >
            <span className="transition-transform duration-300 group-hover:translate-y-0.5">
              {PORTFOLIO_COPY.scrollCue}
            </span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
