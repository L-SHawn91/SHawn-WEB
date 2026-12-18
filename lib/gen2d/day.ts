// Day Pastel: soft drifting colour fields + silky flow-field ribbons + fine paper grain. Canvas 2D only.
import { createNoise3D, type Noise3D } from "./noise";
import { mulberry32 } from "./random";

type RGB = readonly [number, number, number];

const rgba = (c: RGB, a: number) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

// Peach, blush, lavender, sky, mint, butter, lilac.
const BLOB_COLORS: readonly RGB[] = [
  [255, 205, 182],
  [255, 190, 210],
  [204, 190, 255],
  [172, 214, 255],
  [190, 242, 222],
  [255, 214, 196],
  [226, 196, 255],
];
const RIBBON_COLORS: readonly RGB[] = [
  [255, 176, 160],
  [255, 168, 196],
  [176, 160, 250],
  [140, 196, 250],
  [148, 224, 190],
  [255, 190, 150],
];

type Blob = { color: RGB; bx: number; by: number; rad: number; alpha: number; seed: number };
type Ribbon = {
  color: RGB;
  sx: number;
  sy: number;
  width: number;
  alpha: number;
  steps: number;
  zoff: number;
  bias: number;
};

export type DayScene = {
  kind: "day";
  w: number;
  h: number;
  noise: Noise3D;
  blobs: Blob[];
  ribbons: Ribbon[];
};

export function createDayScene(w: number, h: number, seed: number): DayScene {
  const rng = mulberry32(seed);
  const noise = createNoise3D(mulberry32(seed ^ 0x51ed270b));
  const diag = Math.hypot(w, h);

  const blobs: Blob[] = BLOB_COLORS.map((color, i) => ({
    color,
    bx: 0.08 + rng() * 0.84,
    by: 0.08 + rng() * 0.84,
    rad: (0.34 + rng() * 0.26) * Math.max(w, h * 1.15),
    alpha: 0.62 + rng() * 0.28,
    seed: i * 3.17 + rng() * 5,
  }));

  const ribbons: Ribbon[] = Array.from({ length: 24 }, (_, i) => ({
    color: RIBBON_COLORS[i % RIBBON_COLORS.length],
    sx: -0.1 + rng() * 1.2,
    sy: -0.1 + rng() * 1.2,
    width: (0.01 + rng() * 0.032) * diag,
    alpha: (0.2 + rng() * 0.2) * (w < h ? 1.35 : 1),
    steps: 62 + Math.floor(rng() * 30),
    zoff: rng() * 100,
    bias: -0.5 + rng() * 0.5,
  }));

  return { kind: "day", w, h, noise, blobs, ribbons };
}

export function drawDay(ctx: CanvasRenderingContext2D, s: DayScene, t: number) {
  const { w, h, noise } = s;
  const diag = Math.hypot(w, h);

  // Base: cream -> lavender mist -> pale sky.
  const base = ctx.createLinearGradient(0, 0, w * 0.35, h);
  base.addColorStop(0, "#fff3ea");
  base.addColorStop(0.5, "#f2eefc");
  base.addColorStop(1, "#e3f1fb");
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Drifting colour fields.
  for (const b of s.blobs) {
    const x = (b.bx + noise(b.seed, t * 0.04, 0) * 0.16) * w;
    const y = (b.by + noise(b.seed, t * 0.04, 9.1) * 0.16) * h;
    const r = b.rad * (0.92 + 0.12 * noise(b.seed, 4.2, t * 0.03));
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(b.color, b.alpha));
    g.addColorStop(0.5, rgba(b.color, b.alpha * 0.4));
    g.addColorStop(1, rgba(b.color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Silky flow-field ribbons.
  const freq = 1.5 / diag;
  const stepLen = diag * 0.0125;
  const px = new Float32Array(96);
  const py = new Float32Array(96);
  for (const rb of s.ribbons) {
    const n = Math.min(rb.steps, 96);
    let x = rb.sx * w;
    let y = rb.sy * h;
    for (let i = 0; i < n; i++) {
      px[i] = x;
      py[i] = y;
      const a = noise(x * freq, y * freq, rb.zoff + t * 0.035) * Math.PI * 1.5 + rb.bias;
      x += Math.cos(a) * stepLen;
      y += Math.sin(a) * stepLen;
    }
    const grad = ctx.createLinearGradient(px[0], py[0], px[n - 1], py[n - 1]);
    grad.addColorStop(0, rgba(rb.color, 0));
    grad.addColorStop(0.5, rgba(rb.color, rb.alpha));
    grad.addColorStop(1, rgba(rb.color, 0));

    // Tapered ribbon polygon.
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const j = Math.min(n - 1, i + 1);
      const k = Math.max(0, i - 1);
      let dx = px[j] - px[k];
      let dy = py[j] - py[k];
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      const wid = rb.width * Math.pow(Math.sin((Math.PI * i) / (n - 1)), 0.85);
      const lx = px[i] - dy * wid * 0.5;
      const ly = py[i] + dx * wid * 0.5;
      if (i === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    }
    for (let i = n - 1; i >= 0; i--) {
      const j = Math.min(n - 1, i + 1);
      const k = Math.max(0, i - 1);
      let dx = px[j] - px[k];
      let dy = py[j] - py[k];
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      const wid = rb.width * Math.pow(Math.sin((Math.PI * i) / (n - 1)), 0.85);
      ctx.lineTo(px[i] + dy * wid * 0.5, py[i] - dx * wid * 0.5);
    }
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Fine highlight thread along the ribbon.
    ctx.beginPath();
    ctx.moveTo(px[0], py[0]);
    for (let i = 1; i < n; i++) ctx.lineTo(px[i], py[i]);
    const hl = ctx.createLinearGradient(px[0], py[0], px[n - 1], py[n - 1]);
    hl.addColorStop(0, "rgba(255,255,255,0)");
    hl.addColorStop(0.5, "rgba(255,255,255,0.55)");
    hl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = hl;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Soft light bloom, upper right.
  const bloom = ctx.createRadialGradient(w * 0.86, h * 0.06, 0, w * 0.86, h * 0.06, diag * 0.5);
  bloom.addColorStop(0, "rgba(255, 244, 214, 0.75)");
  bloom.addColorStop(1, "rgba(255, 244, 214, 0)");
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, w, h);
}
