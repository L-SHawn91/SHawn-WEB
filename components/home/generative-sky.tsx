"use client";

import { useEffect, useRef } from "react";
import { createDayScene, drawDay, type DayScene } from "@/lib/gen2d/day";
import { createNightScene, drawNight, type NightScene } from "@/lib/gen2d/night";
import { createGrainPattern, drawGrain } from "@/lib/gen2d/grain";
import { hashString, localDayKey } from "@/lib/gen2d/random";

// Full-viewport generative 2D artwork (Canvas 2D only). Light theme = Day Pastel, dark theme = Night Constellation.
//  - seeded by the local calendar day: stable across reloads/re-renders/resizes, fresh tomorrow
//  - DPR capped at 2 (day art renders at <=0.85x: it is soft by design), ~30 fps, paused when the tab is hidden
//  - prefers-reduced-motion: one static frame, no loop
//  - switches instantly when <html class="dark"> changes (header sun/moon toggle)
const FRAME_MS = 1000 / 30;
const FRAME_SLACK_MS = 4; // rAF timestamps jitter; without slack a 60 Hz display would drop to ~20 fps
const DAY_RENDER_SCALE = 0.85; // the pastel art is soft by design; rendering slightly below 1x is cheaper and invisible
const STATIC_T = 9;

type Mode = "day" | "night";

export function GenerativeSky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const root = document.documentElement;
    const seed = hashString(`${localDayKey()}|gen2d-sky-v1`);
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let mode: Mode = root.classList.contains("dark") ? "night" : "day";
    let day: DayScene | null = null;
    let night: NightScene | null = null;
    let grain: CanvasPattern | null = null;
    let scale = 1;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let t0 = performance.now();
    let reduced = reducedQuery.matches;
    let resizeTimer = 0;
    let disposed = false;

    const modeScale = (m: Mode) =>
      Math.min(window.devicePixelRatio || 1, m === "night" ? 2 : 1) * (m === "night" ? 1 : DAY_RENDER_SCALE);

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      scale = modeScale(mode);
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      grain = createGrainPattern(ctx, seed ^ 0x9e3779b9);
      day = null;
      night = null;
      if (mode === "day") day = createDayScene(w, h, seed);
      else night = createNightScene(w, h, scale, seed);
    };

    const draw = (t: number, staticFrame: boolean) => {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      if (mode === "day" && day) {
        drawDay(ctx, day, t);
        drawGrain(ctx, grain, 0.2, canvas.width, canvas.height);
      } else if (night) {
        drawNight(ctx, night, t, staticFrame);
        drawGrain(ctx, grain, 0.14, canvas.width, canvas.height);
      }
    };

    const drawOnce = () => draw(reduced ? STATIC_T : (performance.now() - t0) / 1000, reduced);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - FRAME_SLACK_MS) return;
      last = now;
      draw((now - t0) / 1000, false);
    };
    const start = () => {
      if (raf || reduced || document.hidden || disposed) return;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    layout();
    drawOnce();
    canvas.dataset.ready = "true";
    start();

    // Theme toggle: swap artwork immediately.
    const themeObserver = new MutationObserver(() => {
      const next: Mode = root.classList.contains("dark") ? "night" : "day";
      if (next === mode) return;
      mode = next;
      layout();
      drawOnce();
    });
    themeObserver.observe(root, { attributes: true, attributeFilter: ["class"] });

    // Resize: regenerate (same seed => same composition) after a short debounce.
    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const rect = canvas.getBoundingClientRect();
        if (Math.round(rect.width) === w && Math.round(rect.height) === h) return;
        layout();
        drawOnce();
      }, 150);
    });
    resizeObserver.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else {
        last = 0;
        start();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onReduced = () => {
      reduced = reducedQuery.matches;
      if (reduced) {
        stop();
        drawOnce();
      } else {
        t0 = performance.now();
        start();
      }
    };
    reducedQuery.addEventListener("change", onReduced);

    return () => {
      disposed = true;
      stop();
      window.clearTimeout(resizeTimer);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedQuery.removeEventListener("change", onReduced);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100 motion-reduce:transition-none"
    />
  );
}
