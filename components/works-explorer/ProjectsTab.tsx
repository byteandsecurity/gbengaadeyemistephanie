"use client";

import type { Project } from "@/content/types";
import { LinkPills } from "./LinkPills";
import type { LinkPill } from "./types";

interface ProjectsTabProps {
    projects: Project[];
    expandedIds: Record<string, boolean>;
    onToggleExpanded: (id: string) => void;
    getReferencedIn: (domain: string, id: string) => LinkPill[];
}

export function ProjectsTab({
                                projects,
                                expandedIds,
                                onToggleExpanded,
                                getReferencedIn,
                            }: ProjectsTabProps) {
    if (projects.length === 0) {
        return (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">
                No projects match your current filter.
            </div>
        );
    }

    return (
        <div className="grid items-start gap-6 md:grid-cols-2">
            {projects.map((project) => {
                const isSecurity = project.track === "cybersecurity";
                const isExpanded = Boolean(expandedIds[project.id]);
                const referencedIn = getReferencedIn("projects", project.id);
                const actionLinks = [
                    project.liveUrl ? { label: "Live site", href: project.liveUrl } : null,
                    project.repoUrl ? { label: "GitHub", href: project.repoUrl } : null,
                    project.docUrl ? { label: "Document / PDF", href: project.docUrl } : null,
                    project.externalUrl
                        ? { label: "External link", href: project.externalUrl }
                        : null,
                ].filter((x): x is { label: string; href: string } => Boolean(x));

                const hasExpandableDetails =
                    project.highlights.length > 0 || project.description.length > 220;

                return (
                    <article
                        key={project.id}
                        className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-violet/40"
                    >
                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span
                                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold uppercase tracking-wider ${
                                        isSecurity
                                            ? "bg-violet-soft text-violet-deep dark:text-violet-light"
                                            : "bg-emerald-soft text-emerald-deep dark:text-emerald-light"
                                    }`}
                                >
                                    {project.track || "software"} • {project.status}
                                </span>
                                {project.featured ? (
                                    <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-semibold text-ink">
                                        Featured
                                    </span>
                                ) : null}
                            </div>

                            <h2 className="mt-4 font-display text-2xl font-bold text-ink">
                                {project.title}
                            </h2>
                            {project.tagline ? (
                                <p className="mt-1 text-sm font-medium text-muted">
                                    {project.tagline}
                                </p>
                            ) : null}
                            <p
                                className={`mt-3 text-sm leading-relaxed text-ink/90 sm:text-base ${
                                    isExpanded ? "" : "line-clamp-4"
                                }`}
                            >
                                {project.description}
                            </p>

                            {project.stack.length > 0 ? (
                                <div className="mt-4 flex flex-wrap gap-1.5">
                                    {project.stack.map((tech) => (
                                        <span
                                            key={tech}
                                            className="rounded-md border border-line bg-paper px-2.5 py-0.5 text-xs text-muted"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            ) : null}

                            {isExpanded && project.highlights.length > 0 ? (
                                <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-ink/90">
                                    {project.highlights.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            ) : null}

                            <LinkPills heading="Referenced In" entries={referencedIn} />
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                            {hasExpandableDetails ? (
                                <button
                                    type="button"
                                    onClick={() => onToggleExpanded(project.id)}
                                    className="text-xs font-semibold text-ink underline underline-offset-4 hover:text-violet"
                                >
                                    {isExpanded ? "Show less" : "Show more"}
                                </button>
                            ) : (
                                <span className="text-xs text-muted">{project.period || ""}</span>
                            )}

                            <div className="flex flex-wrap gap-4">
                                {actionLinks.map((link) => (
                                    <a
                                        key={`${project.id}-${link.label}`}
                                        href={link.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs font-semibold text-violet-deep underline underline-offset-4 hover:opacity-80 dark:text-violet-light"
                                    >
                                        {link.label}
                                    </a>
                                ))}
                            </div>
                        </div>
                    </article>
                );
            })}
        </div>
    );
}