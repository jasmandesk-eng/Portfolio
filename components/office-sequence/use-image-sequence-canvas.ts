"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { getOfficeSequenceFrameSrc, officeSequence } from "@/content/office-sequence";

type UseImageSequenceCanvasOptions = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  frameIndex: number;
  focusX?: number;
  focusY?: number;
};

type LoaderState = {
  cache: Map<number, HTMLImageElement>;
  loading: Set<number>;
  queued: Set<number>;
  queue: number[];
};

type IdleCapableWindow = Window & {
  requestIdleCallback?: (callback: IdleRequestCallback) => number;
  cancelIdleCallback?: (handle: number) => void;
};

const FIRST_BATCH_COUNT = 12;
const NEARBY_RADIUS = 8;
const MAX_CONCURRENT_LOADS = 4;

export function useImageSequenceCanvas({
  canvasRef,
  frameIndex,
  focusX = 0.5,
  focusY = 0.52
}: UseImageSequenceCanvasOptions) {
  const [loadedCount, setLoadedCount] = useState(0);
  const targetFrameRef = useRef(frameIndex);
  const drawnFrameRef = useRef(-1);
  const rafRef = useRef<number | null>(null);
  const pumpQueueRef = useRef<() => void>(() => undefined);
  const scheduleDrawRef = useRef<(index?: number, force?: boolean) => void>(() => undefined);
  const mountedRef = useRef(false);
  const loaderRef = useRef<LoaderState>({
    cache: new Map(),
    loading: new Set(),
    queued: new Set(),
    queue: []
  });

  const validFrameIndexes = useMemo(
    () => Array.from({ length: officeSequence.frameCount }, (_, index) => index),
    []
  );

  useEffect(() => {
    targetFrameRef.current = frameIndex;
  }, [frameIndex]);

  useEffect(() => {
    mountedRef.current = true;
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const loader = loaderRef.current;

    const getClosestLoadedFrame = (index: number) => {
      if (loader.cache.has(index)) {
        return index;
      }

      for (let offset = 1; offset <= NEARBY_RADIUS; offset += 1) {
        const next = index + offset;
        const previous = index - offset;

        if (loader.cache.has(next)) {
          return next;
        }

        if (loader.cache.has(previous)) {
          return previous;
        }
      }

      return null;
    };

    const drawFrame = (index: number, force = false) => {
      const resolvedIndex = getClosestLoadedFrame(index);
      const image = resolvedIndex === null ? undefined : loader.cache.get(resolvedIndex);

      if (!image || resolvedIndex === null || (!force && drawnFrameRef.current === resolvedIndex)) {
        return;
      }

      const context = canvas.getContext("2d");

      if (!context) {
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvasWidth = Math.max(1, Math.round(rect.width * dpr));
      const canvasHeight = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) {
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
      }

      const scale = Math.max(canvasWidth / image.naturalWidth, canvasHeight / image.naturalHeight);
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      const drawX = (canvasWidth - drawWidth) * focusX;
      const drawY = (canvasHeight - drawHeight) * focusY;

      context.clearRect(0, 0, canvasWidth, canvasHeight);
      context.drawImage(image, drawX, drawY, drawWidth, drawHeight);
      drawnFrameRef.current = resolvedIndex;
    };

    const scheduleDraw = (index = targetFrameRef.current, force = false) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        drawFrame(index, force);
      });
    };

    const pumpQueue = () => {
      while (loader.loading.size < MAX_CONCURRENT_LOADS && loader.queue.length > 0) {
        const index = loader.queue.shift();

        if (index === undefined || loader.cache.has(index) || loader.loading.has(index)) {
          continue;
        }

        loader.queued.delete(index);
        loader.loading.add(index);

        const image = new Image();
        image.decoding = "async";
        image.src = getOfficeSequenceFrameSrc(index);

        const finish = () => {
          if (!mountedRef.current) {
            return;
          }

          loader.loading.delete(index);
          pumpQueue();
        };

        image
          .decode()
          .catch(() => undefined)
          .then(() => {
            if (!mountedRef.current) {
              return;
            }

            loader.cache.set(index, image);
            setLoadedCount(loader.cache.size);

            if (index === targetFrameRef.current || drawnFrameRef.current === -1) {
              scheduleDraw(targetFrameRef.current, drawnFrameRef.current === -1);
            }
          })
          .finally(finish);
      }
    };

    pumpQueueRef.current = pumpQueue;

    const enqueueFrame = (index: number, priority = false) => {
      if (
        index < 0 ||
        index >= officeSequence.frameCount ||
        loader.cache.has(index) ||
        loader.loading.has(index) ||
        loader.queued.has(index)
      ) {
        return;
      }

      loader.queued.add(index);

      if (priority) {
        loader.queue.unshift(index);
      } else {
        loader.queue.push(index);
      }
    };

    const enqueueNearby = (index: number) => {
      enqueueFrame(index, true);

      for (let offset = 1; offset <= NEARBY_RADIUS; offset += 1) {
        enqueueFrame(index + offset);
        enqueueFrame(index - offset);
      }

      pumpQueue();
    };

    const handleResize = () => {
      scheduleDraw(targetFrameRef.current, true);
    };

    scheduleDrawRef.current = scheduleDraw;

    enqueueFrame(0, true);

    for (let index = 1; index < FIRST_BATCH_COUNT; index += 1) {
      enqueueFrame(index);
    }

    pumpQueue();

    const idleWindow = window as IdleCapableWindow;
    const idleHandle = idleWindow.requestIdleCallback
      ? idleWindow.requestIdleCallback(() => {
          validFrameIndexes.forEach((index) => enqueueFrame(index));
          pumpQueue();
        })
      : window.setTimeout(() => {
          validFrameIndexes.forEach((index) => enqueueFrame(index));
          pumpQueue();
        }, 350);

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(canvas);

    window.addEventListener("resize", handleResize);

    const frameWatcher = window.setInterval(() => {
      enqueueNearby(targetFrameRef.current);
      scheduleDraw(targetFrameRef.current);
    }, 120);

    return () => {
      mountedRef.current = false;

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      if (idleWindow.cancelIdleCallback && typeof idleHandle === "number") {
        idleWindow.cancelIdleCallback(idleHandle);
      } else {
        window.clearTimeout(idleHandle);
      }

      window.clearInterval(frameWatcher);
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
    };
  }, [canvasRef, focusX, focusY, validFrameIndexes]);

  useEffect(() => {
    const loader = loaderRef.current;
    targetFrameRef.current = frameIndex;

    if (!loader.cache.has(frameIndex)) {
      const nearby = [frameIndex];

      for (let offset = 1; offset <= NEARBY_RADIUS; offset += 1) {
        nearby.push(frameIndex + offset, frameIndex - offset);
      }

      nearby.forEach((index, order) => {
        if (
          index >= 0 &&
          index < officeSequence.frameCount &&
          !loader.cache.has(index) &&
          !loader.loading.has(index) &&
          !loader.queued.has(index)
        ) {
          loader.queued.add(index);
          loader.queue.splice(order, 0, index);
        }
      });
    }

    pumpQueueRef.current();
    scheduleDrawRef.current(frameIndex);
  }, [frameIndex]);

  return { loadedCount };
}
