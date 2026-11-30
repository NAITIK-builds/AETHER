"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS } from "@/data/portfolio";
import ProjectPreview from "./ProjectPreview";

gsap.registerPlugin(ScrollTrigger);

export default function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-project-card]", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.14,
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

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative z-10 mx-auto max-w-6xl px-6 py-28 sm:px-10 sm:py-36 lg:px-14"
    >
      <div className="mb-14 flex items-center gap-4 border-b border-[#555555]/40 pb-4">
        <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
          SECTION 03
        </span>
        <span className="h-px flex-1 bg-[#555555]/30" />
        <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
          SELECTED PROJECTS
        </span>
      </div>

      <div className="mb-16 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
          SELECTED WORKS.
        </h2>
        <p className="max-w-sm text-sm text-[#999999]">
          Interactive products built around publishing, healthcare connectivity,
          and civic verification.
        </p>
      </div>

      <div className="space-y-16 sm:space-y-24">
        {PROJECTS.map((project) => {
          const isHovered = hoveredId === project.id;
          return (
            <article
              key={project.id}
              data-project-card
              data-cursor="project"
              onMouseEnter={() => setHoveredId(project.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="group grid grid-cols-1 gap-8 border-t border-[#555555]/40 pt-10 transition-colors duration-500 hover:border-white/50 lg:grid-cols-12 lg:gap-12"
            >
              {/* Left editorial metadata & description */}
              <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-[#999999]">
                    <span className="text-white">{project.index}.</span>
                    <span>{project.category}</span>
                  </div>

                  <h3 className="text-4xl font-semibold tracking-tight text-white transition-transform duration-500 group-hover:translate-x-2 sm:text-5xl">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-baseline gap-3 hover:opacity-90"
                    >
                      <span>
                        {project.index}. {project.title}
                      </span>
                      <span className="font-mono text-base font-normal text-[#999999] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white">
                        ↗
                      </span>
                    </a>
                  </h3>

                  <p className="max-w-lg text-base leading-relaxed text-[#B0B0B0] sm:text-lg">
                    {project.description}
                  </p>
                </div>

                <div className="space-y-4 pt-2">
                  <ul className="space-y-1.5 font-mono text-xs text-[#CCCCCC]">
                    {project.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2.5">
                        <span className="h-1 w-1 rounded-full bg-[#999999]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="border border-[#555555]/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#999999] transition-colors group-hover:border-[#555555] group-hover:text-white"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#555555] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-[#050505]"
                    >
                      <span>VISIT LIVE</span>
                      <span>↗</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Right monochrome interactive preview */}
              <div className="lg:col-span-6 lg:self-center">
                <ProjectPreview
                  variant={project.previewVariant}
                  isHovered={isHovered}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
