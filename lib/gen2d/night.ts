// Night Constellation: procedurally generated sky. Canvas 2D only.
//  - deep navy->indigo gradient, noise-built milky-way band with dust lanes (baked once per size/seed)
//  - thousands of dust stars + a field of stars with power-law size/brightness and colour temperature
//  - twinkling stars and soft halos (animated), constellations generated from bright stars via a
//    minimum spanning tree that slowly trace in and fade out, and a rare shooting star.
import { createNoise3D, fbm } from "./noise";
import { clamp, mulberry32, smoothstep } from "./random";

type Star = {
  x: number;
  y: number;
  r: number;
  b: number; // brightness 0..1
  c: readonly [number, number, number];
  phase: number;
  speed: number;
  amp: number;
};

type Constellation = {
  stars: Star[];
  edges: [number, number][]; // MST order (growth order) so the trace reads naturally
  period: number;
  offset: number;
};

type Shoot = { start: number; x: number; y: number; dx: number; dy: number; len: number } | null;

export type NightScene = {
  kind: "night";
  w: number;
  h: number;
  base: HTMLCanvasElement;
  twinklers: Star[];
  constellations: Constellation[];
  sprites: Map<string, HTMLCanvasElement>;
  rng: () => number;
  nextShootAt: number;
  shoot: Shoot;
};

const TEMPS: readonly (readonly [number, number, number])[] = [
  [176, 200, 255],
  [208, 222, 255],
  [255, 255, 255],
  [255, 238, 214],
  [255, 214, 176],
];

function makeSprite(c: readonly [number, number, number]): HTMLCanvasElement {
  const size = 64;
  const cv = document.createElement("canvas");
  cv.width = size;
  cv.height = size;
  const g = cv.getContext("2d")!;
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0.95)`);
  grd.addColorStop(0.18, `rgba(${c[0]},${c[1]},${c[2]},0.42)`);
  grd.addColorStop(0.5, `rgba(${c[0]},${c[1]},${c[2]},0.1)`);
  grd.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return cv;
}

function segmentCrossesEllipse(
  ax: number, ay: number, bx: number, by: number, cx: number, cy: number, rx: number, ry: number,
): boolean {
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = (ax + (bx - ax) * t - cx) / rx;
    const y = (ay + (by - ay) * t - cy) / ry;
    if (x * x + y * y < 1) return true;
  }
  return false;
}

export function createNightScene(w: number, h: number, scale: number, seed: number): NightScene {
  const rng = mulberry32(seed);
  const noise = createNoise3D(mulberry32(seed ^ 0x2545f491));
  const diag = Math.hypot(w, h);
  const area = w * h;

  const base = document.createElement("canvas");
  base.width = Math.ceil(w * scale);
  base.height = Math.ceil(h * scale);
  const g = base.getContext("2d")!;
  g.scale(scale, scale);

  // --- sky gradient -----------------------------------------------------------------------------
  const sky = g.createLinearGradient(0, 0, w * 0.2, h);
  sky.addColorStop(0, "#04071a");
  sky.addColorStop(0.45, "#0a1230");
  sky.addColorStop(1, "#16194a");
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  const glowA = g.createRadialGradient(w * 0.9, h * 0.05, 0, w * 0.9, h * 0.05, diag * 0.55);
  glowA.addColorStop(0, "rgba(104, 84, 190, 0.30)");
  glowA.addColorStop(1, "rgba(104, 84, 190, 0)");
  g.fillStyle = glowA;
  g.fillRect(0, 0, w, h);
  const glowB = g.createRadialGradient(w * 0.15, h * 1.05, 0, w * 0.15, h * 1.05, diag * 0.6);
  glowB.addColorStop(0, "rgba(46, 128, 150, 0.22)");
  glowB.addColorStop(1, "rgba(46, 128, 150, 0)");
  g.fillStyle = glowB;
  g.fillRect(0, 0, w, h);

  // --- milky way band ---------------------------------------------------------------------------
  const angle = w >= h ? -0.5 : -1.05; // rising diagonal; steeper on portrait screens
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const sigma = diag * 0.085;
  const bandDensity = (x: number, y: number) => {
    const px = x - w / 2;
    const py = y - h / 2;
    const wob = fbm(noise, px * 0.0016, py * 0.0016, 3.3, 2) * diag * 0.1;
    const d = -px * sa + py * ca + wob;
    return Math.exp(-(d / sigma) * (d / sigma));
  };
  const lw = Math.ceil(w / 4);
  const lh = Math.ceil(h / 4);
  const mw = document.createElement("canvas");
  mw.width = lw;
  mw.height = lh;
  const mg = mw.getContext("2d")!;
  const img = mg.createImageData(lw, lh);
  for (let iy = 0; iy < lh; iy++) {
    for (let ix = 0; ix < lw; ix++) {
      const x = ix * 4;
      const y = iy * 4;
      const core = bandDensity(x, y);
      if (core < 0.02) continue;
      const cloud = fbm(noise, x * 0.004, y * 0.004, 11.1, 4) * 0.5 + 0.5;
      const fine = fbm(noise, x * 0.012, y * 0.012, 21.5, 3) * 0.5 + 0.5;
      const lane = smoothstep(0.58, 0.74, fbm(noise, x * 0.006 + 40, y * 0.011, 5.5, 3) * 0.5 + 0.5);
      let dens = core * (0.35 + 1.0 * cloud) * (0.7 + 0.5 * fine) * (1 - 0.55 * lane * core);
      dens = clamp(dens, 0, 1.2);
      const warm = smoothstep(0.45, 0.8, fbm(noise, x * 0.003, y * 0.003, 31.9, 2) * 0.5 + 0.5);
      const r = 120 + 135 * warm * 0.6;
      const gC = 138 + 70 * warm * 0.6;
      const bC = 255 - 85 * warm * 0.6;
      const idx = (iy * lw + ix) * 4;
      img.data[idx] = r;
      img.data[idx + 1] = gC;
      img.data[idx + 2] = bC;
      img.data[idx + 3] = clamp(dens * 78, 0, 255);
    }
  }
  mg.putImageData(img, 0, 0);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(mw, 0, 0, w, h);
  g.restore();

  // --- dust stars (baked, concentrated along the band) ------------------------------------------
  const dustCount = Math.round(area / 420);
  for (let i = 0; i < dustCount; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const dens = bandDensity(x, y);
    if (rng() > 0.18 + 0.82 * dens) continue;
    const a = 0.2 + rng() * 0.6;
    g.fillStyle = `rgba(214, 226, 255, ${a.toFixed(3)})`;
    const r = 0.35 + rng() * 0.45;
    g.fillRect(x, y, r * 1.6, r * 1.6);
  }

  // --- star field -------------------------------------------------------------------------------
  const sprites = new Map<string, HTMLCanvasElement>();
  const spriteFor = (c: readonly [number, number, number]) => {
    const key = c.join(",");
    let sp = sprites.get(key);
    if (!sp) {
      sp = makeSprite(c);
      sprites.set(key, sp);
    }
    return sp;
  };

  const count = Math.round(area / 3300);
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    const m = Math.pow(rng(), 3.2); // heavy tail: a few bright stars
    stars.push({
      x: rng() * w,
      y: rng() * h,
      r: 0.5 + m * 1.9,
      b: clamp(0.3 + m * 0.9 + rng() * 0.15, 0.25, 1),
      c: TEMPS[Math.floor(Math.pow(rng(), 1.3) * TEMPS.length)],
      phase: rng() * Math.PI * 2,
      speed: 0.7 + rng() * 1.9,
      amp: 0.18 + rng() * 0.42,
    });
  }
  stars.sort((a, b) => b.b - a.b);

  const twinklers: Star[] = [];
  stars.forEach((st, i) => {
    const dynamic = i < 40 || rng() < 0.32;
    if (dynamic) {
      twinklers.push(st);
      return;
    }
    g.fillStyle = `rgba(${st.c[0]},${st.c[1]},${st.c[2]},${st.b.toFixed(3)})`;
    g.beginPath();
    g.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    g.fill();
  });

  // --- constellations: MST over clusters of bright stars, kept clear of the centerpiece ----------
  const rx = w >= h ? Math.min(w * 0.36, 430) : w * 0.52; // portrait: the centerpiece spans the full width
  const ry = Math.min(h * 0.3, 270);
  const cx = w / 2;
  const cy = h / 2;
  const outside = (st: Star) => {
    const x = (st.x - cx) / rx;
    const y = (st.y - cy) / ry;
    return x * x + y * y > 1.05;
  };
  const pool = stars.filter((st) => st.b > 0.42 && st.y > 70 && outside(st)).slice(0, 110);
  const used = new Set<Star>();
  const constellations: Constellation[] = [];
  const wanted = w >= h ? 6 : 4;
  const reach = diag * 0.24;
  for (let attempt = 0; attempt < 60 && constellations.length < wanted; attempt++) {
    const free = pool.filter((p) => !used.has(p));
    if (free.length < 5) break;
    const seedStar = free[Math.floor(rng() * free.length)];
    const group = free
      .filter((p) => p !== seedStar && Math.hypot(p.x - seedStar.x, p.y - seedStar.y) < reach)
      .sort((a, b) => Math.hypot(a.x - seedStar.x, a.y - seedStar.y) - Math.hypot(b.x - seedStar.x, b.y - seedStar.y))
      .slice(0, 4 + Math.floor(rng() * 3));
    group.unshift(seedStar);
    if (group.length < 5) continue;

    // Prim's MST, recording edges in growth order.
    const inTree = [0];
    const edges: [number, number][] = [];
    while (inTree.length < group.length) {
      let best: [number, number] | null = null;
      let bestD = Infinity;
      for (const a of inTree) {
        for (let b = 0; b < group.length; b++) {
          if (inTree.includes(b)) continue;
          const d = Math.hypot(group[a].x - group[b].x, group[a].y - group[b].y);
          if (d < bestD) {
            bestD = d;
            best = [a, b];
          }
        }
      }
      if (!best) break;
      edges.push(best);
      inTree.push(best[1]);
    }
    if (edges.some(([a, b]) => segmentCrossesEllipse(group[a].x, group[a].y, group[b].x, group[b].y, cx, cy, rx, ry))) continue;
    group.forEach((p) => used.add(p));
    const period = 24 + rng() * 14;
    constellations.push({
      stars: group,
      edges,
      period,
      // spread phases; the first two are already tracing a moment after load
      offset: constellations.length < 2 ? period * (0.22 + 0.1 * constellations.length) : rng() * period,
    });
  }

  return {
    kind: "night",
    w,
    h,
    base,
    twinklers,
    constellations,
    sprites,
    rng: mulberry32(seed ^ 0x7f4a7c15),
    nextShootAt: 7 + rng() * 10,
    shoot: null,
  };
}

const ramp = (u: number, a: number, b: number) => smoothstep(a, b, u);

export function drawNight(ctx: CanvasRenderingContext2D, s: NightScene, t: number, staticFrame: boolean) {
  const { w, h } = s;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.drawImage(s.base, 0, 0, w, h);

  // Twinkling stars + halos.
  for (const st of s.twinklers) {
    const tw = staticFrame ? 0.75 : 0.5 + 0.5 * Math.sin(st.phase + t * st.speed);
    const a = clamp(st.b * (1 - st.amp + st.amp * tw * 1.25), 0, 1);
    if (st.r > 1.25 || st.b > 0.75) {
      const size = st.r * 11 * (0.85 + 0.3 * tw);
      ctx.globalAlpha = a * 0.55;
      ctx.drawImage(s.sprites.get(st.c.join(",")) ?? mkSprite(s, st.c), st.x - size / 2, st.y - size / 2, size, size);
    }
    ctx.globalAlpha = a;
    ctx.fillStyle = `rgb(${st.c[0]},${st.c[1]},${st.c[2]})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
    // diffraction spikes on the very brightest
    if (st.r > 1.9 && a > 0.55) {
      ctx.globalAlpha = a * 0.35;
      ctx.strokeStyle = `rgb(${st.c[0]},${st.c[1]},${st.c[2]})`;
      ctx.lineWidth = 0.7;
      const L = st.r * 5.5;
      ctx.beginPath();
      ctx.moveTo(st.x - L, st.y);
      ctx.lineTo(st.x + L, st.y);
      ctx.moveTo(st.x, st.y - L);
      ctx.lineTo(st.x, st.y + L);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // Constellations: trace in, hold, fade out.
  for (let i = 0; i < s.constellations.length; i++) {
    const c = s.constellations[i];
    let env: number;
    let prog: number;
    if (staticFrame) {
      env = i < 4 ? 0.85 : 0;
      prog = 1;
    } else {
      const u = (((t + c.offset) % c.period) + c.period) % c.period / c.period;
      prog = ramp(u, 0.02, 0.3);
      env = ramp(u, 0.02, 0.12) * (1 - ramp(u, 0.62, 0.86));
    }
    if (env < 0.01) continue;
    const m = c.edges.length;
    ctx.lineWidth = 0.9;
    ctx.lineCap = "round";
    for (let e = 0; e < m; e++) {
      const p = clamp(prog * m - e, 0, 1);
      if (p <= 0) continue;
      const [ai, bi] = c.edges[e];
      const a = c.stars[ai];
      const b = c.stars[bi];
      ctx.strokeStyle = `rgba(176, 196, 255, ${(0.5 * env).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(a.x + (b.x - a.x) * p, a.y + (b.y - a.y) * p);
      ctx.stroke();
    }
    for (const st of c.stars) {
      ctx.globalAlpha = env * 0.9;
      const size = 20 + st.r * 4;
      ctx.drawImage(s.sprites.get(st.c.join(",")) ?? mkSprite(s, st.c), st.x - size / 2, st.y - size / 2, size, size);
      ctx.strokeStyle = "rgba(214, 226, 255, 0.55)";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(st.x, st.y, 4 + st.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Rare shooting star.
  if (!staticFrame) {
    if (!s.shoot && t >= s.nextShootAt) {
      const rr = s.rng;
      const ang = (0.3 + rr() * 0.35) * (rr() < 0.5 ? 1 : -1);
      const dirX = ang > 0 ? 1 : -1;
      s.shoot = {
        start: t,
        x: w * (dirX > 0 ? 0.05 + rr() * 0.4 : 0.55 + rr() * 0.4),
        y: h * (0.05 + rr() * 0.3),
        dx: Math.cos(ang) * dirX,
        dy: Math.abs(Math.sin(ang)) + 0.1,
        len: Math.hypot(w, h) * 0.28,
      };
    }
    if (s.shoot) {
      const k = (t - s.shoot.start) / 1.0;
      if (k >= 1) {
        s.shoot = null;
        s.nextShootAt = t + 24 + s.rng() * 36;
      } else {
        const head = easeOut(k);
        const tail = Math.max(0, head - 0.22);
        const hx = s.shoot.x + s.shoot.dx * s.shoot.len * head;
        const hy = s.shoot.y + s.shoot.dy * s.shoot.len * head;
        const tx = s.shoot.x + s.shoot.dx * s.shoot.len * tail;
        const ty = s.shoot.y + s.shoot.dy * s.shoot.len * tail;
        const fade = 1 - k;
        const grd = ctx.createLinearGradient(tx, ty, hx, hy);
        grd.addColorStop(0, "rgba(220, 230, 255, 0)");
        grd.addColorStop(1, `rgba(240, 246, 255, ${(0.9 * fade).toFixed(3)})`);
        ctx.strokeStyle = grd;
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();
      }
    }
  }
}

const easeOut = (k: number) => 1 - Math.pow(1 - k, 2.2);

function mkSprite(s: NightScene, c: readonly [number, number, number]): HTMLCanvasElement {
  const sp = makeSprite(c);
  s.sprites.set(c.join(","), sp);
  return sp;
}
