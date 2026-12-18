// Single source of truth for the day/night theme default AND the one pre-paint initialization path.
//
// Resolution order (first match wins):
//   1. stored "light" | "dark" (manual toggle) -> always respected
//   2. stored "system" (legacy next-themes value) -> follows prefers-color-scheme
//   3. otherwise (nothing stored, unreadable storage, or an unknown value) -> local hour:
//      06:00-17:59 -> "light" (Day Pastel); 18:00-05:59 -> "dark" (Night Constellation)
// The hour default is never written to storage, so it keeps following the clock until the visitor toggles by hand.
// The manual toggle always writes an explicit "light" or "dark".

export const THEME_STORAGE_KEY = "theme";
export const DAY_START_HOUR = 6;
export const NIGHT_START_HOUR = 18;
export const SYSTEM_DARK_QUERY = "(prefers-color-scheme: dark)";

export type ThemeName = "light" | "dark";
export type StoredTheme = ThemeName | "system";

export function themeForHour(hour: number): ThemeName {
  return hour >= DAY_START_HOUR && hour < NIGHT_START_HOUR ? "light" : "dark";
}

export function themeForNow(now: Date = new Date()): ThemeName {
  return themeForHour(now.getHours());
}

export function parseStoredTheme(value: string | null | undefined): StoredTheme | null {
  return value === "light" || value === "dark" || value === "system" ? value : null;
}

/** `systemPrefersDark` is null when the preference cannot be read (no matchMedia): then "system" falls back to the clock. */
export function resolveTheme(stored: StoredTheme | null, systemPrefersDark: boolean | null, hour: number): ThemeName {
  if (stored === "light" || stored === "dark") return stored;
  if (stored === "system" && systemPrefersDark !== null) return systemPrefersDark ? "dark" : "light";
  return themeForHour(hour);
}

// Inline script rendered in <head> (app/layout.tsx). It is the ONLY code that sets the initial theme class,
// and it runs synchronously before the first paint, so a daytime visitor never sees a dark frame.
// Storage access, the media-query read and the DOM write each have their own try/catch, so a failure in one
// step (e.g. localStorage throwing in a locked-down browser) never skips the clock fallback.
export const THEME_INIT_SCRIPT = `(function(){var s=null;try{s=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}var t;if(s==="light"||s==="dark"){t=s}else if(s==="system"){try{t=window.matchMedia(${JSON.stringify(SYSTEM_DARK_QUERY)}).matches?"dark":"light"}catch(e){}}if(!t){var h=new Date().getHours();t=h>=${DAY_START_HOUR}&&h<${NIGHT_START_HOUR}?"light":"dark"}try{var r=document.documentElement;r.classList.remove("light","dark");r.classList.add(t);r.style.colorScheme=t}catch(e){}})();`;
