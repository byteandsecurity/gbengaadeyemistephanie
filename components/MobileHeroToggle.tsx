"use client";

import { useState, type ReactNode } from "react";

interface MobileHeroToggleProps {
    label: string;
    items: string[];
    visual?: ReactNode;
}

export function MobileHeroToggle({ label, items, visual }: MobileHeroToggleProps) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="mt-5">
            {/* Desktop / Tablet: always visible */}
            <div className="hidden sm:block">
                {label ? (
                    <p className="mb-2.5 font-display text-xs font-semibold uppercase tracking-wider text-white/80">
                        {label}
                    </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                    {items.map((item) => (
                        <span
                            key={item}
                            className="rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
                        >
                            {item}
                        </span>
                    ))}
                </div>
            </div>

            {/* Mobile (< sm): heading + "See more" toggle only until expanded */}
            <div className="sm:hidden">
                <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-xs font-semibold uppercase tracking-wider text-white/85">
                        {label} {items.length > 0 ? `(${items.length})` : ""}
                    </span>
                    <button
                        type="button"
                        onClick={() => setExpanded((prev) => !prev)}
                        aria-expanded={expanded}
                        className="rounded-lg border border-white/30 bg-white/15 px-3 py-1 font-display text-xs font-semibold text-white transition hover:bg-white/25"
                    >
                        {expanded ? "See less" : "See more"}
                    </button>
                </div>

                {expanded ? (
                    <div className="mt-3 space-y-4">
                        {items.length > 0 ? (
                            <ul className="space-y-1.5 text-sm text-white/95">
                                {items.map((item) => (
                                    <li key={item} className="leading-snug">
                                        • {item}
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                        {visual ? <div className="pt-1">{visual}</div> : null}
                    </div>
                ) : null}
            </div>
        </div>
    );
}