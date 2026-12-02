"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { PORTFOLIO_COPY, type BotBeat } from "@/data/portfolio";
import MagneticButton from "./MagneticButton";

gsap.registerPlugin(ScrollTrigger);

interface ContactSectionProps {
  botBeat?: BotBeat;
}

export default function ContactSection({ botBeat = null }: ContactSectionProps) {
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
      window.location.href = `mailto:${PORTFOLIO_COPY.contact.email}`;
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const channels = [
    {
      index: "01",
      label: "EMAIL",
      display: PORTFOLIO_COPY.contact.email,
      href: `mailto:${PORTFOLIO_COPY.contact.email}`,
      external: false,
      beatKey: "contact_email" as const,
    },
    {
      index: "02",
      label: "GITHUB",
      display: "NAITIK-builds",
      href: PORTFOLIO_COPY.contact.github,
      external: true,
      beatKey: "contact_github" as const,
    },
    {
      index: "03",
      label: "LINKEDIN",
      display: "Naitik Vishwakarma",
      href: PORTFOLIO_COPY.contact.linkedin,
      external: true,
      beatKey: "contact_linkedin" as const,
    },
  ];

  return (
    <footer
      id="contact"
      ref={sectionRef}
      className="relative z-10 mx-auto max-w-6xl px-6 pb-28 pt-28 sm:px-10 sm:pb-20 sm:pt-36 lg:px-14"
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
        <div className="space-y-5">
          <h2
            data-contact-reveal
            className="max-w-4xl text-4xl font-semibold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            {PORTFOLIO_COPY.contact.heading}
          </h2>
          <p
            data-contact-reveal
            className="max-w-xl text-sm leading-relaxed text-[#999999] sm:text-base"
          >
            Available for software development roles, interactive web products,
            and creative engineering collaborations.
          </p>
        </div>

        <div
          data-contact-reveal
          className="flex flex-wrap items-center gap-4"
        >
          <motion.div
            animate={
              botBeat === "contact_build"
                ? { y: [0, -5, 0, -4, 0], rotate: [0, -3, 3, -2, 2, 0] }
                : { y: 0, rotate: 0 }
            }
            transition={
              botBeat === "contact_build"
                ? { repeat: Infinity, duration: 2.2, ease: "easeInOut" }
                : { type: "spring", stiffness: 150, damping: 18 }
            }
          >
            <MagneticButton
              href={`mailto:${PORTFOLIO_COPY.contact.email}`}
              ariaLabel="Send email to Naitik Vishwakarma"
              className="group inline-flex items-center gap-3 rounded-full border border-white bg-white px-7 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-[#050505] transition-all duration-300 hover:bg-transparent hover:text-white"
            >
              <span className="h-2 w-2 rounded-full bg-[#050505] transition-colors group-hover:bg-white" />
              <span>SEND EMAIL</span>
            </MagneticButton>
          </motion.div>

          <MagneticButton
            onClick={handleCopyEmail}
            ariaLabel="Copy email address"
            className="group inline-flex items-center gap-2.5 rounded-full border border-[#555555] bg-[#050505]/70 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-[#CCCCCC] transition-all duration-300 hover:border-white hover:text-white"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                copied ? "bg-white" : "bg-[#555555] group-hover:bg-white"
              }`}
            />
            <span>{copied ? "COPIED TO CLIPBOARD" : "COPY EMAIL"}</span>
          </MagneticButton>
        </div>

        <div
          data-contact-reveal
          className="grid grid-cols-1 gap-8 border-t border-[#555555]/40 pt-10 sm:grid-cols-3"
        >
          {channels.map((ch) => {
            const isPinged = botBeat === ch.beatKey;
            return (
              <a
                key={ch.label}
                href={ch.href}
                target={ch.external ? "_blank" : undefined}
                rel={ch.external ? "noopener noreferrer" : undefined}
                className={`group relative flex flex-col gap-2.5 border-b pb-4 transition-all duration-300 hover:border-white/60 ${
                  isPinged
                    ? "-translate-y-1 border-white"
                    : "border-white/10"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-[#777777]">
                  <span className={isPinged ? "text-white" : ""}>
                    {`${ch.index} // ${ch.label}`}
                  </span>
                  <span
                    className={`transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white ${
                      isPinged ? "text-white" : ""
                    }`}
                  >
                    ↗
                  </span>
                </div>
                <span className="text-base font-light tracking-tight text-[#E5E5E5] transition-colors duration-300 group-hover:text-white">
                  {ch.display}
                </span>
              </a>
            );
          })}
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-8 font-mono text-[10px] uppercase tracking-[0.2em] text-[#777777] sm:flex-row sm:items-center">
          <span>NAITIK VISHWAKARMA — PERSONAL PORTFOLIO</span>
          <button
            type="button"
            onClick={scrollToTop}
            className="transition-colors duration-300 hover:text-white"
          >
            BACK TO TOP ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
