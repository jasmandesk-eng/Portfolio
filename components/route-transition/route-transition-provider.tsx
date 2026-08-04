"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import type { CSSProperties, ReactNode } from "react";
import { drawImageCover, fillCanvas } from "@/components/office-sequence/canvas-renderer";
import { createImageSequenceLoader } from "@/components/office-sequence/sequence-loader";
import { handoffSequence } from "@/content/office-sequence";
import { projects } from "@/content/projects";

const handoffLoader = createImageSequenceLoader(handoffSequence, { maxConcurrent: 6 });

const CAN_REVERSE_KEY = "portfolio:can-home-reverse";
const HOME_REVERSE_KEY = "portfolio:return-home-reverse";
const FORWARD_SELECTOR_FADE_START = 0.18;
const FORWARD_SELECTOR_FADE_END = 0.42;
const REVERSE_SELECTOR_FADE_START = 0.24;
const REVERSE_SELECTOR_FADE_END = 0.68;

type TransitionPhase =
  | "idle"
  | "preparing"
  | "forward"
  | "holding"
  | "revealing"
  | "reverse-primed"
  | "reverse"
  | "forward-pop";

type RouteTransitionContextValue = {
  startProjectHandoff: (href: string) => void;
  preloadHandoffSequence: () => void;
  markProjectPageReady: () => void;
  markHomepageReadyForReverse: () => void;
  selectorDisabled: boolean;
  selectorSuppressed: boolean;
  selectorHandoffOpacity: number;
  isTransitioning: boolean;
};

const RouteTransitionContext = createContext<RouteTransitionContextValue | null>(null);

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isProjectPath(pathname: string) {
  return pathname.startsWith("/projects/");
}

function setReturnSelectorOpacity(value: number) {
  document.documentElement.style.setProperty("--return-selector-opacity", String(value));
}

function clearReturnSelectorOpacity() {
  document.documentElement.style.removeProperty("--return-selector-opacity");
}

function lockScroll() {
  document.documentElement.classList.add("route-transition-lock");
  document.body.classList.add("route-transition-lock");
}

function unlockScroll() {
  document.documentElement.classList.remove("route-transition-lock");
  document.body.classList.remove("route-transition-lock");
}

export function RouteTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<TransitionPhase>("idle");
  const previousPathRef = useRef(pathname);
  const pendingHrefRef = useRef<string | null>(null);
  const pendingReverseRef = useRef(false);
  const destinationReadyRef = useRef(false);
  const safetyTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const [phase, setPhaseState] = useState<TransitionPhase>("idle");
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [overlayFading, setOverlayFading] = useState(false);
  const [overlayInstant, setOverlayInstant] = useState(false);
  const [selectorHandoffOpacity, setSelectorHandoffOpacity] = useState(1);
  const [transitionSelectorOpacity, setTransitionSelectorOpacity] = useState(0);
  const [transitionSelectorSlug, setTransitionSelectorSlug] = useState<string | null>(null);

  const setPhase = useCallback((nextPhase: TransitionPhase) => {
    phaseRef.current = nextPhase;
    setPhaseState(nextPhase);
  }, []);

  const clearSafetyTimer = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const drawFrame = useCallback((index: number) => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const image = handoffLoader.getCachedFrame(index) ?? handoffLoader.getNearestCachedFrame(index);

    if (!image) {
      fillCanvas(canvas);
      return;
    }

    drawImageCover(canvas, image);
  }, []);

  const drawBlack = useCallback(async () => {
    const finalIndex = handoffSequence.frameCount - 1;
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const image =
      handoffLoader.getCachedFrame(finalIndex) ?? (await handoffLoader.loadFrame(finalIndex));

    if (image) {
      drawImageCover(canvas, image);
      return;
    }

    fillCanvas(canvas);
  }, []);

  const completeTransition = useCallback(() => {
    clearSafetyTimer();
    destinationReadyRef.current = false;
    pendingHrefRef.current = null;
    pendingReverseRef.current = false;
    setOverlayVisible(false);
    setOverlayFading(false);
    setSelectorHandoffOpacity(1);
    setTransitionSelectorOpacity(0);
    setTransitionSelectorSlug(null);
    setPhase("idle");
    clearReturnSelectorOpacity();
    unlockScroll();
  }, [clearSafetyTimer, setPhase]);

  const fadeOverlayOut = useCallback(async () => {
    setOverlayInstant(false);
    setPhase("revealing");
    setOverlayFading(true);
    await wait(520);
    completeTransition();
  }, [completeTransition, setPhase]);

  const completeReverseTransition = useCallback(() => {
    window.sessionStorage.removeItem(HOME_REVERSE_KEY);
    setOverlayInstant(true);
    setReturnSelectorOpacity(1);
    setTransitionSelectorOpacity(0);
    setOverlayVisible(false);
    setOverlayFading(false);
    completeTransition();
  }, [completeTransition]);

  const ensureReadyForPlayback = useCallback(async () => {
    if (prefersReducedMotion()) {
      return false;
    }

    const status = handoffLoader.getStatus();

    if (status.ready) {
      return true;
    }

    return handoffLoader.waitUntilReady(1250);
  }, []);

  const playHandoff = useCallback(
    async (direction: "forward" | "reverse", { skipReadyCheck = false } = {}) => {
      const ready = skipReadyCheck || (await ensureReadyForPlayback());

      if (!ready) {
        await wait(handoffSequence.fallbackFadeMs);
        await drawBlack();
        setReturnSelectorOpacity(direction === "reverse" ? 1 : 0);
        return;
      }

      const duration = handoffSequence.playbackDurationMs;
      const firstIndex = direction === "forward" ? 0 : handoffSequence.frameCount - 1;
      const lastIndex = direction === "forward" ? handoffSequence.frameCount - 1 : 0;

      drawFrame(firstIndex);

      await new Promise<void>((resolve) => {
        const startedAt = performance.now();

        const tick = (now: number) => {
          const progress = clamp((now - startedAt) / duration);
          const frameProgress = direction === "forward" ? progress : 1 - progress;
          const frameIndex = Math.round(frameProgress * (handoffSequence.frameCount - 1));

          drawFrame(frameIndex);

          if (direction === "forward") {
            const opacity =
              1 -
              clamp(
                (progress - FORWARD_SELECTOR_FADE_START) /
                  (FORWARD_SELECTOR_FADE_END - FORWARD_SELECTOR_FADE_START)
              );

            setSelectorHandoffOpacity(opacity);
            setTransitionSelectorOpacity(opacity);
          }

          if (direction === "reverse") {
            const opacity = clamp(
              (progress - REVERSE_SELECTOR_FADE_START) / (REVERSE_SELECTOR_FADE_END - REVERSE_SELECTOR_FADE_START)
            );

            setReturnSelectorOpacity(opacity);
            setTransitionSelectorOpacity(opacity);
          }

          if (progress < 1) {
            rafRef.current = requestAnimationFrame(tick);
            return;
          }

          drawFrame(lastIndex);
          resolve();
        };

        rafRef.current = requestAnimationFrame(tick);
      });
    },
    [drawBlack, drawFrame, ensureReadyForPlayback]
  );

  const armNavigationSafety = useCallback(() => {
    clearSafetyTimer();
    safetyTimerRef.current = window.setTimeout(() => {
      void fadeOverlayOut();
    }, 8000);
  }, [clearSafetyTimer, fadeOverlayOut]);

  const finishProjectArrivalIfReady = useCallback(() => {
    if (destinationReadyRef.current && phaseRef.current === "holding") {
      void fadeOverlayOut();
    }
  }, [fadeOverlayOut]);

  const startProjectHandoff = useCallback(
    (href: string) => {
      if (phaseRef.current !== "idle") {
        return;
      }

      pendingHrefRef.current = href;
      destinationReadyRef.current = false;
      lockScroll();
      setSelectorHandoffOpacity(1);
      setTransitionSelectorOpacity(1);
      setTransitionSelectorSlug(href.split("/").filter(Boolean).at(-1) ?? null);
      setReturnSelectorOpacity(1);
      setOverlayInstant(false);
      setOverlayVisible(true);
      setOverlayFading(false);
      setPhase("preparing");
      window.sessionStorage.setItem(CAN_REVERSE_KEY, "1");

      void (async () => {
        if (prefersReducedMotion()) {
          if (canvasRef.current) {
            fillCanvas(canvasRef.current);
          }
        } else {
          const firstFrame = await handoffLoader.loadFrame(0);

          if (canvasRef.current && firstFrame) {
            drawImageCover(canvasRef.current, firstFrame);
          } else if (canvasRef.current) {
            fillCanvas(canvasRef.current);
          }
        }

        setPhase("forward");
        await playHandoff("forward");
        setPhase("holding");
        await drawBlack();
        armNavigationSafety();
        router.push(href);
      })();
    },
    [armNavigationSafety, drawBlack, playHandoff, router, setPhase]
  );

  const startForwardPop = useCallback(() => {
    if (phaseRef.current !== "idle") {
      return;
    }

    destinationReadyRef.current = false;
    lockScroll();
    setSelectorHandoffOpacity(1);
    setTransitionSelectorOpacity(1);
    setTransitionSelectorSlug(window.location.pathname.split("/").filter(Boolean).at(-1) ?? null);
    setReturnSelectorOpacity(1);
    setOverlayInstant(false);
    setOverlayVisible(true);
    setOverlayFading(false);
    setPhase("forward-pop");
    armNavigationSafety();

    void (async () => {
      if (prefersReducedMotion()) {
        if (canvasRef.current) {
          fillCanvas(canvasRef.current);
        }
      } else {
        const firstFrame = await handoffLoader.loadFrame(0);

        if (canvasRef.current && firstFrame) {
          drawImageCover(canvasRef.current, firstFrame);
        } else if (canvasRef.current) {
          fillCanvas(canvasRef.current);
        }
      }

      await playHandoff("forward");
      await drawBlack();

      if (destinationReadyRef.current) {
        void fadeOverlayOut();
      } else {
        setPhase("holding");
      }
    })();
  }, [armNavigationSafety, drawBlack, fadeOverlayOut, playHandoff, setPhase]);

  const startReverseWhenReady = useCallback(() => {
    if (!pendingReverseRef.current || phaseRef.current !== "reverse-primed") {
      return;
    }

    pendingReverseRef.current = false;
    setPhase("reverse");

    void (async () => {
      if (prefersReducedMotion()) {
        setReturnSelectorOpacity(1);
        await wait(handoffSequence.fallbackFadeMs);
      } else {
        const ready = await ensureReadyForPlayback();

        if (ready) {
          setOverlayInstant(false);
          setOverlayVisible(true);
          setOverlayFading(false);
          await playHandoff("reverse", { skipReadyCheck: true });
        } else {
          setReturnSelectorOpacity(1);
        }
      }

      completeReverseTransition();
    })();
  }, [completeReverseTransition, ensureReadyForPlayback, playHandoff, setPhase]);

  useEffect(() => {
    const handlePopState = () => {
      const previousPath = previousPathRef.current;
      const nextPath = window.location.pathname;
      const canReverse = window.sessionStorage.getItem(CAN_REVERSE_KEY) === "1";

      if (isProjectPath(previousPath) && nextPath === "/" && canReverse) {
        pendingReverseRef.current = true;
        window.sessionStorage.setItem(HOME_REVERSE_KEY, "1");
        lockScroll();
        setReturnSelectorOpacity(0);
        setTransitionSelectorOpacity(0);
        setTransitionSelectorSlug(null);
        setOverlayVisible(false);
        setOverlayFading(false);
        setPhase("reverse-primed");
        return;
      }

      if (previousPath === "/" && isProjectPath(nextPath) && canReverse) {
        startForwardPop();
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => window.removeEventListener("popstate", handlePopState);
  }, [drawBlack, setPhase, startForwardPop]);

  useEffect(() => {
    previousPathRef.current = pathname;

    if (pathname === "/" && window.sessionStorage.getItem(HOME_REVERSE_KEY) === "1") {
      pendingReverseRef.current = true;
      lockScroll();
      setReturnSelectorOpacity(0);
      setTransitionSelectorOpacity(0);
      setTransitionSelectorSlug(null);
      setOverlayVisible(false);
      setOverlayFading(false);
      setPhase("reverse-primed");
    }
  }, [pathname, setPhase]);

  useEffect(() => {
    if (pathname === "/" && phaseRef.current === "idle") {
      handoffLoader.preloadDuringIdle();
    }
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      clearSafetyTimer();
      clearReturnSelectorOpacity();
      unlockScroll();
    };
  }, [clearSafetyTimer]);

  const value = useMemo<RouteTransitionContextValue>(
    () => ({
      startProjectHandoff,
      preloadHandoffSequence: () => handoffLoader.preloadDuringIdle(),
      markProjectPageReady: () => {
        destinationReadyRef.current = true;
        finishProjectArrivalIfReady();
      },
      markHomepageReadyForReverse: startReverseWhenReady,
      selectorDisabled: phase !== "idle",
      selectorSuppressed: phase === "holding" || phase === "forward-pop",
      selectorHandoffOpacity,
      isTransitioning: phase !== "idle"
    }),
    [finishProjectArrivalIfReady, phase, selectorHandoffOpacity, startProjectHandoff, startReverseWhenReady]
  );

  return (
    <RouteTransitionContext.Provider value={value}>
      {children}
      <div
        className="route-transition-layer"
        data-visible={overlayVisible ? "true" : undefined}
        data-fading={overlayFading ? "true" : undefined}
        data-instant={overlayInstant ? "true" : undefined}
        data-phase={phase}
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="route-transition-layer__canvas" />
      </div>
      <TransitionProjectSelector
        activeSlug={transitionSelectorSlug}
        opacity={transitionSelectorOpacity}
        visible={phase !== "idle" && phase !== "revealing" && transitionSelectorOpacity > 0.01}
      />
    </RouteTransitionContext.Provider>
  );
}

function TransitionProjectSelector({
  activeSlug,
  opacity,
  visible
}: {
  activeSlug: string | null;
  opacity: number;
  visible: boolean;
}) {
  return (
    <div
      className="cinematic-projects route-transition-projects"
      style={
        {
          "--selector-progress": 1,
          "--return-selector-opacity": 1,
          "--handoff-selector-opacity": opacity
        } as CSSProperties
      }
      data-visible={visible ? "true" : undefined}
      aria-hidden="true"
    >
      <p className="eyebrow">Selected Work</p>
      <ul>
        {projects.map((project, index) => (
          <li key={project.slug}>
            <div
              className="cinematic-projects__link"
              data-active={activeSlug === project.slug ? "true" : undefined}
            >
              <span className="cinematic-projects__index">{String(index + 1).padStart(2, "0")}</span>
              <span>
                <strong>{project.name}</strong>
                <span>{project.category}</span>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function useRouteTransition() {
  const context = useContext(RouteTransitionContext);

  if (!context) {
    throw new Error("useRouteTransition must be used inside RouteTransitionProvider");
  }

  return context;
}

export function shouldRestoreHomepageSequence() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.sessionStorage.getItem(HOME_REVERSE_KEY) === "1";
}
