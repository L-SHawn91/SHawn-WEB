"use client"

import * as React from "react"
import { THEME_STORAGE_KEY, type ThemeName } from "@/lib/day-night"

// Tiny theme store. The initial class is set by THEME_INIT_SCRIPT in <head> (lib/day-night.ts) before paint;
// this provider only reflects the <html> class and applies manual toggles (saved to localStorage).

type ThemeContextValue = {
    theme: ThemeName | undefined
    setTheme: (theme: ThemeName) => void
    toggleTheme: () => void
}

const ThemeContext = React.createContext<ThemeContextValue | undefined>(undefined)

function readDomTheme(): ThemeName {
    return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

function applyTheme(theme: ThemeName) {
    const root = document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(theme)
    root.style.colorScheme = theme
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setThemeState] = React.useState<ThemeName | undefined>(undefined)

    React.useEffect(() => {
        setThemeState(readDomTheme())
        const observer = new MutationObserver(() => setThemeState(readDomTheme()))
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

        // Keep other tabs in sync with a manual choice.
        const onStorage = (event: StorageEvent) => {
            if (event.key === THEME_STORAGE_KEY && (event.newValue === "light" || event.newValue === "dark")) {
                applyTheme(event.newValue)
            }
        }
        window.addEventListener("storage", onStorage)
        return () => {
            observer.disconnect()
            window.removeEventListener("storage", onStorage)
        }
    }, [])

    const setTheme = React.useCallback((next: ThemeName) => {
        applyTheme(next)
        try {
            localStorage.setItem(THEME_STORAGE_KEY, next)
        } catch {
            // storage can be unavailable (private mode); the toggle still works for this page view.
        }
    }, [])

    const toggleTheme = React.useCallback(() => {
        setTheme(readDomTheme() === "dark" ? "light" : "dark")
    }, [setTheme])

    const value = React.useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme])
    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
    const context = React.useContext(ThemeContext)
    if (!context) throw new Error("useTheme must be used within a ThemeProvider")
    return context
}
