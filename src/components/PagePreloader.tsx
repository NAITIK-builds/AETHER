"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function PagePreloader() {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }

    let current = 0;
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 18) + 12;
      if (current >= 100) {
        setProgress(100);
        clearInterval(interval);
        setTimeout(() => setVisible(false), 260);
      } else {
        setProgress(current);
      }
    }, 65);

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-[#050505] px-6 py-8 sm:px-12 sm:py-10"
          aria-hidden="true"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#999999]">
              NAITIK VISHWAKARMA
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#999999]">
              2026
            </span>
          </div>

          <div className="flex items-end justify-between">
            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#555555]">
                INITIALIZING PARTICLE FIELD
              </p>
              <div className="h-px w-48 overflow-hidden bg-[#222222] sm:w-64">
                <div
                  className="h-full bg-white transition-all duration-150 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <span className="font-mono text-2xl font-light tracking-tight text-white sm:text-4xl">
              {String(progress).padStart(3, "0")}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
