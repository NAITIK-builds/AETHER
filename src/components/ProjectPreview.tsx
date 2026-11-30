"use client";

import { useState } from "react";
import type { ProjectItem } from "@/data/portfolio";

interface ProjectPreviewProps {
  variant: ProjectItem["previewVariant"];
  isHovered: boolean;
}

const BLOOD_GROUPS = ["O-", "A+", "B+", "AB-"] as const;

export default function ProjectPreview({
  variant,
  isHovered,
}: ProjectPreviewProps) {
  const [paprMode, setPaprMode] = useState<"split" | "ai">("split");
  const [bloodGroup, setBloodGroup] =
    useState<(typeof BLOOD_GROUPS)[number]>("O-");
  const [civitasVerified, setCivitasVerified] = useState(true);

  if (variant === "papr") {
    return (
      <div className="relative flex h-64 w-full flex-col justify-between overflow-hidden border border-[#555555]/50 bg-[#070707] p-4 font-mono text-[11px] transition-colors duration-500 group-hover:border-white/50 sm:h-72 sm:p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[#999999]">
          <span className="truncate">/p/custom-slug-architecture</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPaprMode((prev) => (prev === "split" ? "ai" : "split"));
            }}
            className="border border-[#555555] px-2 py-0.5 text-[10px] uppercase tracking-wider text-white transition-colors hover:border-white"
          >
            {paprMode === "split" ? "AI ASSIST" : "LIVE PREVIEW"}
          </button>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-3 py-3">
          <div className="space-y-1.5 border-r border-white/10 pr-3 text-[#999999]">
            <p className="text-[10px] text-[#555555]">MARKDOWN.MD</p>
            <p className="text-white"># Designing with Restraint</p>
            <p className="leading-relaxed text-[#777777]">
              **Monochrome** systems emphasize clarity, typography, and
              structure.
            </p>
            <p className="text-[#555555]">---</p>
          </div>
          <div className="space-y-1.5 pl-1">
            <p className="text-[10px] text-[#555555]">
              {paprMode === "split" ? "RENDERED" : "AI DRAFT HELPER"}
            </p>
            <p className="font-sans text-sm font-semibold tracking-tight text-white">
              Designing with Restraint
            </p>
            <p className="font-sans text-xs leading-relaxed text-[#999999]">
              {paprMode === "split"
                ? "Monochrome systems emphasize clarity, typography, and structure."
                : "Suggestion: Tighten opening thesis and publish under custom slug."}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-[#555555]">
          <span>CUSTOM SLUG · LIVE SYNC</span>
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              isHovered ? "bg-white" : "bg-[#555555]"
            }`}
          />
        </div>
      </div>
    );
  }

  if (variant === "arterysync") {
    const matchMap: Record<(typeof BLOOD_GROUPS)[number], string[]> = {
      "O-": ["O- UNIVERSAL DONOR", "HIGH COMPATIBILITY"],
      "A+": ["A+ / A- / O+ / O-", "MATCH READY"],
      "B+": ["B+ / B- / O+ / O-", "MATCH READY"],
      "AB-": ["AB- / A- / B- / O-", "VERIFIED DONORS"],
    };

    return (
      <div className="relative flex h-64 w-full flex-col justify-between overflow-hidden border border-[#555555]/50 bg-[#070707] p-4 font-mono text-[11px] transition-colors duration-500 group-hover:border-white/50 sm:h-72 sm:p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[#999999]">
          <span>DONOR MATCHING MATRIX</span>
          <span className="text-[10px] text-white">VERIFIED</span>
        </div>

        <div className="flex flex-1 flex-col justify-center gap-4 py-3">
          <div className="flex items-center gap-2">
            {BLOOD_GROUPS.map((group) => (
              <button
                key={group}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setBloodGroup(group);
                }}
                className={`border px-2.5 py-1 text-xs transition-colors ${
                  bloodGroup === group
                    ? "border-white bg-white text-[#050505]"
                    : "border-[#555555]/60 text-[#999999] hover:border-white hover:text-white"
                }`}
              >
                {group}
              </button>
            ))}
          </div>

          <div className="space-y-2 border border-white/10 p-3">
            <div className="flex items-center justify-between text-[10px] text-[#999999]">
              <span>COMPATIBILITY</span>
              <span className="text-white">{matchMap[bloodGroup][0]}</span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#999999]">
              <span>LOCATION SEARCH</span>
              <span className="text-[#CCCCCC]">{matchMap[bloodGroup][1]}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-[#555555]">
          <span>DONOR DISCOVERY · GEO-INDEX</span>
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              isHovered ? "bg-white" : "bg-[#555555]"
            }`}
          />
        </div>
      </div>
    );
  }

  if (variant === "civitas") {
    return (
      <div className="relative flex h-64 w-full flex-col justify-between overflow-hidden border border-[#555555]/50 bg-[#070707] p-4 font-mono text-[11px] transition-colors duration-500 group-hover:border-white/50 sm:h-72 sm:p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[#999999]">
          <span>CIVIC VERIFICATION FRAME</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCivitasVerified((prev) => !prev);
            }}
            className="border border-[#555555] px-2 py-0.5 text-[10px] text-white transition-colors hover:border-white"
          >
            {civitasVerified ? "GEO LOCKED" : "CAPTURE"}
          </button>
        </div>

        <div className="relative my-2 flex flex-1 items-center justify-center border border-dashed border-[#555555]/60">
          {/* Minimalist monochrome viewfinder reticle */}
          <div className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l border-t border-white/60" />
          <div className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r border-t border-white/60" />
          <div className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-white/60" />
          <div className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-white/60" />

          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-white/60">
              <div
                className={`h-2 w-2 rounded-full transition-all duration-300 ${
                  civitasVerified ? "scale-100 bg-white" : "scale-75 bg-[#555555]"
                }`}
              />
            </div>
            <span className="text-[10px] tracking-[0.18em] text-[#CCCCCC]">
              {civitasVerified
                ? "LIVE PHOTO + LOCATION VERIFIED"
                : "AWAITING LIVE CAPTURE"}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-[#555555]">
          <span>CIVIC ACCOUNTABILITY · TELEMETRY</span>
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              isHovered ? "bg-white" : "bg-[#555555]"
            }`}
          />
        </div>
      </div>
    );
  }

  // hackorbit
  return (
    <div className="relative flex h-64 w-full flex-col justify-between overflow-hidden border border-[#555555]/50 bg-[#070707] p-4 font-mono text-[11px] transition-colors duration-500 group-hover:border-white/50 sm:h-72 sm:p-5">
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[#999999]">
        <span>HACKORBIT // COMMUNITY</span>
        <span className="text-[10px] text-white">STUDENT TECH CLUB</span>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden py-3">
        <svg viewBox="0 0 260 120" className="h-full w-full" fill="none">
          <ellipse
            cx="130"
            cy="60"
            rx="98"
            ry="34"
            stroke="#555555"
            strokeWidth="0.9"
            transform="rotate(-10 130 60)"
          />
          <ellipse
            cx="130"
            cy="60"
            rx="68"
            ry="22"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="0.9"
            transform="rotate(12 130 60)"
          />
          <circle cx="130" cy="60" r="4" fill="#ffffff" />
          <circle cx="222" cy="44" r="2.5" fill="#999999" />
          <circle cx="52" cy="74" r="2.5" fill="#ffffff" />
        </svg>
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-between px-1 text-[10px] text-[#999999]">
          <span>BUILD</span>
          <span>COLLABORATE</span>
          <span>SHIP</span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-[#555555]">
        <span>COMMUNITY HUB · EVENTS</span>
        <span
          className={`h-1.5 w-1.5 rounded-full transition-colors ${
            isHovered ? "bg-white" : "bg-[#555555]"
          }`}
        />
      </div>
    </div>
  );
}
