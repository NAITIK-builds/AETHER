"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface RingParticle {
  baseAngle: number;
  radialOffset: number;
  speed: number;
  size: number;
  phase: number;
}

interface PagePreloaderProps {
  onReady?: () => void;
}

export default function PagePreloader({ onReady }: PagePreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      onReadyRef.current?.();
      return;
    }

    const start = performance.now();
    const duration = 1350;
    let rafId = 0;
    let lastPct = -1;

    // Seeded particle ring nodes
    const nodeCount = 210;
    const nodes: RingParticle[] = Array.from({ length: nodeCount }, (_, i) => {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 45.164) * 43758.5453;
      const r3 = s3 - Math.floor(s3);
      return {
        baseAngle: (i / nodeCount) * Math.PI * 2 + (r1 - 0.5) * 0.06,
        radialOffset: (r2 - 0.5) * 18,
        speed: 0.14 + r3 * 0.18,
        size: 0.7 + r1 * 1.15,
        phase: r2 * Math.PI * 2,
      };
    });

    const renderFrame = (now: number) => {
      const elapsed = now - start;
      const tNorm = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic progress curve
      const eased = 1 - Math.pow(1 - tNorm, 2.4);
      const pct = Math.min(100, Math.round(eased * 100));

      progressRef.current = eased;
      if (pct !== lastPct) {
        lastPct = pct;
        setProgress(pct);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const displaySize = Math.min(window.innerWidth * 0.82, 380);
        if (canvas.width !== Math.round(displaySize * dpr)) {
          canvas.width = Math.round(displaySize * dpr);
          canvas.height = Math.round(displaySize * dpr);
          canvas.style.width = `${displaySize}px`;
          canvas.style.height = `${displaySize}px`;
        }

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

          // 1. Inner concentric radial tick ring (72 ticks, cardinal accents)
          const tickCount = 72;
          for (let i = 0; i < tickCount; i++) {
            const angle = (i / tickCount) * Math.PI * 2 - Math.PI / 2;
            const isCardinal = i % 18 === 0;
            const tickLen = isCardinal ? 6.5 : 3.5;
            const tickProgress = i / tickCount;
            const isLit = tickProgress <= eased;

            const r1 = tickRadius - tickLen * 0.5;
            const r2 = tickRadius + tickLen * 0.5;

            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
            ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
            ctx.strokeStyle = isCardinal
              ? "rgba(255, 255, 255, 0.55)"
              : isLit
              ? "rgba(255, 255, 255, 0.28)"
              : "rgba(255, 255, 255, 0.08)";
            ctx.lineWidth = isCardinal ? 1 : 0.75;
            ctx.stroke();
          }

          // 2. Outer organic particle constellation mesh ring
          const pts: { x: number; y: number; weight: number; size: number }[] = [];
          const sweepAngle = eased * Math.PI * 2;

          for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            const angle = n.baseAngle - Math.PI / 2 + time * 0.16;
            const normAngle =
              ((n.baseAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

            // Emphasize active clockwise sweep front
            const activeArc = normAngle <= sweepAngle + 0.35 ? 1.0 : 0.42;
            const wobble = Math.sin(time * 2.1 + n.phase) * 3.2;
            const r = outerRadius + n.radialOffset * (0.55 + activeArc * 0.55) + wobble;

            pts.push({
              x: cx + Math.cos(angle) * r,
              y: cy + Math.sin(angle) * r,
              weight: activeArc,
              size: n.size,
            });
          }

          // Connect nearby ring nodes into delicate monochrome mesh
          const maxLinkDist = displaySize * 0.085;
          const maxLinkDistSq = maxLinkDist * maxLinkDist;
          ctx.lineWidth = 0.65;

          for (let i = 0; i < pts.length; i++) {
            const a = pts[i];
            // Check local window around i plus wrap-around for O(N) performance
            for (let offset = 1; offset <= 10; offset++) {
              const j = (i + offset) % pts.length;
              const b = pts[j];
              const dx = a.x - b.x;
              const dy = a.y - b.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < maxLinkDistSq) {
                const distRatio = 1 - Math.sqrt(dSq) / maxLinkDist;
                const alpha = distRatio * 0.32 * Math.max(a.weight, b.weight);
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `rgba(225, 228, 238, ${alpha.toFixed(3)})`;
                ctx.stroke();
              }
            }
          }

          // Render crisp particle dots along the constellation ring
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i];
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${(0.35 + p.weight * 0.55).toFixed(2)})`;
            ctx.fill();
          }

          ctx.restore();
        }
      }

      if (tNorm < 1) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        setTimeout(() => {
          setVisible(false);
          onReadyRef.current?.();
        }, 160);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.03,
            transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#050505]"
          aria-hidden="true"
        >
          <div className="relative flex items-center justify-center">
            <canvas ref={canvasRef} className="block" />

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-3xl font-extralight tracking-[0.14em] text-white/95 tabular-nums sm:text-4xl">
                {String(progress).padStart(3, "0")}%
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
