"use client";

import { useEffect } from "react";
import { useRouteTransition } from "@/components/route-transition/route-transition-provider";

export function ProjectPageReveal() {
  const { markProjectPageReady } = useRouteTransition();

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      markProjectPageReady();
    });

    return () => cancelAnimationFrame(raf);
  }, [markProjectPageReady]);

  return null;
}
