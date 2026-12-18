// Day Pastel / Night Constellation default-theme rule for visitors who have NOT saved a theme.
// 06:00-17:59 local time -> "light" (day pastel); 18:00-05:59 -> "dark" (night constellation).
// A manual sun/moon toggle writes next-themes' "theme" localStorage key and always wins.

export const DAY_START_HOUR = 6;
export const NIGHT_START_HOUR = 18;

export function themeForHour(hour: number): "light" | "dark" {
  return hour >= DAY_START_HOUR && hour < NIGHT_START_HOUR ? "light" : "dark";
}

export function themeForNow(now: Date = new Date()): "light" | "dark" {
  return themeForHour(now.getHours());
}

// Runs synchronously before first paint (placed right after next-themes' own script), so there is no flash.
// It only acts when no theme has been saved. It never writes localStorage, so the hour rule keeps applying
// on later visits until the visitor toggles the theme by hand.
export const EARLY_THEME_SCRIPT = `(function(){try{if(localStorage.getItem("theme"))return;var h=new Date().getHours();var t=h>=${DAY_START_HOUR}&&h<${NIGHT_START_HOUR}?"light":"dark";var r=document.documentElement;r.classList.remove("light","dark");r.classList.add(t);r.style.colorScheme=t;}catch(e){}})();`;
