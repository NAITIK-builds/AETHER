"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import CustomCursor from "./CustomCursor";
import PagePreloader from "./PagePreloader";
import Navigation from "./Navigation";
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
      <PagePreloader onReady={() => setHeroReady(true)} />
      <CustomCursor />

      <WebGLErrorBoundary>
        <ParticleScene ready={heroReady} />
      </WebGLErrorBoundary>

      <Navigation ready={heroReady} />

      <main className="relative z-10">
        <HeroSection ready={heroReady} />
        <div className="md:pl-44 lg:pl-52 2xl:pl-0">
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
