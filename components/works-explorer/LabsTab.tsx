"use client";

import type { LabProject } from "@/content/types";

interface LabsTabProps {
    labGroups: Array<[string, LabProject[]]>;
    expandedLabGroups: Record<string, boolean>;
    onToggleLabGroup: (groupName: string) => void;
    initialPerGroup?: number;
}

export function LabsTab({
                            labGroups,
                            expandedLabGroups,
                            onToggleLabGroup,
                            initialPerGroup = 3,
                        }: LabsTabProps) {
    if (labGroups.length === 0) {
        return (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">
                No lab projects match your filter.
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {labGroups.map(([groupName, groupLabs]) => {
                const showAllInGroup = Boolean(expandedLabGroups[groupName]);
                const visibleLabs = showAllInGroup
                    ? groupLabs
                    : groupLabs.slice(0, initialPerGroup);

                return (
                    <div
                        key={groupName}
                        className="rounded-2xl border border-line bg-surface p-6"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="font-display text-xl font-bold text-ink">
                                {groupName}
                            </h2>
                            <span className="rounded-full bg-violet-soft px-3 py-1 text-xs font-semibold text-violet-deep dark:text-violet-light">
                                {groupLabs.length} {groupLabs.length === 1 ? "lab" : "labs"}
                            </span>
                        </div>

                        <div className="mt-4 overflow-x-auto rounded-xl border border-line">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                <tr className="border-b border-line bg-paper text-xs font-semibold uppercase tracking-wider text-muted">
                                    <th className="px-4 py-3">Project #</th>
                                    <th className="px-4 py-3">Name &amp; Description</th>
                                    <th className="px-4 py-3">Links</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-line">
                                {visibleLabs.map((lab) => {
                                    const labLinks = [
                                        lab.docUrl ? { label: "Document", href: lab.docUrl } : null,
                                        lab.repoUrl ? { label: "Repo", href: lab.repoUrl } : null,
                                        lab.externalUrl
                                            ? { label: "External", href: lab.externalUrl }
                                            : null,
                                        !lab.docUrl &&
                                        !lab.repoUrl &&
                                        !lab.externalUrl &&
                                        lab.url
                                            ? { label: "Open", href: lab.url }
                                            : null,
                                    ].filter(
                                        (x): x is { label: string; href: string } => Boolean(x),
                                    );

                                    return (
                                        <tr key={lab.id} className="align-top">
                                            <td className="whitespace-nowrap px-4 py-4 font-display text-xs font-bold text-muted">
                                                Project {lab.number}
                                            </td>
                                            <td className="px-4 py-4">
                                                <p className="font-display text-base font-bold text-ink">
                                                    {lab.title}
                                                </p>
                                                <p className="mt-1 line-clamp-2 text-sm text-muted">
                                                    {lab.summary}
                                                </p>
                                                {lab.tags.length > 0 ? (
                                                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                                                            <span className="text-[11px] font-semibold text-ink/80">
                                                                Skills Earned:
                                                            </span>
                                                        {lab.tags.map((skill) => (
                                                            <span
                                                                key={skill}
                                                                className="rounded-md border border-line bg-paper px-2 py-0.5 text-xs text-muted"
                                                            >
                                                                    {skill}
                                                                </span>
                                                        ))}
                                                    </div>
                                                ) : null}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold">
                                                {labLinks.length > 0 ? (
                                                    <div className="flex flex-col gap-1.5">
                                                        {labLinks.map((lnk) => (
                                                            <a
                                                                key={`${lab.id}-${lnk.label}`}
                                                                href={lnk.href}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-violet-deep underline underline-offset-4 dark:text-violet-light"
                                                            >
                                                                {lnk.label}
                                                            </a>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-muted">—</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>

                        {groupLabs.length > initialPerGroup ? (
                            <div className="mt-4">
                                <button
                                    type="button"
                                    onClick={() => onToggleLabGroup(groupName)}
                                    className="text-xs font-semibold text-violet-deep underline underline-offset-4 dark:text-violet-light"
                                >
                                    {showAllInGroup
                                        ? "Show fewer labs"
                                        : `View all (${groupLabs.length} in ${groupName})`}
                                </button>
                            </div>
                        ) : null}
                    </div>
                );
            })}
        </div>
    );
}