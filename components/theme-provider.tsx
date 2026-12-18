"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { themeForNow } from "@/lib/day-night"

// next-themes reads its initial state from localStorage and falls back to `defaultTheme`.
// With no saved theme we fall back to the local hour (day pastel / night constellation) on the client.
// The server-rendered fallback stays `defaultTheme`; the early script in app/layout.tsx fixes the class before paint.
export function ThemeProvider({
    children,
    defaultTheme,
    ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
    const initialTheme = typeof window === "undefined" ? defaultTheme : themeForNow()
    return (
        <NextThemesProvider defaultTheme={initialTheme} {...props}>
            {children}
        </NextThemesProvider>
    )
}
