"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface RingParticle {
  baseAngle: number;
  radialOffset: number;
  size: number;
  phase: number;
}

interface PagePreloaderProps {
  onReady?: () => void;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function PagePreloader({ onReady }: PagePreloaderProps) {
  const [visible, setVisible] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      onReadyRef.current?.();
      return;
    }

    const start = performance.now();
    const duration = 1750;
    let rafId = 0;
    let completed = false;
    let lastDisplayedPct = -1;

    // Seeded particle ring nodes
    const nodeCount = 210;
    const nodes: RingParticle[] = Array.from({ length: nodeCount }, (_, i) => {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      return {
        baseAngle: (i / nodeCount) * Math.PI * 2 + (r1 - 0.5) * 0.05,
        radialOffset: (r2 - 0.5) * 16,
        size: 0.7 + r1 * 1.1,
        phase: r2 * Math.PI * 2,
      };
    });

    const syncCanvasSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return 360;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const displaySize = Math.min(window.innerWidth * 0.82, 380);
      const targetW = Math.round(displaySize * dpr);
      if (canvas.width !== targetW) {
        canvas.width = targetW;
        canvas.height = targetW;
        canvas.style.width = `${displaySize}px`;
        canvas.style.height = `${displaySize}px`;
      }
      return displaySize;
    };

    syncCanvasSize();
    window.addEventListener("resize", syncCanvasSize, { passive: true });

    const renderFrame = (now: number) => {
      const elapsed = now - start;
      const tNorm = Math.min(1, elapsed / duration);

      // Silky S-curve ease-in-out sine blended with gentle deceleration
      const sineEase = 0.5 - 0.5 * Math.cos(tNorm * Math.PI);
      const eased = sineEase * 0.65 + (1 - Math.pow(1 - tNorm, 2.2)) * 0.35;
      const pct = Math.min(100, Math.round(eased * 100));

      // Direct DOM text update avoids React re-render overhead during 60/120fps loop
      if (pct !== lastDisplayedPct && percentRef.current) {
        lastDisplayedPct = pct;
        percentRef.current.textContent = `${String(pct).padStart(3, "0")}%`;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const displaySize = parseFloat(canvas.style.width) || 360;
        const ctx = canvas.getContext("2d");

        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, displaySize, displaySize);

          const cx = displaySize / 2;
          const cy = displaySize / 2;
          const outerRadius = displaySize * 0.39;
          const tickRadius = displaySize * 0.245;
          const time = now * 0.001;

          // 1. Inner concentric radial tick ring with smooth sweep falloff
          const tickCount = 72;
          for (let i = 0; i < tickCount; i++) {
            const angle = (i / tickCount) * Math.PI * 2 - Math.PI / 2;
            const isCardinal = i % 18 === 0;
            const tickLen = isCardinal ? 6.5 : 3.5;
            const tickProgress = i / tickCount;
            const litBlend = 1 - smoothstep(eased - 0.06, eased + 0.02, tickProgress);

            const r1 = tickRadius - tickLen * 0.5;
            const r2 = tickRadius + tickLen * 0.5;
            const alpha = isCardinal
              ? 0.28 + litBlend * 0.32
              : 0.08 + litBlend * 0.24;

            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
            ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = isCardinal ? 1 : 0.75;
            ctx.stroke();
          }

          // 2. Outer organic particle constellation mesh ring
          const pts: { x: number; y: number; weight: number; size: number }[] = [];
          const sweepAngle = eased * Math.PI * 2;

          for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            const angle = n.baseAngle - Math.PI / 2 + time * 0.1;
            const normAngle =
              ((n.baseAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

            // Smooth feather at the leading sweep edge
            const sweepBlend =
              1 - smoothstep(sweepAngle - 0.25, sweepAngle + 0.45, normAngle);
            const activeArc = 0.38 + sweepBlend * 0.62;
            const wobble = Math.sin(time * 1.15 + n.phase) * 2.1;
            const r =
              outerRadius + n.radialOffset * (0.55 + activeArc * 0.48) + wobble;

            pts.push({
              x: cx + Math.cos(angle) * r,
              y: cy + Math.sin(angle) * r,
              weight: activeArc,
              size: n.size,
            });
          }

          const maxLinkDist = displaySize * 0.085;
          const maxLinkDistSq = maxLinkDist * maxLinkDist;
          ctx.lineWidth = 0.65;

          for (let i = 0; i < pts.length; i++) {
            const a = pts[i];
            for (let offset = 1; offset <= 10; offset++) {
              const j = (i + offset) % pts.length;
              const b = pts[j];
              const dx = a.x - b.x;
              const dy = a.y - b.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < maxLinkDistSq) {
                const distRatio = 1 - Math.sqrt(dSq) / maxLinkDist;
                const alpha = distRatio * 0.3 * Math.max(a.weight, b.weight);
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `rgba(228, 232, 240, ${alpha.toFixed(3)})`;
                ctx.stroke();
              }
            }
          }

          for (let i = 0; i < pts.length; i++) {
            const p = pts[i];
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${(0.3 + p.weight * 0.6).toFixed(2)})`;
            ctx.fill();
          }

          ctx.restore();
        }
      }

      if (tNorm < 1) {
        rafId = requestAnimationFrame(renderFrame);
      } else if (!completed) {
        completed = true;
        // Keep gentle orbital motion running during exit fade
        rafId = requestAnimationFrame(renderFrame);
        setTimeout(() => {
          setVisible(false);
          onReadyRef.current?.();
        }, 180);
      } else {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncCanvasSize);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.04,
            transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#050505]"
          aria-hidden="true"
        >
          <div className="relative flex items-center justify-center">
            <canvas ref={canvasRef} className="block" />

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                ref={percentRef}
                className="font-mono text-3xl font-extralight tracking-[0.14em] text-white/95 tabular-nums sm:text-4xl"
              >
                000%
              </span>
              <span className="mt-2 font-mono text-[10px] tracking-[0.2em] text-[#777777]">
                Loading Data
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
