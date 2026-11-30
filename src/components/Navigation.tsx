"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NAV_ITEMS } from "@/data/portfolio";

export default function Navigation() {
  const [activeId, setActiveId] = useState<string>("home");
  const [mobileOpen, setMobileOpen] = useState(false);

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
      {/* Desktop minimal floating pill navigation */}
      <motion.nav
        aria-label="Primary navigation"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed left-1/2 top-6 z-40 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-[#555555]/50 bg-[#050505]/90 px-3 py-1.5 md:flex"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.href)}
              className={`relative rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-300 ${
                isActive ? "text-[#050505]" : "text-[#999999] hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-full bg-white"
                />
              )}
              {item.label}
            </button>
          );
        })}
      </motion.nav>

      {/* Mobile floating menu trigger */}
      <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 md:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="flex items-center gap-2.5 rounded-full border border-[#555555] bg-[#050505]/95 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-white transition-colors hover:border-white"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              mobileOpen ? "bg-[#999999]" : "bg-white"
            }`}
          />
          {mobileOpen ? "CLOSE" : "MENU"}
        </button>
      </div>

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
                      className={`text-3xl font-light tracking-tight transition-colors ${
                        isActive ? "text-white" : "text-[#999999] group-hover:text-white"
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
              NAITIK VISHWAKARMA — 2026
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
