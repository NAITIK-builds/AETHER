"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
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

export default function PortfolioExperience() {
  const [heroReady, setHeroReady] = useState(false);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#050505] text-white">
      <SmoothScroll />
      <PagePreloader onReady={() => setHeroReady(true)} />
      <CustomCursor />

      <WebGLErrorBoundary>
        <ParticleScene ready={heroReady} />
      </WebGLErrorBoundary>

      <Navigation ready={heroReady} />

      <main className="relative z-10">
        <HeroSection ready={heroReady} />
        <div className="relative bg-[#050505]/60 md:pl-44 lg:pl-52 2xl:pl-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-28 h-28 bg-gradient-to-b from-transparent to-[#050505]/60"
          />
          <AboutSection />
          <SkillsSection />
          <ProjectsSection />
          <AchievementsSection />
          <ContactSection />
        </div>
      </main>
    </div>
  );
}
