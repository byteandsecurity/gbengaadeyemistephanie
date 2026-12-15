"use client";

import type { LinkPill } from "./types";

interface LinkPillsProps {
    heading: string;
    entries: LinkPill[];
}

export function LinkPills({ heading, entries }: LinkPillsProps) {
    if (entries.length === 0) return null;

    return (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {heading}:
            </span>
            {entries.map((entry) => (
                <span
                    key={entry.key}
                    className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-medium text-ink/90"
                >
                    {entry.label}
                    {entry.relation ? ` (${entry.relation})` : ""}
                </span>
            ))}
        </div>
    );
}