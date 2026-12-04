"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/content/types";

type FilterOption = "all" | "software" | "cybersecurity" | "in-progress";

function ProjectCard({ project }: { project: Project }) {
    const isInProgress = project.status === "In progress";
    const trackLabel =
        project.track === "both"
            ? "Software + Security"
            : project.track === "cybersecurity"
                ? "Cybersecurity & GRC"
                : "Software Engineering";

    return (
        <article className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-violet/50">
            <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-line bg-paper px-3 py-1 font-display text-xs font-medium text-muted">
            {trackLabel}
          </span>
                    <span
                        className={`rounded-full px-3 py-1 font-display text-xs font-semibold ${
                            isInProgress
                                ? "border border-violet/30 bg-violet-soft text-violet-deep dark:text-violet-light"
                                : "border border-emerald/30 bg-emerald-soft text-emerald-deep dark:text-emerald-light"
                        }`}
                    >
            {project.status}
          </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-bold text-ink">{project.title}</h3>
                {project.tagline ? (
                    <p className="mt-1.5 font-display text-sm font-medium text-ink/85">{project.tagline}</p>
                ) : null}
                <p className="mt-3 text-sm leading-relaxed text-muted">{project.description}</p>

                {project.highlights.length > 0 ? (
                    <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-xs leading-relaxed text-ink/90 sm:text-sm">
                        {project.highlights.slice(0, 3).map((item) => (
                            <li key={item} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                ) : null}
            </div>

            <div className="mt-6 space-y-4 border-t border-line pt-4">
                <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                        <span
                            key={tech}
                            className="rounded-lg border border-line bg-paper px-2.5 py-1 text-xs text-muted"
                        >
              {tech}
            </span>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 font-display text-xs font-semibold sm:text-sm">
                    {project.liveUrl ? (
                        <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-xl bg-ink px-3.5 py-2 text-paper transition-opacity hover:opacity-90"
                        >
                            Live / Demo
                        </a>
                    ) : null}
                    {project.repoUrl ? (
                        <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-xl border border-line bg-paper px-3.5 py-2 text-ink transition-colors hover:border-emerald"
                        >
                            GitHub
                        </a>
                    ) : null}
                    {project.docUrl ? (
                        <a
                            href={project.docUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-xl border border-line bg-paper px-3.5 py-2 text-ink transition-colors hover:border-violet"
                        >
                            Docs
                        </a>
                    ) : null}
                </div>
            </div>
        </article>
    );
}

export function WorksCatalog({ projects }: { projects: Project[] }) {
    const [filter, setFilter] = useState<FilterOption>("all");

    const filtered = useMemo(() => {
        return projects.filter((project) => {
            if (filter === "all") return true;
            if (filter === "in-progress") return project.status === "In progress";
            if (filter === "software") {
                return project.track === "software" || project.track === "both";
            }
            if (filter === "cybersecurity") {
                return project.track === "cybersecurity" || project.track === "both";
            }
            return true;
        });
    }, [projects, filter]);

    const featured = filtered.filter((p) => p.tier !== "early");
    const early = filtered.filter((p) => p.tier === "early");

    const filterButtons: Array<{ key: FilterOption; label: string }> = [
        { key: "all", label: "All Works" },
        { key: "software", label: "Software" },
        { key: "cybersecurity", label: "Cybersecurity & GRC" },
        { key: "in-progress", label: "In Progress" },
    ];

    return (
        <div className="space-y-14">
            <div className="flex flex-wrap items-center gap-2">
                {filterButtons.map((btn) => {
                    const active = filter === btn.key;
                    return (
                        <button
                            key={btn.key}
                            type="button"
                            onClick={() => setFilter(btn.key)}
                            className={`rounded-xl border px-4 py-2 font-display text-xs font-semibold transition-colors sm:text-sm ${
                                active
                                    ? "border-ink bg-ink text-paper"
                                    : "border-line bg-surface text-ink/80 hover:border-violet hover:text-ink"
                            }`}
                        >
                            {btn.label}
                        </button>
                    );
                })}
            </div>

            {featured.length > 0 ? (
                <section aria-labelledby="featured-works-heading" className="space-y-6">
                    <div>
                        <h2 id="featured-works-heading" className="font-display text-2xl font-bold text-ink sm:text-3xl">
                            Selected &amp; Flagship Works
                        </h2>
                        <p className="mt-1 text-sm text-muted sm:text-base">
                            Production apps, security &amp; GRC verification engines, and core engineering builds.
                        </p>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2">
                        {featured.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                </section>
            ) : null}

            {early.length > 0 ? (
                <section aria-labelledby="early-works-heading" className="space-y-6">
                    <div>
                        <h2 id="early-works-heading" className="font-display text-2xl font-bold text-ink sm:text-3xl">
                            Early Works &amp; Foundations
                        </h2>
                        <p className="mt-1 text-sm text-muted sm:text-base">
                            Foundational React, UI state, and early portfolio builds showing progression over time.
                        </p>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {early.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                </section>
            ) : null}

            {filtered.length === 0 ? (
                <p className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-muted">
                    No projects match this filter yet.
                </p>
            ) : null}
        </div>
    );
}