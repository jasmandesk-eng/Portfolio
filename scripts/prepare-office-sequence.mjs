import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import sharp from "sharp";

const MAX_WIDTH = 1920;
const WEBP_QUALITY = 82;
const sourceDir = process.env.SEQUENCE_SOURCE
  ? path.resolve(process.env.SEQUENCE_SOURCE)
  : path.join(process.cwd(), "portfolio sequence");

const sequences = [
  {
    name: "office",
    sourceStartFrame: 86400,
    sourceEndFrame: 86523,
    outputDir: path.join(process.cwd(), "public", "assets", "office-sequence")
  },
  {
    name: "handoff",
    sourceStartFrame: 86524,
    sourceEndFrame: 86617,
    outputDir: path.join(process.cwd(), "public", "assets", "handoff-sequence")
  }
];

function formatBytes(bytes) {
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 2)} ${units[unitIndex]}`;
}

async function fileSize(filePath) {
  const stats = await fs.stat(filePath);

  return stats.size;
}

async function optimizeSequence(sequence) {
  await fs.mkdir(sequence.outputDir, { recursive: true });
  let originalTotal = 0;
  let optimizedTotal = 0;
  let optimizedCount = 0;

  for (let sourceFrame = sequence.sourceStartFrame; sourceFrame <= sequence.sourceEndFrame; sourceFrame += 1) {
    const outputIndex = sourceFrame - sequence.sourceStartFrame;
    const inputPath = path.join(sourceDir, `sequence000${sourceFrame}.png`);
    const outputPath = path.join(sequence.outputDir, `frame-${String(outputIndex).padStart(4, "0")}.webp`);
    const inputSize = await fileSize(inputPath);
    const image = sharp(inputPath).rotate();
    const metadata = await image.metadata();
    const pipeline =
      metadata.width && metadata.width > MAX_WIDTH
        ? image.resize({ width: MAX_WIDTH, withoutEnlargement: true })
        : image;

    await pipeline
      .webp({
        quality: WEBP_QUALITY,
        effort: 5,
        smartSubsample: true
      })
      .toFile(outputPath);

    originalTotal += inputSize;
    optimizedTotal += await fileSize(outputPath);
    optimizedCount += 1;
  }

  console.log(`Optimized ${sequence.name} sequence: ${optimizedCount} frames`);
  console.log(`Source: ${sourceDir}`);
  console.log(`Output: ${sequence.outputDir}`);
  console.log(`Original total: ${formatBytes(originalTotal)}`);
  console.log(`Optimized total: ${formatBytes(optimizedTotal)}`);
  console.log(`Saved: ${formatBytes(originalTotal - optimizedTotal)}`);

  return {
    optimizedCount,
    originalTotal,
    optimizedTotal
  };
}

async function main() {
  let originalGrandTotal = 0;
  let optimizedGrandTotal = 0;
  let frameGrandTotal = 0;

  for (const sequence of sequences) {
    const summary = await optimizeSequence(sequence);
    originalGrandTotal += summary.originalTotal;
    optimizedGrandTotal += summary.optimizedTotal;
    frameGrandTotal += summary.optimizedCount;
    console.log("");
  }

  console.log(`Optimized ${frameGrandTotal} frames across ${sequences.length} sequences`);
  console.log(`Combined original total: ${formatBytes(originalGrandTotal)}`);
  console.log(`Combined optimized total: ${formatBytes(optimizedGrandTotal)}`);
  console.log(`Combined saved: ${formatBytes(originalGrandTotal - optimizedGrandTotal)}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
