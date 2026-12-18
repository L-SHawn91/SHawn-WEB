"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageToggle } from "./language-toggle";
import { ModeToggle } from "./mode-toggle";
import { MobileNav } from "./mobile-nav";
import { useLanguage } from "../providers/language-provider";
import { translations } from "@/lib/translations";
import { PRIMARY_NAV, SECONDARY_NAV, isNavActive } from "@/lib/site-nav";

export function Header() {
    const { language } = useLanguage();
    const t = translations[language];
    const pathname = usePathname();
    const toolsRef = useRef<HTMLDetailsElement>(null);

    // Close the Tools dropdown after navigating.
    useEffect(() => {
        toolsRef.current?.removeAttribute("open");
    }, [pathname]);

    // On the homepage the header floats over the day/night sky.
    const isHome = pathname === "/";
    const secondaryActive = SECONDARY_NAV.some((item) => isNavActive(pathname, item.href));

    return (
        <header
            className={
                "sticky top-0 z-40 w-full " +
                (isHome
                    ? "border-b border-transparent bg-transparent"
                    : "border-b bg-background/80 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60")
            }
        >
            <div className="container flex h-16 items-center justify-between mx-auto px-4">
                {/* Logo & Desktop Nav */}
                <div className="flex items-center gap-8">
                    <Link className="flex items-center space-x-2" href="/">
                        <span className="font-heading font-bold text-xl sm:inline-block">{t.common.logo}</span>
                    </Link>
                    <nav className="hidden md:flex items-center gap-5 text-sm font-medium" aria-label="Primary">
                        {PRIMARY_NAV.map((item) => (
                            <Link
                                key={item.href}
                                className={
                                    isNavActive(pathname, item.href)
                                        ? "text-foreground transition-colors"
                                        : "text-muted-foreground transition-colors hover:text-foreground"
                                }
                                href={item.href}
                            >
                                {t.nav[item.key]}
                            </Link>
                        ))}
                        {/* Secondary navigation: existing routes stay reachable from the thin header. */}
                        <details ref={toolsRef} className="group relative">
                            <summary
                                className={
                                    "flex cursor-pointer list-none items-center gap-1 transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden " +
                                    (secondaryActive ? "text-foreground" : "text-muted-foreground")
                                }
                            >
                                {t.nav.tools}
                                <span aria-hidden="true" className="text-[10px] transition-transform group-open:rotate-180">▾</span>
                            </summary>
                            <ul className="absolute left-0 top-full z-50 mt-3 w-44 rounded-md border bg-background p-1 shadow-lg">
                                {SECONDARY_NAV.map((item) => (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            className={
                                                "block rounded px-3 py-2 text-sm transition-colors hover:bg-muted " +
                                                (isNavActive(pathname, item.href) ? "text-foreground" : "text-muted-foreground")
                                            }
                                        >
                                            {t.nav[item.key]}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </details>
                    </nav>
                </div>

                <div className="flex items-center gap-2">
                    <LanguageToggle />
                    <ModeToggle />
                    <MobileNav />
                </div>
            </div>
        </header>
    );
}
