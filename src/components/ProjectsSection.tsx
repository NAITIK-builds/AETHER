"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS } from "@/data/portfolio";
import MagneticButton from "./MagneticButton";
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

  const scrollToProject = (id: string) => {
    const el = document.getElementById(`project-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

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

      {/* Header + Quick Index Strip */}
      <div className="mb-16 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <div className="space-y-3">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            SELECTED WORKS.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[#999999]">
            Interactive products built around publishing, healthcare
            connectivity, and civic verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => scrollToProject(project.id)}
              className="group flex items-center gap-2 border border-[#555555]/40 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#999999] transition-colors duration-300 hover:border-white hover:text-white"
            >
              <span className="text-[#555555] transition-colors group-hover:text-white">
                {project.index}
              </span>
              <span>{project.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Editorial Project Showcase */}
      <div className="space-y-20 sm:space-y-28">
        {PROJECTS.map((project) => {
          const isHovered = hoveredId === project.id;
          return (
            <article
              key={project.id}
              id={`project-${project.id}`}
              data-project-card
              data-cursor="project"
              onMouseEnter={() => setHoveredId(project.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="group relative grid grid-cols-1 gap-8 border-t border-[#555555]/40 pt-10 transition-colors duration-500 hover:border-white/60 lg:grid-cols-12 lg:gap-12 lg:pt-12"
            >
              {/* Left editorial metadata & description */}
              <div className="flex flex-col justify-between space-y-8 lg:col-span-6">
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#999999]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#555555] transition-colors duration-300 group-hover:bg-white" />
                      <span>{project.category}</span>
                    </div>
                    <span className="font-mono text-2xl font-extralight tracking-tight text-white/15 transition-colors duration-500 group-hover:text-white/40 sm:text-3xl">
                      {project.index}
                    </span>
                  </div>

                  <h3 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[52px]">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-baseline gap-3 transition-transform duration-500 group-hover:translate-x-1.5"
                    >
                      <span>{project.title}</span>
                      <span className="font-mono text-lg font-normal text-[#666666] transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-white">
                        ↗
                      </span>
                    </a>
                  </h3>

                  <p className="max-w-lg text-base leading-relaxed text-[#B5B5B5] sm:text-lg">
                    {project.description}
                  </p>
                </div>

                <div className="space-y-5 border-t border-white/10 pt-5">
                  <ul className="space-y-2 font-mono text-xs text-[#CCCCCC]">
                    {project.highlights.map((h, i) => (
                      <li key={h} className="flex items-center gap-3">
                        <span className="text-[10px] text-[#555555]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="h-px w-3 bg-[#555555]/70" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="border border-[#555555]/45 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#999999] transition-colors duration-300 group-hover:border-[#555555] group-hover:text-white"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <MagneticButton
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      ariaLabel={`Visit ${project.title} live`}
                      className="inline-flex items-center gap-2.5 rounded-full border border-[#555555] bg-[#050505] px-5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-[#050505]"
                    >
                      <span>EXPLORE LIVE</span>
                      <span>↗</span>
                    </MagneticButton>
                  </div>
                </div>
              </div>

              {/* Right interactive monochrome preview */}
              <div className="lg:col-span-6 lg:self-center">
                <ProjectPreview
                  variant={project.previewVariant}
                  liveUrl={project.liveUrl}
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
