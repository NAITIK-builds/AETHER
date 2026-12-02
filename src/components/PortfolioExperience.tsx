"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import CustomCursor from "./CustomCursor";
import PagePreloader from "./PagePreloader";
import Navigation from "./Navigation";
import SmoothScroll from "./SmoothScroll";
import HeroSection from "./HeroSection";
import AboutSection from "./AboutSection";
import SkillsSection from "./SkillsSection";
import ProjectsSection from "./ProjectsSection";
import AchievementsSection from "./AchievementsSection";
import ContactSection from "./ContactSection";
import type { BotBeat, SectionId } from "@/lib/particleSculptor";

const ParticleScene = dynamic(() => import("./ParticleScene"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[#050505]"
    />
  ),
});

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-[#050505]"
        />
      );
    }
    return this.props.children;
  }
}

const SECTION_EXPLORE_POOLS: Record<
  SectionId,
  Exclude<BotBeat, null | "welcome">[]
> = {
  home: [
    "hello",
    "wander_name",
    "contact",
    "nav",
    "scroll",
    "bump_statement",
  ],
  about: ["about_bio", "about_p2", "about_bca"],
  skills: ["skills_prog", "skills_fe", "skills_be", "skills_other"],
  projects: ["proj_papr", "proj_artery", "proj_civitas"],
  achievements: ["ach_leet", "ach_ieee", "ach_gtss", "ach_certs"],
  contact: [
    "contact_build",
    "contact_email",
    "contact_github",
    "contact_linkedin",
  ],
};

const SECTION_BORED_POOLS: Record<
  SectionId,
  Exclude<BotBeat, null | "welcome">[]
> = {
  home: ["bored_wander", "bored_juggle", "bored_dizzy", "bored_nap"],
  about: ["bored_wander", "bored_dizzy", "bored_nap"],
  skills: ["bored_wander", "bored_nap"],
  projects: ["bored_wander", "bored_nap"],
  achievements: ["bored_wander", "bored_dizzy", "bored_nap"],
  contact: ["bored_wander", "bored_nap"],
};

function shufflePool(
  pool: Exclude<BotBeat, null | "welcome">[],
  avoidFirst: Exclude<BotBeat, null | "welcome"> | null
): Exclude<BotBeat, null | "welcome">[] {
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (avoidFirst && arr[0] === avoidFirst && arr.length > 1) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

export default function PortfolioExperience() {
  const [heroReady, setHeroReady] = useState(false);
  const [botBeat, setBotBeat] = useState<BotBeat>(null);

  const activeSectionRef = useRef<SectionId>("home");
  const botBeatRef = useRef<BotBeat>(null);
  botBeatRef.current = botBeat;
  const wakingRef = useRef(false);
  const exploredSectionRef = useRef<SectionId>("home");
  const exploreQueueRef = useRef<Exclude<BotBeat, null | "welcome">[]>([]);
  const boredQueueRef = useRef<Exclude<BotBeat, null | "welcome">[]>([]);
  const exploreDoneRef = useRef(false);
  const lastBeatRef = useRef<Exclude<BotBeat, null | "welcome"> | null>(null);

  // Track which section is currently in view so the Bot explores that section first
  useEffect(() => {
    const ids: SectionId[] = [
      "home",
      "about",
      "skills",
      "projects",
      "achievements",
      "contact",
    ];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const nextSec = entry.target.id as SectionId;
            if (activeSectionRef.current !== nextSec) {
              activeSectionRef.current = nextSec;
              // Reset exploration phase when entering a new section
              exploreDoneRef.current = false;
              exploreQueueRef.current = [];
              boredQueueRef.current = [];
            }
          }
        }
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!heroReady) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    let cycleTimer: ReturnType<typeof setInterval> | null = null;
    let wakeTimer: ReturnType<typeof setTimeout> | null = null;

    const triggerNext = () => {
      const sec = activeSectionRef.current;

      // Ensure queues match current section
      if (exploredSectionRef.current !== sec) {
        exploredSectionRef.current = sec;
        exploreDoneRef.current = false;
        exploreQueueRef.current = [];
        boredQueueRef.current = [];
      }

      // Phase 1: Explore all section-specific items first
      if (!exploreDoneRef.current) {
        if (exploreQueueRef.current.length === 0) {
          const explorePool = SECTION_EXPLORE_POOLS[sec];
          exploreQueueRef.current = shufflePool(
            explorePool,
            lastBeatRef.current
          );
          // On Hero, always greet with "hello" first if starting fresh
          if (sec === "home" && !lastBeatRef.current) {
            const helloIdx = exploreQueueRef.current.indexOf("hello");
            if (helloIdx > 0) {
              [exploreQueueRef.current[0], exploreQueueRef.current[helloIdx]] = [
                exploreQueueRef.current[helloIdx],
                exploreQueueRef.current[0],
              ];
            }
          }
        }

        const picked = exploreQueueRef.current.shift()!;
        if (exploreQueueRef.current.length === 0) {
          exploreDoneRef.current = true;
        }
        lastBeatRef.current = picked;
        setBotBeat(picked);
        return;
      }

      // Phase 2: Only after exploring the whole section, show bored animations
      if (boredQueueRef.current.length === 0) {
        const boredPool = SECTION_BORED_POOLS[sec];
        boredQueueRef.current = shufflePool(boredPool, lastBeatRef.current);
        // Save nap for the end of the bored cycle
        const napIdx = boredQueueRef.current.indexOf("bored_nap");
        if (napIdx !== -1 && napIdx < boredQueueRef.current.length - 1) {
          boredQueueRef.current.splice(napIdx, 1);
          boredQueueRef.current.push("bored_nap");
        }
      }

      const boredPicked = boredQueueRef.current.shift()!;
      lastBeatRef.current = boredPicked;
      setBotBeat(boredPicked);
    };

    const startBotSequence = () => {
      if (wakingRef.current) return;
      exploreDoneRef.current = false;
      exploreQueueRef.current = [];
      boredQueueRef.current = [];
      triggerNext();
      if (cycleTimer) clearInterval(cycleTimer);
      cycleTimer = setInterval(triggerNext, 7200);
    };

    const handleActivity = () => {
      if (
        botBeatRef.current &&
        botBeatRef.current !== "welcome" &&
        !wakingRef.current
      ) {
        wakingRef.current = true;
        if (cycleTimer) {
          clearInterval(cycleTimer);
          cycleTimer = null;
        }
        setBotBeat("welcome");
        if (wakeTimer) clearTimeout(wakeTimer);
        wakeTimer = setTimeout(() => {
          wakingRef.current = false;
          setBotBeat(null);
          if (idleTimer) clearTimeout(idleTimer);
          idleTimer = setTimeout(startBotSequence, 6000);
        }, 2200);
        return;
      }

      if (wakingRef.current) return;

      if (cycleTimer) {
        clearInterval(cycleTimer);
        cycleTimer = null;
      }
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(startBotSequence, 6000);
    };

    idleTimer = setTimeout(startBotSequence, 6000);
    const events: (keyof WindowEventMap)[] = [
      "pointermove",
      "pointerdown",
      "wheel",
      "keydown",
      "touchstart",
      "scroll",
    ];
    events.forEach((ev) =>
      window.addEventListener(ev, handleActivity, { passive: true })
    );

    return () => {
      if (idleTimer) clearTimeout(idleTimer);
      if (cycleTimer) clearInterval(cycleTimer);
      if (wakeTimer) clearTimeout(wakeTimer);
      events.forEach((ev) => window.removeEventListener(ev, handleActivity));
    };
  }, [heroReady]);

  const lowerVeilClass =
    botBeat !== null
      ? "bg-[#050505]/25"
      : "bg-[#050505]/60";

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-clip bg-[#050505] text-white">
      <SmoothScroll />
      <PagePreloader onReady={() => setHeroReady(true)} />
      <CustomCursor />

      <WebGLErrorBoundary>
        <ParticleScene ready={heroReady} botBeat={botBeat} />
      </WebGLErrorBoundary>

      <Navigation ready={heroReady} botBeat={botBeat} />

      <main className="relative z-10">
        <HeroSection ready={heroReady} botBeat={botBeat} />
        <div
          className={`relative transition-colors duration-700 md:pl-44 lg:pl-52 2xl:pl-0 ${lowerVeilClass}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-28 h-28 bg-gradient-to-b from-transparent to-[#050505]/60"
          />
          <AboutSection botBeat={botBeat} />
          <SkillsSection botBeat={botBeat} />
          <ProjectsSection botBeat={botBeat} />
          <AchievementsSection botBeat={botBeat} />
          <ContactSection botBeat={botBeat} />
        </div>
      </main>
    </div>
    </MotionConfig>
  );
}
