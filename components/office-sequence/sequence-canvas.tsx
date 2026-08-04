"use client";

import { useEffect, useRef } from "react";
import { useImageSequenceCanvas } from "@/components/office-sequence/use-image-sequence-canvas";
import { getOfficeSequenceFrameSrc } from "@/content/office-sequence";

type SequenceCanvasProps = {
  frameIndex: number;
  onLoadedCountChange?: (loadedCount: number) => void;
};

export function SequenceCanvas({ frameIndex, onLoadedCountChange }: SequenceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { loadedCount } = useImageSequenceCanvas({ canvasRef, frameIndex });

  useEffect(() => {
    onLoadedCountChange?.(loadedCount);
  }, [loadedCount, onLoadedCountChange]);

  return (
    <div
      className="cinematic-sequence"
      style={{ backgroundImage: `url(${getOfficeSequenceFrameSrc(0)})` }}
      data-loaded-count={loadedCount}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="cinematic-sequence__canvas" />
    </div>
  );
}
