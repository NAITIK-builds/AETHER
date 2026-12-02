"use client";

import { useEffect, useState } from "react";
import type { ProjectItem } from "@/data/portfolio";

interface ProjectPreviewProps {
  variant: ProjectItem["previewVariant"];
  liveUrl: string;
  isHovered: boolean;
  botAutoPlay?: boolean;
}

const BLOOD_GROUPS = ["O-", "O+", "A+", "B+", "AB-"] as const;

const PAPR_SNIPPETS = [
  {
    slug: "/p/monochrome-systems",
    title: "Designing with Restraint",
    md: "# Designing with Restraint\n\n**Monochrome** interfaces emphasize hierarchy, rhythm, and pure typographic clarity.",
    rendered:
      "Monochrome interfaces emphasize hierarchy, rhythm, and pure typographic clarity.",
    aiNote: "AI Assist: Tightened lead sentence and generated clean slug /p/monochrome-systems.",
  },
  {
    slug: "/p/edge-publishing",
    title: "Markdown at Speed",
    md: "# Markdown at Speed\n\nWrite in plain text, preview live side-by-side, and publish to custom slugs.",
    rendered:
      "Write in plain text, preview live side-by-side, and publish to custom slugs.",
    aiNote: "AI Assist: Suggested concise summary and verified heading structure.",
  },
] as const;

export default function ProjectPreview({
  variant,
  liveUrl,
  isHovered,
  botAutoPlay = false,
}: ProjectPreviewProps) {
  const [paprTab, setPaprTab] = useState<"split" | "preview" | "ai">("split");
  const [paprSnippetIdx, setPaprSnippetIdx] = useState(0);

  const [bloodGroup, setBloodGroup] =
    useState<(typeof BLOOD_GROUPS)[number]>("O-");
  const [radiusKm, setRadiusKm] = useState<5 | 15>(5);

  const [civitasStep, setCivitasStep] = useState<"capture" | "geo" | "verify">(
    "verify"
  );

  // Bot playfully explores inside the active project's interactive preview
  useEffect(() => {
    if (!botAutoPlay) return;
    if (variant === "papr") {
      const tabs: ("split" | "preview" | "ai")[] = ["split", "preview", "ai"];
      let step = 0;
      const id = setInterval(() => {
        step += 1;
        setPaprTab(tabs[step % tabs.length]);
        if (step % 3 === 0) {
          setPaprSnippetIdx((prev) => (prev + 1) % PAPR_SNIPPETS.length);
        }
      }, 1450);
      return () => clearInterval(id);
    }
    if (variant === "arterysync") {
      let step = 0;
      const id = setInterval(() => {
        step += 1;
        setBloodGroup(BLOOD_GROUPS[step % BLOOD_GROUPS.length]);
        if (step % 2 === 0) {
          setRadiusKm((prev) => (prev === 5 ? 15 : 5));
        }
      }, 1300);
      return () => clearInterval(id);
    }
    if (variant === "civitas") {
      const steps: ("capture" | "geo" | "verify")[] = [
        "capture",
        "geo",
        "verify",
      ];
      let step = 0;
      const id = setInterval(() => {
        step += 1;
        setCivitasStep(steps[step % steps.length]);
      }, 1400);
      return () => clearInterval(id);
    }
  }, [botAutoPlay, variant]);

  const domain = liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

  if (variant === "papr") {
    const snippet = PAPR_SNIPPETS[paprSnippetIdx];
    return (
      <div className="relative flex h-80 w-full flex-col justify-between overflow-hidden border border-[#555555]/50 bg-[#070707] font-mono text-[11px] transition-all duration-500 group-hover:border-white/60 sm:h-[340px]">
        {/* Monochrome browser chrome */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0A0A0A] px-4 py-2.5 text-[#999999]">
          <div className="flex items-center gap-2.5 truncate">
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                isHovered ? "bg-white" : "bg-[#555555]"
              }`}
            />
            <span className="truncate text-[10px] tracking-wider text-[#CCCCCC]">
              {domain}
              {snippet.slug}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {(["split", "preview", "ai"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPaprTab(tab);
                }}
                className={`px-2 py-0.5 text-[9px] uppercase tracking-wider transition-colors ${
                  paprTab === tab
                    ? "bg-white text-[#050505]"
                    : "border border-[#555555]/50 text-[#999999] hover:border-white hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive workspace */}
        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          {paprTab === "split" ? (
            <div className="grid flex-1 grid-cols-2 gap-4">
              <div className="space-y-2 border-r border-white/10 pr-3 text-[#999999]">
                <p className="text-[9px] uppercase tracking-[0.2em] text-[#555555]">
                  MARKDOWN SOURCE
                </p>
                <pre className="whitespace-pre-wrap font-mono text-[10.5px] leading-relaxed text-[#B3B3B3]">
                  {snippet.md}
                </pre>
              </div>
              <div className="space-y-2 pl-1">
                <p className="text-[9px] uppercase tracking-[0.2em] text-[#555555]">
                  LIVE RENDER
                </p>
                <p className="font-sans text-base font-semibold tracking-tight text-white">
                  {snippet.title}
                </p>
                <p className="font-sans text-xs leading-relaxed text-[#CCCCCC]">
                  {snippet.rendered}
                </p>
              </div>
            </div>
          ) : paprTab === "preview" ? (
            <div className="flex flex-1 flex-col justify-center space-y-2.5 border border-white/10 p-4">
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#777777]">
                PUBLISHED SLUG · {snippet.slug}
              </span>
              <h4 className="font-sans text-lg font-semibold tracking-tight text-white">
                {snippet.title}
              </h4>
              <p className="font-sans text-xs leading-relaxed text-[#CCCCCC]">
                {snippet.rendered}
              </p>
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-center space-y-3 border border-white/15 bg-[#0A0A0A] p-4">
              <span className="text-[9px] uppercase tracking-[0.2em] text-white">
                AI WRITING ASSISTANT
              </span>
              <p className="font-sans text-xs leading-relaxed text-[#CCCCCC]">
                {snippet.aiNote}
              </p>
              <div className="h-px w-full bg-white/10" />
              <span className="text-[10px] text-[#777777]">
                SLUG READY · EDITABLE DRAFT
              </span>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPaprSnippetIdx((prev) => (prev + 1) % PAPR_SNIPPETS.length);
              }}
              className="border border-[#555555]/60 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.16em] text-[#CCCCCC] transition-colors hover:border-white hover:text-white"
            >
              SWITCH DRAFT ↻
            </button>
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[9px] uppercase tracking-[0.18em] text-[#999999] transition-colors hover:text-white"
            >
              OPEN APP ↗
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "arterysync") {
    const matchMap: Record<
      (typeof BLOOD_GROUPS)[number],
      { compatible: string; status: string }
    > = {
      "O-": { compatible: "Universal Donor (All Recipients)", status: "VERIFIED" },
      "O+": { compatible: "O+ / A+ / B+ / AB+", status: "VERIFIED" },
      "A+": { compatible: "A+ / AB+ · Accepts O±, A±", status: "MATCH READY" },
      "B+": { compatible: "B+ / AB+ · Accepts O±, B±", status: "MATCH READY" },
      "AB-": { compatible: "AB± · Accepts O-, A-, B-, AB-", status: "VERIFIED" },
    };

    return (
      <div className="relative flex h-80 w-full flex-col justify-between overflow-hidden border border-[#555555]/50 bg-[#070707] font-mono text-[11px] transition-all duration-500 group-hover:border-white/60 sm:h-[340px]">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0A0A0A] px-4 py-2.5 text-[#999999]">
          <div className="flex items-center gap-2.5 truncate">
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                isHovered ? "bg-white" : "bg-[#555555]"
              }`}
            />
            <span className="truncate text-[10px] tracking-wider text-[#CCCCCC]">
              {domain}
            </span>
          </div>
          <span className="border border-white/30 px-2 py-0.5 text-[9px] uppercase tracking-wider text-white">
            {matchMap[bloodGroup].status}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-[#777777]">
              <span>SELECT BLOOD GROUP</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setRadiusKm((prev) => (prev === 5 ? 15 : 5));
                }}
                className="border border-[#555555]/60 px-2 py-0.5 text-[9px] text-[#CCCCCC] transition-colors hover:border-white hover:text-white"
              >
                RADIUS: {radiusKm} KM
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {BLOOD_GROUPS.map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBloodGroup(group);
                  }}
                  className={`border px-3 py-1.5 text-xs transition-colors ${
                    bloodGroup === group
                      ? "border-white bg-white text-[#050505]"
                      : "border-[#555555]/60 text-[#999999] hover:border-white hover:text-white"
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 border border-white/10 bg-[#0A0A0A] p-3.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-[#777777]">COMPATIBILITY</span>
              <span className="text-right text-white">
                {matchMap[bloodGroup].compatible}
              </span>
            </div>
            <div className="h-px w-full bg-white/10" />
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-[#777777]">DISCOVERY SCOPE</span>
              <span className="text-[#CCCCCC]">
                Location-Based ({radiusKm} km) · Verified
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px]">
            <span className="text-[9px] uppercase tracking-[0.18em] text-[#555555]">
              DONOR MATCHING ENGINE
            </span>
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[9px] uppercase tracking-[0.18em] text-[#999999] transition-colors hover:text-white"
            >
              OPEN APP ↗
            </a>
          </div>
        </div>
      </div>
    );
  }

  // civitas
  return (
    <div className="relative flex h-80 w-full flex-col justify-between overflow-hidden border border-[#555555]/50 bg-[#070707] font-mono text-[11px] transition-all duration-500 group-hover:border-white/60 sm:h-[340px]">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#0A0A0A] px-4 py-2.5 text-[#999999]">
        <div className="flex items-center gap-2.5 truncate">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors ${
              isHovered ? "bg-white" : "bg-[#555555]"
            }`}
          />
          <span className="truncate text-[10px] tracking-wider text-[#CCCCCC]">
            {domain}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {(["capture", "geo", "verify"] as const).map((step) => (
            <button
              key={step}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCivitasStep(step);
              }}
              className={`px-2 py-0.5 text-[9px] uppercase tracking-wider transition-colors ${
                civitasStep === step
                  ? "bg-white text-[#050505]"
                  : "border border-[#555555]/50 text-[#999999] hover:border-white hover:text-white"
              }`}
            >
              {step}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="relative flex flex-1 items-center justify-center border border-dashed border-[#555555]/60 bg-[#090909]">
          <div className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 border-l border-t border-white/70" />
          <div className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 border-r border-t border-white/70" />
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 border-b border-l border-white/70" />
          <div className="pointer-events-none absolute bottom-2.5 right-2.5 h-3.5 w-3.5 border-b border-r border-white/70" />

          <div className="flex flex-col items-center gap-2.5 px-4 text-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/60">
              <div
                className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                  civitasStep === "verify"
                    ? "scale-100 bg-white"
                    : civitasStep === "geo"
                    ? "scale-90 bg-[#CCCCCC]"
                    : "scale-75 bg-[#666666]"
                }`}
              />
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-white">
              {civitasStep === "capture"
                ? "LIVE CAMERA CAPTURE ACTIVE"
                : civitasStep === "geo"
                ? "COORDINATES & LOCATION LOCKED"
                : "LIVE PHOTO + LOCATION VERIFIED"}
            </span>
            <span className="text-[9px] tracking-[0.14em] text-[#777777]">
              {civitasStep === "verify"
                ? "READY FOR CIVIC ACCOUNTABILITY LOG"
                : "CLICK VERIFY TO FINALIZE REPORT"}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px]">
          <span className="text-[9px] uppercase tracking-[0.18em] text-[#555555]">
            CIVIC ISSUE REPORTING
          </span>
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-[9px] uppercase tracking-[0.18em] text-[#999999] transition-colors hover:text-white"
          >
            OPEN APP ↗
          </a>
        </div>
      </div>
    </div>
  );
}
