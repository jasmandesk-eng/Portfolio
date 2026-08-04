"use client";

import type { ImageSequenceConfig } from "@/content/office-sequence";
import { getSequenceFrameSrc } from "@/content/office-sequence";

type IdleCapableWindow = Window & {
  requestIdleCallback?: (callback: IdleRequestCallback) => number;
};

export type SequenceLoadSummary = {
  loaded: number;
  failed: number;
  total: number;
};

export type ImageSequenceLoader = {
  getStatus: () => SequenceLoadSummary & { ready: boolean; started: boolean };
  getCachedFrame: (index: number) => HTMLImageElement | undefined;
  getNearestCachedFrame: (index: number) => HTMLImageElement | undefined;
  loadFrame: (index: number) => Promise<HTMLImageElement | null>;
  preloadAll: () => Promise<SequenceLoadSummary>;
  preloadDuringIdle: () => void;
  waitUntilReady: (timeoutMs: number) => Promise<boolean>;
  release: () => void;
};

export function createImageSequenceLoader(
  sequence: ImageSequenceConfig,
  { maxConcurrent = 5 }: { maxConcurrent?: number } = {}
): ImageSequenceLoader {
  const cache = new Map<number, HTMLImageElement>();
  const failed = new Set<number>();
  const loading = new Map<number, Promise<HTMLImageElement | null>>();
  let preloadPromise: Promise<SequenceLoadSummary> | null = null;
  let idlePreloadStarted = false;

  const getStatus = () => ({
    loaded: cache.size,
    failed: failed.size,
    total: sequence.frameCount,
    ready: cache.size + failed.size === sequence.frameCount && failed.size === 0,
    started: idlePreloadStarted || preloadPromise !== null || loading.size > 0 || cache.size > 0
  });

  const loadFrame = (index: number) => {
    if (index < 0 || index >= sequence.frameCount) {
      return Promise.resolve(null);
    }

    const cached = cache.get(index);

    if (cached) {
      return Promise.resolve(cached);
    }

    const pending = loading.get(index);

    if (pending) {
      return pending;
    }

    const promise = new Promise<HTMLImageElement | null>((resolve) => {
      const image = new Image();
      image.decoding = "async";

      image.onload = () => {
        image
          .decode()
          .catch(() => undefined)
          .then(() => {
            cache.set(index, image);
            resolve(image);
          });
      };

      image.onerror = () => {
        failed.add(index);
        resolve(null);
      };

      image.src = getSequenceFrameSrc(sequence, index);
    }).finally(() => {
      loading.delete(index);
    });

    loading.set(index, promise);

    return promise;
  };

  const preloadAll = () => {
    if (preloadPromise) {
      return preloadPromise;
    }

    idlePreloadStarted = true;

    preloadPromise = new Promise<SequenceLoadSummary>((resolve) => {
      let nextIndex = 0;
      let active = 0;

      const runNext = () => {
        while (active < maxConcurrent && nextIndex < sequence.frameCount) {
          const index = nextIndex;
          nextIndex += 1;
          active += 1;

          loadFrame(index).finally(() => {
            active -= 1;

            if (nextIndex >= sequence.frameCount && active === 0) {
              resolve(getStatus());
              return;
            }

            runNext();
          });
        }
      };

      runNext();
    });

    return preloadPromise;
  };

  const preloadDuringIdle = () => {
    if (idlePreloadStarted) {
      return;
    }

    idlePreloadStarted = true;

    if (typeof window === "undefined") {
      return;
    }

    const idleWindow = window as IdleCapableWindow;

    if (idleWindow.requestIdleCallback) {
      idleWindow.requestIdleCallback(() => {
        void preloadAll();
      });
      return;
    }

    window.setTimeout(() => {
      void preloadAll();
    }, 600);
  };

  const waitUntilReady = async (timeoutMs: number) => {
    if (getStatus().ready) {
      return true;
    }

    const ready = preloadAll().then(() => getStatus().ready);
    const timeout = new Promise<boolean>((resolve) => {
      window.setTimeout(() => resolve(false), timeoutMs);
    });

    return Promise.race([ready, timeout]);
  };

  const getCachedFrame = (index: number) => cache.get(index);

  const getNearestCachedFrame = (index: number) => {
    const exact = cache.get(index);

    if (exact) {
      return exact;
    }

    for (let offset = 1; offset < sequence.frameCount; offset += 1) {
      const next = cache.get(index + offset);
      const previous = cache.get(index - offset);

      if (next) {
        return next;
      }

      if (previous) {
        return previous;
      }
    }

    return undefined;
  };

  const release = () => {
    cache.clear();
    failed.clear();
    loading.clear();
    preloadPromise = null;
    idlePreloadStarted = false;
  };

  return {
    getStatus,
    getCachedFrame,
    getNearestCachedFrame,
    loadFrame,
    preloadAll,
    preloadDuringIdle,
    waitUntilReady,
    release
  };
}
