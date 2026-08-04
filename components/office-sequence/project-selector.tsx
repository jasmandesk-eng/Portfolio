"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";
import { useRouteTransition } from "@/components/route-transition/route-transition-provider";
import type { Project } from "@/content/projects";

type ProjectSelectorProps = {
  projects: Project[];
  visibility: number;
};

export function ProjectSelector({ projects, visibility }: ProjectSelectorProps) {
  const [activeSlug, setActiveSlug] = useState(projects[0]?.slug);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const {
    isTransitioning,
    selectorDisabled,
    selectorHandoffOpacity,
    selectorSuppressed,
    startProjectHandoff
  } = useRouteTransition();

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const currentIndex = linkRefs.current.findIndex((item) => item === document.activeElement);

    if (currentIndex < 0) {
      return;
    }

    const lastIndex = projects.length - 1;
    let nextIndex = currentIndex;

    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = currentIndex === lastIndex ? 0 : currentIndex + 1;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = currentIndex === 0 ? lastIndex : currentIndex - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = lastIndex;
    } else {
      return;
    }

    event.preventDefault();
    linkRefs.current[nextIndex]?.focus();
    setActiveSlug(projects[nextIndex]?.slug);
  };

  const handleProjectClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (selectorDisabled) {
      event.preventDefault();
      return;
    }

    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    startProjectHandoff(href);
  };

  return (
    <nav
      className="cinematic-projects"
      style={
        {
          "--selector-progress": visibility,
          "--handoff-selector-opacity": selectorHandoffOpacity
        } as CSSProperties
      }
      data-interactive={visibility > 0.92 ? "true" : undefined}
      data-transitioning={isTransitioning ? "true" : undefined}
      data-suppressed={selectorSuppressed ? "true" : undefined}
      aria-label="Project selection"
      onKeyDown={handleKeyDown}
    >
      <p className="eyebrow">Selected Work</p>
      <ul>
        {projects.map((project, index) => {
          const isActive = activeSlug === project.slug;

          return (
            <li key={project.slug}>
              <Link
                ref={(node) => {
                  linkRefs.current[index] = node;
                }}
                href={`/projects/${project.slug}`}
                className="cinematic-projects__link"
                data-active={isActive ? "true" : undefined}
                aria-disabled={selectorDisabled ? true : undefined}
                tabIndex={visibility > 0.92 && !selectorDisabled ? undefined : -1}
                onClick={(event) => handleProjectClick(event, `/projects/${project.slug}`)}
                onFocus={() => setActiveSlug(project.slug)}
                onMouseEnter={() => setActiveSlug(project.slug)}
              >
                <span className="cinematic-projects__index">{String(index + 1).padStart(2, "0")}</span>
                <span>
                  <strong>{project.name}</strong>
                  <span>{project.category}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
