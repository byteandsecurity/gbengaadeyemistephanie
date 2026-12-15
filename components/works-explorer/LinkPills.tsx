"use client";

import type { LinkPill } from "./types";

interface LinkPillsProps {
    heading: string;
    entries: LinkPill[];
}

export function LinkPills({ heading, entries }: LinkPillsProps) {
    if (entries.length === 0) return null;

    return (
        <div className="mt-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-muted">
                {heading}:
            </span>
            {entries.map((entry) => (
                <span
                    key={entry.key}
                    className="shrink-0 whitespace-nowrap rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-medium text-ink/90"
                >
                    {entry.label}
                    {entry.relation ? ` (${entry.relation})` : ""}
                </span>
            ))}
        </div>
    );
}