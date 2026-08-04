export type ImageSequenceConfig = {
  sourceStartFrame: number;
  sourceEndFrame: number;
  frameCount: number;
  assetPath: string;
  filenamePrefix: string;
  filenamePad: number;
};

export const officeSequence = {
  sourceStartFrame: 86400,
  sourceEndFrame: 86523,
  frameCount: 124,
  assetPath: "/assets/office-sequence",
  filenamePrefix: "frame",
  filenamePad: 4,
  scroll: {
    shutterStart: 0,
    shutterEnd: 0.3,
    frameScrubStart: 0,
    frameScrubEnd: 0.86,
    selectorStart: 0.72,
    selectorEnd: 0.84,
    returnProgress: 0.88
  }
} as const satisfies ImageSequenceConfig & {
  scroll: {
    shutterStart: number;
    shutterEnd: number;
    frameScrubStart: number;
    frameScrubEnd: number;
    selectorStart: number;
    selectorEnd: number;
    returnProgress: number;
  };
};

export const handoffSequence = {
  sourceStartFrame: 86524,
  sourceEndFrame: 86617,
  frameCount: 94,
  assetPath: "/assets/handoff-sequence",
  filenamePrefix: "frame",
  filenamePad: 4,
  playbackDurationMs: 2100,
  fallbackFadeMs: 320
} as const satisfies ImageSequenceConfig & {
  playbackDurationMs: number;
  fallbackFadeMs: number;
};

export function getSequenceFrameSrc(sequence: ImageSequenceConfig, index: number) {
  const frame = String(index).padStart(sequence.filenamePad, "0");

  return `${sequence.assetPath}/${sequence.filenamePrefix}-${frame}.webp`;
}

export function getOfficeSequenceFrameSrc(index: number) {
  return getSequenceFrameSrc(officeSequence, index);
}

export function getHandoffSequenceFrameSrc(index: number) {
  return getSequenceFrameSrc(handoffSequence, index);
}
