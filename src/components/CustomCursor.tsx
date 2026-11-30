"use client";

import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hoverState, setHoverState] = useState<"default" | "interactive" | "project">("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!finePointer || reducedMotion) {
      return;
    }

    setEnabled(true);
    document.documentElement.classList.add("custom-cursor-active");

    const pos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const projectEl = target.closest('[data-cursor="project"]');
      const interactiveEl = target.closest(
        'a, button, [data-cursor="interactive"]'
      );

      if (projectEl) {
        setHoverState("project");
      } else if (interactiveEl) {
        setHoverState("interactive");
      } else {
        setHoverState("default");
      }
    };

    const onMouseLeave = () => {
      setVisible(false);
    };

    const tick = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.24;
      ringPos.y += (pos.y - ringPos.y) * 0.24;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const ringSize =
    hoverState === "project"
      ? "h-14 w-14 border-white/80 bg-white/5"
      : hoverState === "interactive"
      ? "h-10 w-10 border-white/90 bg-white/5"
      : "h-6 w-6 border-white/35";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[100] transition-opacity duration-300 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 rounded-full bg-white transition-[width,height,opacity] duration-200 ${
          hoverState === "default" ? "h-1.5 w-1.5 opacity-100" : "h-1 w-1 opacity-80"
        }`}
      />
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,border-color,background-color] duration-200 ${ringSize}`}
      >
        {hoverState === "project" && (
          <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-white">
            VIEW
          </span>
        )}
      </div>
    </div>
  );
}
