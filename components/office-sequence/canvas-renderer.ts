"use client";

export type CanvasFocus = {
  focusX?: number;
  focusY?: number;
};

export function prepareCanvas(canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  return { width, height };
}

export function fillCanvas(canvas: HTMLCanvasElement, color = "#000000") {
  const context = canvas.getContext("2d");

  if (!context) {
    return;
  }

  const { width, height } = prepareCanvas(canvas);
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
}

export function drawImageCover(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  { focusX = 0.5, focusY = 0.52 }: CanvasFocus = {}
) {
  const context = canvas.getContext("2d");

  if (!context) {
    return;
  }

  const { width, height } = prepareCanvas(canvas);
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  const drawX = (width - drawWidth) * focusX;
  const drawY = (height - drawHeight) * focusY;

  context.clearRect(0, 0, width, height);
  context.drawImage(image, drawX, drawY, drawWidth, drawHeight);
}
