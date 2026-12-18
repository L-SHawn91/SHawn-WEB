// Shared fine grain tile (generated once, seeded). Drawn in device pixels by the day and night scenes.
import { mulberry32 } from "./random";

export function createGrainPattern(ctx: CanvasRenderingContext2D, seed: number): CanvasPattern | null {
  const rng = mulberry32(seed);
  const size = 160;
  const tile = document.createElement("canvas");
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;
  const img = tctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = rng() > 0.5 ? 255 : 40;
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = Math.floor(rng() * 34);
  }
  tctx.putImageData(img, 0, 0);
  return ctx.createPattern(tile, "repeat");
}

export function drawGrain(ctx: CanvasRenderingContext2D, grain: CanvasPattern | null, alpha: number, canvasW: number, canvasH: number) {
  if (!grain) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grain;
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.restore();
}
