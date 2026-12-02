"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import ParticlePortrait from "./ParticlePortrait";
import ParticleBackground from "./ParticleBackground";
import type { BotBeat } from "@/lib/particleSculptor";

function detectWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

function WebGLFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden bg-[#050505]"
    >
      <svg
        viewBox="0 0 400 460"
        className="h-[72vh] w-auto opacity-30"
        fill="none"
      >
        <defs>
          <radialGradient id="bustGlow" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#050505" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="185" fill="url(#bustGlow)" />
        <ellipse
          cx="200"
          cy="145"
          rx="58"
          ry="76"
          stroke="#ffffff"
          strokeOpacity="0.35"
          strokeDasharray="2 5"
        />
        <path
          d="M170 215 C170 245, 165 262, 130 282 C92 304, 65 340, 58 420 M230 215 C230 245, 235 262, 270 282 C308 304, 335 340, 342 420"
          stroke="#ffffff"
          strokeOpacity="0.28"
          strokeDasharray="2 5"
        />
      </svg>
    </div>
  );
}

export default function ParticleScene({
  ready = true,
  botBeat = null,
}: {
  ready?: boolean;
  botBeat?: BotBeat;
}) {
  const [mounted, setMounted] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const scrollProgressRef = useRef(0);
  const pointerNdcRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    setMounted(true);
    setWebglSupported(detectWebGL());

    const checkViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkViewport();

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) =>
      setReducedMotion(e.matches);
    motionQuery.addEventListener("change", onMotionChange);

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollProgressRef.current = Math.min(
        1,
        Math.max(0, window.scrollY / maxScroll)
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointerNdcRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
        active: true,
      };
    };

    const onPointerLeave = () => {
      pointerNdcRef.current.active = false;
    };

    onScroll();
    window.addEventListener("resize", checkViewport, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("resize", checkViewport);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, []);

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#050505]"
      />
    );
  }

  if (!webglSupported) {
    return <WebGLFallback />;
  }

  const portraitCount = isMobile ? 5200 : 13500;
  const bgCount = isMobile ? 600 : 1400;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[#050505]"
    >
      <Canvas
        camera={{ position: [0, 0.05, 4.55], fov: 42, near: 0.1, far: 40 }}
        dpr={[1, 1.75]}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#050505", 1);
        }}
      >
        <ParticleBackground
          count={bgCount}
          pointerNdcRef={pointerNdcRef}
          reducedMotion={reducedMotion}
        />
        <ParticlePortrait
          count={portraitCount}
          scrollProgressRef={scrollProgressRef}
          pointerNdcRef={pointerNdcRef}
          reducedMotion={reducedMotion}
          ready={ready}
          botBeat={botBeat}
        />
      </Canvas>
      <div className="vignette-overlay pointer-events-none absolute inset-0" />
    </div>
  );
}
