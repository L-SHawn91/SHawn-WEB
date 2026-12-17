"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useLanguage } from "../providers/language-provider"
import { translations } from "@/lib/translations"
import { PRIMARY_NAV, SECONDARY_NAV, isNavActive } from "@/lib/site-nav"

export function MobileNav() {
    const [open, setOpen] = React.useState(false)
    const [mounted, setMounted] = React.useState(false)
    const pathname = usePathname()
    const triggerRef = React.useRef<HTMLButtonElement>(null)
    const closeRef = React.useRef<HTMLButtonElement>(null)
    const dialogRef = React.useRef<HTMLDivElement>(null)

    const { language, setLanguage } = useLanguage()
    const t = translations[language]

    React.useEffect(() => {
        setMounted(true)
    }, [])

    // Prevent scrolling when menu is open; always restore on close/unmount.
    React.useEffect(() => {
        if (!open) return
        const previous = document.body.style.overflow
        document.body.style.overflow = "hidden"
        return () => {
            document.body.style.overflow = previous
        }
    }, [open])

    // The overlay is md:hidden, so close the menu (and release the scroll lock) once the viewport reaches md.
    React.useEffect(() => {
        const mql = window.matchMedia("(min-width: 768px)")
        const onChange = (event: MediaQueryListEvent | MediaQueryList) => {
            if (event.matches) setOpen(false)
        }
        onChange(mql)
        mql.addEventListener("change", onChange)
        return () => mql.removeEventListener("change", onChange)
    }, [])

    // Focus management: move focus in on open, trap Tab, close on Escape, restore focus to the trigger on close.
    const wasOpen = React.useRef(false)
    React.useEffect(() => {
        if (open) {
            wasOpen.current = true
            closeRef.current?.focus()

            const onKeyDown = (event: KeyboardEvent) => {
                if (event.key === "Escape") {
                    event.preventDefault()
                    setOpen(false)
                    return
                }
                if (event.key !== "Tab") return
                const dialog = dialogRef.current
                if (!dialog) return
                const focusable = Array.from(
                    dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
                ).filter((el) => el.getClientRects().length > 0)
                if (focusable.length === 0) {
                    event.preventDefault()
                    return
                }
                const first = focusable[0]
                const last = focusable[focusable.length - 1]
                const active = document.activeElement as HTMLElement | null
                if (!active || !dialog.contains(active)) {
                    event.preventDefault()
                    first.focus()
                } else if (event.shiftKey && active === first) {
                    event.preventDefault()
                    last.focus()
                } else if (!event.shiftKey && active === last) {
                    event.preventDefault()
                    first.focus()
                }
            }
            document.addEventListener("keydown", onKeyDown)
            return () => document.removeEventListener("keydown", onKeyDown)
        }
        if (wasOpen.current) {
            wasOpen.current = false
            triggerRef.current?.focus({ preventScroll: true })
        }
    }, [open])

    // Close menu when route changes
    React.useEffect(() => {
        setOpen(false)
    }, [pathname])

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    }

    const item = {
        hidden: { opacity: 0, x: -20 },
        show: { opacity: 1, x: 0 }
    }

    return (
        <div className="md:hidden">
            <Button ref={triggerRef} variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open}>
                <Menu className="h-6 w-6" />
            </Button>

            {/* Portal: the sticky header uses backdrop-filter, which would otherwise trap this fixed overlay inside the 64px header box. */}
            {mounted && createPortal(
            <AnimatePresence>
                {open && (
                    <motion.div
                        ref={dialogRef}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu"
                        className="fixed inset-0 z-50 overflow-y-auto bg-background p-4 md:hidden"
                    >
                        <div className="flex justify-end">
                            <Button ref={closeRef} variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close menu">
                                <X className="h-6 w-6" />
                            </Button>
                        </div>

                        <div className="container mx-auto flex min-h-[calc(100%-3.5rem)] flex-col items-center justify-center gap-6 pb-8">
                            <Link href="/" className="flex items-center space-x-2 mb-8" onClick={() => setOpen(false)}>
                                <span className="font-heading font-bold text-3xl">{t.common.logo}</span>
                            </Link>

                            <motion.nav
                                variants={container}
                                initial="hidden"
                                animate="show"
                                aria-label="Primary"
                                className="flex flex-col gap-5 items-center text-center"
                            >
                                {PRIMARY_NAV.map((menu) => (
                                    <motion.div key={menu.href} variants={item}>
                                        <Link
                                            href={menu.href}
                                            onClick={() => setOpen(false)}
                                            className={cn(
                                                "text-2xl font-medium transition-colors hover:text-primary",
                                                isNavActive(pathname, menu.href)
                                                    ? "text-primary font-bold"
                                                    : "text-muted-foreground"
                                            )}
                                        >
                                            {t.nav[menu.key]}
                                        </Link>
                                    </motion.div>
                                ))}
                            </motion.nav>

                            <nav aria-label="Tools" className="flex flex-col items-center gap-3 border-t border-border pt-5">
                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t.nav.tools}</p>
                                <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
                                    {SECONDARY_NAV.map((menu) => (
                                        <Link
                                            key={menu.href}
                                            href={menu.href}
                                            onClick={() => setOpen(false)}
                                            className={cn(
                                                "text-base transition-colors hover:text-primary",
                                                isNavActive(pathname, menu.href)
                                                    ? "text-primary font-semibold"
                                                    : "text-muted-foreground"
                                            )}
                                        >
                                            {t.nav[menu.key]}
                                        </Link>
                                    ))}
                                </div>
                            </nav>

                            <div className="mt-6 flex items-center gap-3">
                                <Button
                                    variant={language === "en" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setLanguage("en")}
                                >
                                    EN
                                </Button>
                                <Button
                                    variant={language === "ko" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setLanguage("ko")}
                                >
                                    KO
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>,
            document.body
            )}
        </div>
    )
}
