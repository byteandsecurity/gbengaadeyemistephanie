"use client";

import type { Experience, Research } from "@/content/types";
import { LinkPills } from "./LinkPills";
import type { LinkPill } from "./types";

interface ExperienceTabProps {
    experience: Experience[];
    expandedIds: Record<string, boolean>;
    onToggleExpanded: (id: string) => void;
    getForwardLinks: (
        domain: string,
        id: string,
        fallbackProjectId?: string,
    ) => LinkPill[];
    getReferencedIn: (domain: string, id: string) => LinkPill[];
}

export function ExperienceTab({
                                  experience,
                                  expandedIds,
                                  onToggleExpanded,
                                  getForwardLinks,
                                  getReferencedIn,
                              }: ExperienceTabProps) {
    if (experience.length === 0) {
        return (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">
                No experience items match your filter.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {experience.map((job) => {
                const isExpanded = Boolean(expandedIds[job.id]);
                const forwardLinks = getForwardLinks(
                    "experience",
                    job.id,
                    job.linkedProjectId,
                );
                const referencedIn = getReferencedIn("experience", job.id);
                const actionLinks = [
                    job.docUrl ? { label: "Document / PDF", href: job.docUrl } : null,
                    job.externalUrl
                        ? { label: "External link", href: job.externalUrl }
                        : null,
                    job.url ? { label: "Link", href: job.url } : null,
                ].filter((x): x is { label: string; href: string } => Boolean(x));

                return (
                    <article
                        key={job.id}
                        className="rounded-2xl border border-line bg-surface p-6"
                    >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div>
                                <h2 className="font-display text-xl font-bold text-ink">
                                    {job.role}
                                </h2>
                                <p className="text-sm font-medium text-muted">
                                    {job.org} {job.period ? `• ${job.period}` : ""}
                                </p>
                            </div>
                            <span className="rounded-md border border-line bg-paper px-2.5 py-1 text-xs font-semibold uppercase text-muted">
                                {job.track || job.page}
                            </span>
                        </div>

                        {job.summary ? (
                            <p className="mt-3 text-sm leading-relaxed text-ink/90">
                                {job.summary}
                            </p>
                        ) : null}

                        {isExpanded && job.bullets.length > 0 ? (
                            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-ink/90">
                                {job.bullets.map((bullet) => (
                                    <li key={bullet}>{bullet}</li>
                                ))}
                            </ul>
                        ) : null}

                        <LinkPills heading="Linked Items" entries={forwardLinks} />
                        <LinkPills heading="Referenced In" entries={referencedIn} />

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                            {job.bullets.length > 0 ? (
                                <button
                                    type="button"
                                    onClick={() => onToggleExpanded(job.id)}
                                    className="text-xs font-semibold text-ink underline underline-offset-4 hover:text-violet"
                                >
                                    {isExpanded ? "Show less" : "Show more"}
                                </button>
                            ) : (
                                <span />
                            )}

                            {actionLinks.length > 0 ? (
                                <div className="flex flex-wrap gap-4">
                                    {actionLinks.map((lnk) => (
                                        <a
                                            key={`${job.id}-${lnk.label}`}
                                            href={lnk.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-semibold text-violet-deep underline underline-offset-4 hover:opacity-80 dark:text-violet-light"
                                        >
                                            {lnk.label}
                                        </a>
                                    ))}
                                </div>
                            ) : null}
                        </div>
                    </article>
                );
            })}
        </div>
    );
}

interface ResearchTabProps {
    research: Research[];
    getForwardLinks: (
        domain: string,
        id: string,
        fallbackProjectId?: string,
    ) => LinkPill[];
    getReferencedIn: (domain: string, id: string) => LinkPill[];
}

export function ResearchTab({
                                research,
                                getForwardLinks,
                                getReferencedIn,
                            }: ResearchTabProps) {
    if (research.length === 0) {
        return (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">
                No research items match your filter.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {research.map((paper) => {
                const forwardLinks = getForwardLinks("research", paper.id);
                const referencedIn = getReferencedIn("research", paper.id);
                const paperLinks = [
                    paper.docUrl ? { label: "Document / PDF", href: paper.docUrl } : null,
                    paper.externalUrl
                        ? { label: "External link", href: paper.externalUrl }
                        : null,
                    paper.url ? { label: "Link", href: paper.url } : null,
                ].filter((x): x is { label: string; href: string } => Boolean(x));

                return (
                    <article
                        key={paper.id}
                        className="grid gap-4 rounded-2xl border border-line bg-surface p-6 md:grid-cols-[180px_1fr_210px] md:items-start"
                    >
                        <div className="text-xs font-semibold text-muted">
                            <p className="uppercase tracking-wider text-ink">{paper.context}</p>
                            {paper.year ? <p className="mt-1">{paper.year}</p> : null}
                            {paper.tag ? (
                                <span className="mt-2 inline-block rounded-md border border-line bg-paper px-2 py-0.5 text-[11px] text-ink/80">
                                    {paper.tag}
                                </span>
                            ) : null}
                        </div>

                        <div>
                            <h2 className="font-display text-lg font-bold text-ink">
                                {paper.title}
                            </h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-ink/90">
                                {paper.summary}
                            </p>
                            <LinkPills heading="Linked Items" entries={forwardLinks} />
                            <LinkPills heading="Referenced In" entries={referencedIn} />
                        </div>

                        <div className="flex flex-col gap-2 text-xs font-semibold md:items-end">
                            {paperLinks.length > 0 ? (
                                paperLinks.map((lnk) => (
                                    <a
                                        key={`${paper.id}-${lnk.label}`}
                                        href={lnk.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-violet-deep underline underline-offset-4 dark:text-violet-light"
                                    >
                                        {lnk.label}
                                    </a>
                                ))
                            ) : (
                                <span className="text-muted">Summary only</span>
                            )}
                        </div>
                    </article>
                );
            })}
        </div>
    );
}