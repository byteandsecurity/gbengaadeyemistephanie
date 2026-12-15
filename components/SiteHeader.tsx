"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { NavLink } from "./NavLink";
import { BrandIcon } from "./BrandIcon";
import { useTheme } from "./ThemeProvider";
import { OfflineBadge } from "./OfflineBadge";

export function SiteHeader({ name }: { name: string }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
      <header
          className={`sticky top-0 z-40 border-b transition-all duration-300 ${
              isScrolled
                  ? "border-line bg-paper/90 text-ink shadow-lg shadow-black/10 backdrop-blur-md"
                  : "border-line bg-paper text-ink shadow-sm"
          }`}
      >
        <div className="site-container flex items-center justify-between gap-2 px-4 py-3.5 sm:px-8 sm:py-4">
          <Link
              href="/"
              onClick={() => setIsMenuOpen(false)}
              className="group inline-flex min-w-0 items-center gap-2 font-display text-sm font-bold tracking-tight text-ink transition-colors sm:gap-2.5 sm:text-base md:text-lg"
          >
            <BrandIcon className="h-7 w-7 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-8 sm:w-8" />
            <span className="max-w-[9rem] truncate text-ink sm:max-w-none">{name}</span>
          </Link>

          <nav aria-label="Main" className="flex shrink-0 items-center gap-2 sm:gap-4">
            {/* Desktop Navigation */}
            <div className="hidden items-center gap-4 md:flex">
              <NavLink href="/software" isScrolled={isScrolled}>Software</NavLink>
              <NavLink href="/cybersecurity" isScrolled={isScrolled}>Cybersecurity</NavLink>
              <NavLink href="/works" isScrolled={isScrolled}>Works</NavLink>
              <NavLink href="/about" isScrolled={isScrolled}>About</NavLink>
            </div>

            {/* Desktop OfflineBadge */}
            <div className="hidden md:inline-flex">
              <OfflineBadge />
            </div>

            {/* Theme Toggle Button */}
            <button
                type="button"
                suppressHydrationWarning
                aria-label="Toggle light/dark theme"
                onClick={toggleTheme}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-all hover:scale-105 hover:border-violet"
            >
              {theme === "dark" ? (
                  <svg className="h-4 w-4 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41m12.02-12.02l-1.41 1.41" />
                  </svg>
              ) : (
                  <svg className="h-4 w-4 text-ink" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
              )}
            </button>

            {/* Desktop Contact Button */}
            <a
                href="#contact"
                className="hidden items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 font-display text-xs font-semibold text-ink transition-all hover:border-emerald md:inline-flex sm:text-sm"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald" />
              <span>Contact</span>
            </a>

            {/* Mobile Menu Toggle */}
            <button
                type="button"
                aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={isMenuOpen}
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-emerald md:hidden"
            >
              {isMenuOpen ? (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
              ) : (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
              )}
            </button>
          </nav>
        </div>

        {/* Mobile Floating Dropdown Menu */}
        {isMenuOpen && (
            <div className="absolute inset-x-0 top-full z-50 border-b border-line bg-paper px-4 py-4 shadow-xl shadow-black/15 md:hidden">
              <div className="site-container flex flex-col gap-2 font-display text-sm font-semibold">
                <Link
                    href="/software"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-xl px-3 py-2 text-ink/85 transition-colors hover:bg-surface hover:text-ink"
                >
                  Software
                </Link>
                <Link
                    href="/cybersecurity"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-xl px-3 py-2 text-ink/85 transition-colors hover:bg-surface hover:text-ink"
                >
                  Cybersecurity
                </Link>
                <Link
                    href="/works"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-xl px-3 py-2 text-ink/85 transition-colors hover:bg-surface hover:text-ink"
                >
                  Works
                </Link>
                <Link
                    href="/about"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-xl px-3 py-2 text-ink/85 transition-colors hover:bg-surface hover:text-ink"
                >
                  About
                </Link>

                <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
                  <OfflineBadge />
                  <a
                      href="#contact"
                      onClick={() => setIsMenuOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-all hover:border-emerald"
                  >
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald" />
                    <span>Contact</span>
                  </a>
                </div>
              </div>
            </div>
        )}
      </header>
  );
}