"use client";

import { useState } from "react";
import Link from "next/link";
import { StatusTag } from "@/components/layout";
import type {
    Credential,
    Experience,
    LabProject,
    ParentCard,
    Project,
    Recognition,
    Research,
} from "@/content/types";

type CardItem = Experience | Credential | Recognition | Research | LabProject;

export function ExpandableParentCards({
                                          id,
                                          cards,
                                          worksTab,
                                          accent = "emerald",
                                          groupedLabs = false,
                                          paginateSingle = false,
                                      }: {
    id?: string;
    cards: ParentCard<CardItem>[];
    worksTab: "experience" | "lab_projects" | "research" | "certificates" | "recognition";
    accent?: "emerald" | "violet";
    groupedLabs?: boolean;
    paginateSingle?: boolean;
}) {
    const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
    const [pageIndex, setPageIndex] = useState(0);

    if (cards.length === 0) return null;

    const safeIndex = Math.min(pageIndex, cards.length - 1);
    const visibleCards = paginateSingle ? [cards[safeIndex]] : cards;

    const toggle = (cardId: string) => {
        setOpenIds((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
    };

    const linkColor =
        accent === "emerald"
            ? "text-emerald-deep dark:text-emerald-light"
            : "text-violet-deep dark:text-violet-light";

    const badgeRing =
        accent === "emerald"
            ? "border-emerald/30 bg-emerald-soft/50 text-emerald-deep dark:text-emerald-light"
            : "border-violet/30 bg-violet-soft/50 text-violet-deep dark:text-violet-light";

    return (
        <div id={id} className="space-y-4">
            {paginateSingle && cards.length > 1 ? (
                <div className="flex items-center justify-between rounded-xl border border-line bg-paper px-3.5 py-2 text-xs">
          <span className="font-medium text-muted">
            {safeIndex + 1} of {cards.length}
          </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                setPageIndex((prev) => (prev <= 0 ? cards.length - 1 : prev - 1))
                            }
                            className="rounded-md border border-line bg-surface px-2.5 py-1 font-semibold text-ink transition-colors hover:bg-paper"
                        >
                            Prev
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                setPageIndex((prev) => (prev >= cards.length - 1 ? 0 : prev + 1))
                            }
                            className="rounded-md border border-line bg-surface px-2.5 py-1 font-semibold text-ink transition-colors hover:bg-paper"
                        >
                            Next
                        </button>
                    </div>
                </div>
            ) : null}

            {visibleCards.map((card) => {
                const isOpen = Boolean(openIds[card.id]);
                const items = card.items ?? [];

                const labGroups = new Map<string, LabProject[]>();
                if (groupedLabs) {
                    for (const raw of items) {
                        const lab = raw as LabProject;
                        const groupKey = lab.group || "General";
                        const bucket = labGroups.get(groupKey) ?? [];
                        bucket.push(lab);
                        labGroups.set(groupKey, bucket);
                    }
                }

                return (
                    <div
                        key={card.id}
                        className="overflow-hidden rounded-2xl border border-line bg-surface transition-colors"
                    >
                        <button
                            type="button"
                            onClick={() => toggle(card.id)}
                            aria-expanded={isOpen}
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-paper/60 sm:px-6"
                        >
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-bold text-ink sm:text-lg">
                    {card.name}
                  </span>
                                    {card.category ? (
                                        <span
                                            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeRing}`}
                                        >
                      {card.category}
                    </span>
                                    ) : null}
                                    <span className="text-xs text-muted">
                    ({items.length} {items.length === 1 ? "item" : "items"})
                  </span>
                                </div>
                                {card.description ? (
                                    <p className="mt-1 line-clamp-2 text-sm text-muted">{card.description}</p>
                                ) : null}
                            </div>

                            <span className="shrink-0 rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink">
                {isOpen ? "Hide" : "Expand"}
              </span>
                        </button>

                        {isOpen ? (
                            <div className="border-t border-line bg-paper/40 px-5 py-4 sm:px-6">
                                {items.length === 0 ? (
                                    <p className="text-sm text-muted">No items listed under this card yet.</p>
                                ) : groupedLabs ? (
                                    <div className="space-y-5">
                                        {Array.from(labGroups.entries()).map(([groupName, groupItems]) => (
                                            <div key={groupName}>
                                                <h4 className="font-display text-sm font-bold text-ink">
                                                    {groupName}
                                                </h4>
                                                <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-surface">
                                                    {groupItems.map((lab) => (
                                                        <li key={lab.id} className="px-4 py-3">
                                                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <span className="font-display text-sm font-semibold text-ink">
                                  {lab.number ? `${lab.number}. ` : ""}
                                    {lab.title}
                                </span>
                                                                {lab.labType ? (
                                                                    <span className="text-xs text-muted">{lab.labType}</span>
                                                                ) : null}
                                                            </div>
                                                            {lab.summary ? (
                                                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted sm:text-sm">
                                                                    {lab.summary}
                                                                </p>
                                                            ) : null}
                                                            {lab.tags?.length ? (
                                                                <div className="mt-2 flex flex-wrap gap-1.5">
                                                                    {lab.tags.map((skill) => (
                                                                        <span
                                                                            key={skill}
                                                                            className="rounded-md border border-line bg-paper px-2 py-0.5 text-[11px] text-ink/80"
                                                                        >
                                      {skill}
                                    </span>
                                                                    ))}
                                                                </div>
                                                            ) : null}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
                                        {items.map((item) => {
                                            const title =
                                                "role" in item
                                                    ? item.role
                                                    : "name" in item
                                                        ? item.name
                                                        : item.title;
                                            const summary =
                                                "summary" in item && item.summary
                                                    ? item.summary
                                                    : "detail" in item && item.detail
                                                        ? item.detail
                                                        : "";
                                            const metaLabel =
                                                "period" in item && item.period
                                                    ? item.period
                                                    : "year" in item && item.year
                                                        ? item.year
                                                        : "context" in item && item.context
                                                            ? item.context
                                                            : "";

                                            return (
                                                <li key={item.id} className="px-4 py-3">
                                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-display text-sm font-semibold text-ink">
                              {title}
                            </span>
                                                        {metaLabel ? (
                                                            <span className="text-xs text-muted">{metaLabel}</span>
                                                        ) : null}
                                                    </div>
                                                    {summary ? (
                                                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted sm:text-sm">
                                                            {summary}
                                                        </p>
                                                    ) : null}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}

                                <div className="mt-4 flex justify-end">
                                    <Link
                                        href={`/works?tab=${worksTab}&card=${encodeURIComponent(card.slug || card.id)}`}
                                        className={`inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4 hover:opacity-80 sm:text-sm ${linkColor}`}
                                    >
                                        <span>See More &rarr;</span>
                                    </Link>
                                </div>
                            </div>
                        ) : null}
                    </div>
                );
            })}
        </div>
    );
}

export function CompactProjectsList({
                                        projects,
                                        accent = "emerald",
                                    }: {
    projects: Project[];
    accent?: "emerald" | "violet";
}) {
    const [expandedId, setExpandedId] = useState<string | null>(null);

    if (projects.length === 0) return null;

    const linkColor =
        accent === "emerald"
            ? "text-emerald-deep dark:text-emerald-light"
            : "text-violet-deep dark:text-violet-light";

    return (
        <div className="space-y-4">
            <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {projects.map((project) => {
                    const isExpanded = expandedId === project.id;
                    const tagLabel = project.tagline || project.stack[0] || "";

                    return (
                        <div key={project.id} className="px-5 py-4 sm:px-6">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-base font-bold text-ink">
                      {project.title}
                    </span>
                                        <StatusTag
                                            status={project.status}
                                            tone={accent === "emerald" ? "cobalt" : "amber"}
                                        />
                                        {tagLabel ? (
                                            <span className="rounded-md border border-line bg-paper px-2 py-0.5 text-xs text-muted">
                        {tagLabel}
                      </span>
                                        ) : null}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setExpandedId(isExpanded ? null : project.id)}
                                    className={`self-start text-xs font-semibold underline underline-offset-4 hover:opacity-80 sm:self-center sm:text-sm ${linkColor}`}
                                >
                                    {isExpanded ? "Less" : "Read more"}
                                </button>
                            </div>

                            {isExpanded ? (
                                <div className="mt-3 border-t border-line pt-3 text-sm text-ink/90">
                                    <p className="max-w-3xl leading-relaxed">{project.description}</p>
                                    {project.stack.length > 0 ? (
                                        <div className="mt-3 flex flex-wrap gap-1.5">
                                            {project.stack.map((tech) => (
                                                <span
                                                    key={tech}
                                                    className="rounded-md border border-line bg-paper px-2 py-0.5 text-xs text-ink/80"
                                                >
                          {tech}
                        </span>
                                            ))}
                                        </div>
                                    ) : null}
                                </div>
                            ) : null}
                        </div>
                    );
                })}
            </div>

            <div className="flex justify-end">
                <Link
                    href="/works?tab=projects"
                    className={`inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4 hover:opacity-80 ${linkColor}`}
                >
                    <span>See More &rarr;</span>
                </Link>
            </div>
        </div>
    );
}