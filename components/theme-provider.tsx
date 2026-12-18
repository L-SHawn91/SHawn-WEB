"use client"

import * as React from "react"
import {
    SYSTEM_DARK_QUERY,
    THEME_STORAGE_KEY,
    parseStoredTheme,
    resolveTheme,
    type StoredTheme,
    type ThemeName,
} from "@/lib/day-night"

// Tiny theme store. The initial class is set by THEME_INIT_SCRIPT in <head> (lib/day-night.ts) before paint;
// this provider mirrors the same resolution rules on the client, applies manual toggles (saved as an explicit
// "light" | "dark"), and follows the OS preference while the stored value is the legacy "system".

type ThemeContextValue = {
    /** Stored choice: "light" | "dark" | "system", or undefined when nothing valid is stored (clock default). */
    theme: StoredTheme | undefined
    /** The theme actually applied to <html>. */
    resolvedTheme: ThemeName | undefined
    setTheme: (theme: ThemeName) => void
    toggleTheme: () => void
}

const ThemeContext = React.createContext<ThemeContextValue | undefined>(undefined)

function readStored(): StoredTheme | null {
    try {
        return parseStoredTheme(localStorage.getItem(THEME_STORAGE_KEY))
    } catch {
        return null // storage can throw (locked-down browsers); fall back to system/clock
    }
}

function systemPrefersDark(): boolean | null {
    try {
        return window.matchMedia(SYSTEM_DARK_QUERY).matches
    } catch {
        return null
    }
}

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
    const [theme, setThemeState] = React.useState<StoredTheme | undefined>(undefined)
    const [resolvedTheme, setResolvedTheme] = React.useState<ThemeName | undefined>(undefined)

    // Resolve from storage/system/clock, apply to <html>, and publish to React state.
    const sync = React.useCallback(() => {
        const stored = readStored()
        const next = resolveTheme(stored, systemPrefersDark(), new Date().getHours())
        applyTheme(next)
        setThemeState(stored ?? undefined)
        setResolvedTheme(next)
        return stored
    }, [])

    React.useEffect(() => {
        let mql: MediaQueryList | null = null
        const onSystemChange = () => {
            // Only matters while the stored value is "system"; re-resolve (never writes storage).
            if (readStored() === "system") sync()
        }
        try {
            mql = window.matchMedia(SYSTEM_DARK_QUERY)
            mql.addEventListener("change", onSystemChange)
        } catch {
            mql = null
        }

        sync()

        // Keep other tabs in sync with a stored change (including removal or a legacy "system" value).
        const onStorage = (event: StorageEvent) => {
            if (event.key === THEME_STORAGE_KEY || event.key === null) sync()
        }
        window.addEventListener("storage", onStorage)

        return () => {
            mql?.removeEventListener("change", onSystemChange)
            window.removeEventListener("storage", onStorage)
        }
    }, [sync])

    const setTheme = React.useCallback((next: ThemeName) => {
        applyTheme(next)
        setThemeState(next)
        setResolvedTheme(next)
        try {
            localStorage.setItem(THEME_STORAGE_KEY, next)
        } catch {
            // storage can be unavailable (private mode); the toggle still works for this page view.
        }
    }, [])

    const toggleTheme = React.useCallback(() => {
        setTheme(readDomTheme() === "dark" ? "light" : "dark")
    }, [setTheme])

    const value = React.useMemo(
        () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
        [theme, resolvedTheme, setTheme, toggleTheme],
    )
    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
    const context = React.useContext(ThemeContext)
    if (!context) throw new Error("useTheme must be used within a ThemeProvider")
    return context
}
