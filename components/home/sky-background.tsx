// Homepage sky: CSS base gradients (visible instantly, and when JS/canvas is unavailable) with the generative
// 2D canvas artwork on top (components/home/generative-sky.tsx, lib/gen2d/*). Light = Day Pastel, dark = Night
// Constellation, switched by the `dark` class that the single pre-paint theme script sets on <html>.
// Decoration only: it encodes no data.
import { GenerativeSky } from "@/components/home/generative-sky";

export function SkyBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0 dark:hidden"
        style={{ background: "linear-gradient(160deg, #fff3ea 0%, #f2eefc 50%, #e3f1fb 100%)" }}
      />
      <div
        className="absolute inset-0 hidden dark:block"
        style={{ background: "linear-gradient(170deg, #04071a 0%, #0a1230 45%, #16194a 100%)" }}
      />
      <GenerativeSky />
    </div>
  );
}
