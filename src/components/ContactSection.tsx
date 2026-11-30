"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO_COPY } from "@/data/portfolio";
import MagneticButton from "./MagneticButton";

gsap.registerPlugin(ScrollTrigger);

export default function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-contact-reveal]", {
        y: 30,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 75%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_COPY.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback: open mail client if clipboard unavailable
      window.location.href = `mailto:${PORTFOLIO_COPY.contact.email}`;
    }
  };

  return (
    <footer
      id="contact"
      ref={sectionRef}
      className="relative z-10 mx-auto max-w-6xl px-6 pb-28 pt-28 sm:px-10 sm:pb-24 sm:pt-36 lg:px-14"
    >
      <div className="mb-14 flex items-center gap-4 border-b border-[#555555]/40 pb-4">
        <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
          SECTION {PORTFOLIO_COPY.contact.index}
        </span>
        <span className="h-px flex-1 bg-[#555555]/30" />
        <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
          {PORTFOLIO_COPY.contact.label}
        </span>
      </div>

      <div className="space-y-14">
        <h2
          data-contact-reveal
          className="max-w-4xl text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-7xl"
        >
          {PORTFOLIO_COPY.contact.heading}
        </h2>

        <div
          data-contact-reveal
          className="flex flex-wrap items-center gap-4"
        >
          <MagneticButton
            href={`mailto:${PORTFOLIO_COPY.contact.email}`}
            ariaLabel="Send email to Naitik Vishwakarma"
            className="group inline-flex items-center gap-3 rounded-full border border-white bg-white px-7 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-[#050505] transition-all duration-300 hover:bg-transparent hover:text-white"
          >
            <span className="h-2 w-2 rounded-full bg-[#050505] transition-colors group-hover:bg-white" />
            <span>SEND EMAIL</span>
          </MagneticButton>

          <MagneticButton
            onClick={handleCopyEmail}
            ariaLabel="Copy email address"
            className="inline-flex items-center gap-2.5 rounded-full border border-[#555555] px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-[#CCCCCC] transition-colors duration-300 hover:border-white hover:text-white"
          >
            <span>{copied ? "EMAIL COPIED" : PORTFOLIO_COPY.contact.email}</span>
          </MagneticButton>
        </div>

        <div
          data-contact-reveal
          className="grid grid-cols-1 gap-8 border-t border-[#555555]/40 pt-10 sm:grid-cols-3"
        >
          <div>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#555555]">
              EMAIL
            </p>
            <a
              href={`mailto:${PORTFOLIO_COPY.contact.email}`}
              className="group inline-flex items-center gap-2 text-sm text-[#CCCCCC] transition-colors hover:text-white"
            >
              <span>{PORTFOLIO_COPY.contact.email}</span>
              <span className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                ↗
              </span>
            </a>
          </div>

          <div>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#555555]">
              GITHUB
            </p>
            <a
              href={PORTFOLIO_COPY.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-sm text-[#CCCCCC] transition-colors hover:text-white"
            >
              <span>NAITIK-builds</span>
              <span className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                ↗
              </span>
            </a>
          </div>

          <div>
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#555555]">
              LINKEDIN
            </p>
            <a
              href={PORTFOLIO_COPY.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-sm text-[#CCCCCC] transition-colors hover:text-white"
            >
              <span>Naitik Vishwakarma</span>
              <span className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                ↗
              </span>
            </a>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-white/10 pt-8 font-mono text-[10px] uppercase tracking-[0.2em] text-[#555555] sm:flex-row">
          <span>NAITIK VISHWAKARMA</span>
          <span>PERSONAL PORTFOLIO — 2026</span>
        </div>
      </div>
    </footer>
  );
}
