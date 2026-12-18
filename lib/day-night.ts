// Single source of truth for the day/night theme default AND the one pre-paint initialization path.
//
// Resolution order (first match wins):
//   1. saved manual choice in localStorage "theme" ("light" | "dark") -> always respected
//   2. local hour: 06:00-17:59 -> "light" (Day Pastel); 18:00-05:59 -> "dark" (Night Constellation)
// The hour default is never written to storage, so it keeps following the clock until the visitor toggles by hand.

export const THEME_STORAGE_KEY = "theme";
export const DAY_START_HOUR = 6;
export const NIGHT_START_HOUR = 18;

export type ThemeName = "light" | "dark";

export function themeForHour(hour: number): ThemeName {
  return hour >= DAY_START_HOUR && hour < NIGHT_START_HOUR ? "light" : "dark";
}

export function themeForNow(now: Date = new Date()): ThemeName {
  return themeForHour(now.getHours());
}

// Inline script rendered in <head> (app/layout.tsx). It is the ONLY code that sets the initial theme class,
// and it runs synchronously before the first paint, so a daytime visitor never sees a dark frame.
export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var h=new Date().getHours();var t=(s==="light"||s==="dark")?s:(h>=${DAY_START_HOUR}&&h<${NIGHT_START_HOUR}?"light":"dark");var r=document.documentElement;r.classList.remove("light","dark");r.classList.add(t);r.style.colorScheme=t;}catch(e){}})();`;
