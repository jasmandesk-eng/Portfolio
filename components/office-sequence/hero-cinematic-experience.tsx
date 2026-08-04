"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Hero } from "@/components/hero";
import { ProjectSelector } from "@/components/office-sequence/project-selector";
import { SequenceCanvas } from "@/components/office-sequence/sequence-canvas";
import {
  shouldRestoreHomepageSequence,
  useRouteTransition
} from "@/components/route-transition/route-transition-provider";
import { officeSequence } from "@/content/office-sequence";
import { projects } from "@/content/projects";

const SHUTTER_COUNT = 4;
const SCROLL_SMOOTHING = 0.16;

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function rangeProgress(value: number, start: number, end: number) {
  return clamp((value - start) / (end - start));
}

function easeInOutSine(value: number) {
  return -(Math.cos(Math.PI * value) - 1) / 2;
}

function easeOutQuart(value: number) {
  return 1 - Math.pow(1 - value, 4);
}

export function HeroCinematicExperience() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const handoffPreloadRequestedRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const { markHomepageReadyForReverse, preloadHandoffSequence } = useRouteTransition();

  const restoreHomepageSequenceState = useCallback(() => {
    const section = sectionRef.current;

    if (!section || !shouldRestoreHomepageSequence()) {
      return false;
    }

    const targetProgress = prefersReducedMotion ? 1 : officeSequence.scroll.returnProgress;
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const scrollableDistance = Math.max(1, section.offsetHeight - window.innerHeight);

    targetProgressRef.current = targetProgress;
    smoothProgressRef.current = targetProgress;
    setProgress(targetProgress);
    window.scrollTo({
      top: sectionTop + scrollableDistance * targetProgress,
      behavior: "auto"
    });

    requestAnimationFrame(() => {
      markHomepageReadyForReverse();
    });

    return true;
  }, [markHomepageReadyForReverse, prefersReducedMotion]);

  const handleOfficeLoadedCountChange = useCallback(
    (loadedCount: number) => {
      if (handoffPreloadRequestedRef.current || loadedCount < officeSequence.frameCount) {
        return;
      }

      handoffPreloadRequestedRef.current = true;
      preloadHandoffSequence();
    },
    [preloadHandoffSequence]
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);

    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (restoreHomepageSequenceState()) {
      return;
    }

    const timeout = window.setTimeout(() => {
      restoreHomepageSequenceState();
    }, 80);

    return () => window.clearTimeout(timeout);
  }, [restoreHomepageSequenceState]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setProgress(1);
      return;
    }

    let raf = 0;

    const updateTargetProgress = () => {
      const section = sectionRef.current;

      if (!section) {
        return;
      }

      const rect = section.getBoundingClientRect();
      const scrollableDistance = Math.max(1, rect.height - window.innerHeight);
      targetProgressRef.current = clamp(-rect.top / scrollableDistance);
    };

    const tick = () => {
      updateTargetProgress();
      const delta = targetProgressRef.current - smoothProgressRef.current;
      smoothProgressRef.current += delta * SCROLL_SMOOTHING;

      if (Math.abs(delta) < 0.0008) {
        smoothProgressRef.current = targetProgressRef.current;
      }

      setProgress((currentProgress) => {
        if (Math.abs(currentProgress - smoothProgressRef.current) < 0.0005) {
          return currentProgress;
        }

        return smoothProgressRef.current;
      });

      raf = requestAnimationFrame(tick);
    };

    const requestUpdate = () => {
      updateTargetProgress();
    };

    updateTargetProgress();
    smoothProgressRef.current = targetProgressRef.current;
    setProgress(targetProgressRef.current);
    raf = requestAnimationFrame(tick);
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("touchmove", requestUpdate, { passive: true });

    return () => {
      if (raf) {
        cancelAnimationFrame(raf);
      }

      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      window.removeEventListener("touchmove", requestUpdate);
    };
  }, [prefersReducedMotion]);

  const shutterProgress = rangeProgress(progress, officeSequence.scroll.shutterStart, officeSequence.scroll.shutterEnd);
  const scrubProgress = prefersReducedMotion
    ? 1
    : rangeProgress(progress, officeSequence.scroll.frameScrubStart, officeSequence.scroll.frameScrubEnd);
  const selectorProgress = prefersReducedMotion
    ? 1
    : easeOutQuart(rangeProgress(progress, officeSequence.scroll.selectorStart, officeSequence.scroll.selectorEnd));
  const frameIndex = Math.round(scrubProgress * (officeSequence.frameCount - 1));
  const panelStyles = useMemo(
    () =>
      Array.from({ length: SHUTTER_COUNT }, (_, index) => {
        const delay = index * 0.055;
        const localProgress = easeInOutSine(clamp((shutterProgress - delay) / (1 - delay)));

        return {
          "--panel-index": index,
          "--panel-progress": localProgress
        } as CSSProperties;
      }),
    [shutterProgress]
  );
  const heroBaseOpacity = 1 - easeOutQuart(rangeProgress(progress, 0, 0.08));
  const shutterSeamOpacity = easeOutQuart(rangeProgress(progress, 0.015, 0.055));

  if (prefersReducedMotion) {
    return (
      <section className="cinematic cinematic--reduced">
        <Hero />
        <div className="cinematic__reduced-scene">
          <SequenceCanvas
            frameIndex={officeSequence.frameCount - 1}
            onLoadedCountChange={handleOfficeLoadedCountChange}
          />
          <ProjectSelector projects={projects} visibility={1} />
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="cinematic"
      style={
        {
          "--hero-base-opacity": heroBaseOpacity,
          "--shutter-seam-opacity": shutterSeamOpacity
        } as CSSProperties
      }
    >
      <div className="cinematic__sticky">
        <SequenceCanvas frameIndex={frameIndex} onLoadedCountChange={handleOfficeLoadedCountChange} />

        <div className="cinematic__hero-base">
          <Hero />
        </div>

        <div className="hero-shutter" aria-hidden="true">
          {panelStyles.map((style, index) => (
            <div className="hero-shutter__panel" style={style} key={index}>
              <div className="hero-shutter__capture">
                <Hero decorative />
              </div>
            </div>
          ))}
        </div>

        <ProjectSelector projects={projects} visibility={selectorProgress} />
      </div>
    </section>
  );
}
