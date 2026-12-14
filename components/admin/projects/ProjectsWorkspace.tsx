"use client";

import { useMemo, useState } from "react";
import {
    permanentlyDeleteProject,
    setProjectState,
} from "@/app/admin/projects/actions";
import { CreateProjectForm } from "./CreateProjectForm";
import { EditProjectForm } from "./EditProjectForm";
import {
    toTime,
    type MainTab,
    type ProjectRecord,
    type SortOrder,
    type TrackFilter,
} from "./types";

interface ProjectsWorkspaceProps {
    items: ProjectRecord[];
}

export function ProjectsWorkspace({ items }: ProjectsWorkspaceProps) {
    const [activeTab, setActiveTab] = useState<MainTab>("live");
    const [trackFilter, setTrackFilter] = useState<TrackFilter>("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
    const [pageSize, setPageSize] = useState<8 | 12 | 16>(12);
    const [page, setPage] = useState(1);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const tabCounts = useMemo(() => {
        return {
            live: items.filter((item) => item.lifecycleState === "live").length,
            archive: items.filter((item) => item.lifecycleState === "archive").length,
            delete: items.filter((item) => item.lifecycleState === "deleted").length,
        };
    }, [items]);

    const trackCounts = useMemo(() => {
        const stateFilter =
            activeTab === "live" ? "live" : activeTab === "archive" ? "archive" : "deleted";
        const inTab = items.filter((item) => item.lifecycleState === stateFilter);

        return {
            all: inTab.length,
            software: inTab.filter((i) => i.track.trim().toLowerCase() === "software").length,
            cybersecurity: inTab.filter(
                (i) => i.track.trim().toLowerCase() === "cybersecurity",
            ).length,
            both: inTab.filter((i) => i.track.trim().toLowerCase() === "both").length,
        };
    }, [items, activeTab]);

    const filteredItems = useMemo(() => {
        const stateFilter =
            activeTab === "live" ? "live" : activeTab === "archive" ? "archive" : "deleted";

        const list = items.filter((item) => {
            if (item.lifecycleState !== stateFilter) return false;
            if (
                trackFilter !== "all" &&
                item.track.trim().toLowerCase() !== trackFilter
            ) {
                return false;
            }
            if (!normalizedQuery) return true;

            return [
                item.title,
                item.slug ?? "",
                item.tier,
                item.track,
                item.status,
                item.period ?? "",
                item.tagline ?? "",
                item.description,
                item.stack.join(" "),
                item.highlights.join(" "),
            ]
                .join(" ")
                .toLowerCase()
                .includes(normalizedQuery);
        });

        const copy = [...list];
        if (sortOrder === "oldest") {
            copy.sort(
                (a, b) => toTime(a.createdAt) - toTime(b.createdAt) || a.position - b.position,
            );
        } else if (sortOrder === "edited") {
            copy.sort((a, b) => toTime(b.updatedAt) - toTime(a.updatedAt));
        } else {
            copy.sort((a, b) => toTime(b.createdAt) - toTime(a.createdAt));
        }
        return copy;
    }, [items, activeTab, trackFilter, normalizedQuery, sortOrder]);

    const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pagedItems = filteredItems.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize,
    );

    const editingProject = editingId
        ? items.find((item) => item.id === editingId) ?? null
        : null;

    if (editingProject) {
        return (
            <EditProjectForm
                project={editingProject}
                onClose={() => setEditingId(null)}
            />
        );
    }

    return (
        <div className="space-y-6">
            {/* Lifecycle Tabs + Create Button */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4">
                <div
                    className="flex flex-wrap items-center gap-2"
                    role="tablist"
                    aria-label="Projects lifecycle tabs"
                >
                    {(
                        [
                            { id: "live", label: "Live", count: tabCounts.live },
                            { id: "archive", label: "Archive", count: tabCounts.archive },
                            { id: "delete", label: "Delete", count: tabCounts.delete },
                        ] as const
                    ).map((tab) => {
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    setShowCreateForm(false);
                                    setPage(1);
                                }}
                                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-display text-sm font-semibold transition-colors ${
                                    active
                                        ? "bg-sky-400 text-zinc-950"
                                        : "border border-line bg-paper text-muted hover:text-ink"
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                                        active
                                            ? "bg-zinc-950/15 text-zinc-950"
                                            : "bg-surface text-ink"
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {activeTab === "live" || activeTab === "archive" ? (
                    <button
                        type="button"
                        onClick={() => setShowCreateForm((prev) => !prev)}
                        className="w-full rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2 font-display text-sm font-semibold text-sky-300 transition hover:bg-sky-500/25 sm:w-auto"
                    >
                        {showCreateForm
                            ? "Hide Form"
                            : `+ Add ${activeTab === "live" ? "Live" : "Archived"} Project`}
                    </button>
                ) : null}
            </div>

            {/* Create Form */}
            {showCreateForm && (activeTab === "live" || activeTab === "archive") ? (
                <CreateProjectForm
                    targetState={activeTab}
                    onDone={() => setShowCreateForm(false)}
                />
            ) : null}

            {/* Track Toggle Bar */}
            <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3"
                role="group"
                aria-label="Project track toggle"
            >
        <span className="font-display text-xs font-semibold uppercase tracking-wider text-muted">
          Track
        </span>

                <div className="flex flex-wrap items-center gap-2">
                    {(
                        [
                            { id: "all", label: "All", count: trackCounts.all },
                            { id: "software", label: "Software", count: trackCounts.software },
                            {
                                id: "cybersecurity",
                                label: "Cybersecurity",
                                count: trackCounts.cybersecurity,
                            },
                            { id: "both", label: "Both", count: trackCounts.both },
                        ] as const
                    ).map((option) => {
                        const isSelected = trackFilter === option.id;
                        return (
                            <button
                                key={option.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => {
                                    setTrackFilter(option.id);
                                    setPage(1);
                                }}
                                className={`rounded-xl px-3.5 py-1.5 font-display text-xs font-semibold transition-colors ${
                                    isSelected
                                        ? "bg-sky-400 text-zinc-950"
                                        : "border border-line bg-paper text-muted hover:border-sky-300/60 hover:text-ink"
                                }`}
                            >
                                {option.label} ({option.count})
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Search, Sort & Page Size Toolbar */}
            <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="sm:col-span-2 lg:col-span-2">
                    <label className="sr-only" htmlFor="proj-search">
                        Search projects
                    </label>
                    <input
                        id="proj-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search title, stack, description, or highlights..."
                        className="w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-sky-300 focus:outline-none"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <select
                        aria-label="Sort order"
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                        className="w-full rounded-xl border border-line bg-paper px-3 py-2 font-display text-sm text-ink focus:border-sky-300 focus:outline-none"
                    >
                        <option value="newest">Newest to Oldest</option>
                        <option value="oldest">Oldest to Newest</option>
                        <option value="edited">Recently Edited</option>
                    </select>

                    <select
                        aria-label="Items per page"
                        value={pageSize}
                        onChange={(e) => {
                            setPageSize(Number(e.target.value) as 8 | 12 | 16);
                            setPage(1);
                        }}
                        className="rounded-xl border border-line bg-paper px-2.5 py-2 font-display text-sm text-ink focus:border-sky-300 focus:outline-none"
                    >
                        <option value={8}>8</option>
                        <option value={12}>12</option>
                        <option value={16}>16</option>
                    </select>
                </div>
            </div>

            {/* Projects Grid */}
            {pagedItems.length === 0 ? (
                <p className="rounded-2xl border border-line bg-surface px-5 py-8 text-center text-sm text-muted">
                    No projects match your current filter.
                </p>
            ) : (
                <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {pagedItems.map((project) => (
                        <article
                            key={project.id}
                            className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-sky-400/30 bg-surface p-5 transition-all hover:border-sky-300"
                        >
                            <div className="min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="shrink-0 whitespace-nowrap truncate rounded-full bg-sky-500/15 px-2.5 py-0.5 font-display text-xs font-semibold text-sky-300">
                                        {project.track} &bull; {project.tier}
                                    </span>
                                    <span className="min-w-0 truncate whitespace-nowrap font-display text-xs font-medium text-muted">
                                        {project.period ?? project.status}
                                    </span>
                                </div>

                                <h3 className="mt-3 line-clamp-2 font-display text-xl font-bold text-ink">
                                    {project.title}
                                </h3>

                                {project.tagline ? (
                                    <p className="mt-1 line-clamp-1 text-xs font-medium text-sky-300/90">
                                        {project.tagline}
                                    </p>
                                ) : null}

                                <p className="mt-2 line-clamp-3 break-words text-sm leading-relaxed text-muted">
                                    {project.description}
                                </p>

                                {project.stack.length > 0 ? (
                                    <div className="mt-3 flex flex-wrap gap-1.5">
                                        {project.stack.slice(0, 4).map((tech) => (
                                            <span
                                                key={tech}
                                                className="max-w-full truncate rounded-md border border-line bg-paper px-2 py-0.5 font-display text-[11px] text-muted"
                                            >
                {tech}
              </span>
                                        ))}
                                    </div>
                                ) : null}
                            </div>

                            <div className="mt-5 flex shrink-0 flex-wrap items-center gap-1.5 border-t border-line/70 pt-3.5">
                                <button
                                    type="button"
                                    onClick={() => setEditingId(project.id)}
                                    className="shrink-0 whitespace-nowrap rounded-lg border border-line bg-paper px-2.5 py-1.5 font-display text-xs font-semibold text-ink hover:border-sky-300 hover:text-sky-300"
                                >
                                    Edit
                                </button>

                                {activeTab === "live" ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setProjectState(project.id, "archive")}
                                            className="shrink-0 whitespace-nowrap rounded-lg border border-line bg-paper px-2.5 py-1.5 font-display text-xs font-medium text-muted hover:text-ink"
                                        >
                                            Archive
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setProjectState(project.id, "deleted")}
                                            className="shrink-0 whitespace-nowrap rounded-lg border border-danger/35 bg-danger-soft px-2.5 py-1.5 font-display text-xs font-medium text-danger hover:bg-danger hover:text-white"
                                        >
                                            Delete
                                        </button>
                                    </>
                                ) : null}

                                {activeTab === "archive" ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setProjectState(project.id, "live")}
                                            className="shrink-0 whitespace-nowrap rounded-lg border border-emerald/40 bg-emerald-soft px-2.5 py-1.5 font-display text-xs font-semibold text-emerald-light"
                                        >
                                            Move to Live
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setProjectState(project.id, "deleted")}
                                            className="shrink-0 whitespace-nowrap rounded-lg border border-danger/35 bg-danger-soft px-2.5 py-1.5 font-display text-xs font-medium text-danger hover:bg-danger hover:text-white"
                                        >
                                            Delete
                                        </button>
                                    </>
                                ) : null}

                                {activeTab === "delete" ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setProjectState(project.id, "live")}
                                            className="shrink-0 whitespace-nowrap rounded-lg border border-emerald/40 bg-emerald-soft px-2.5 py-1.5 font-display text-xs font-semibold text-emerald-light"
                                        >
                                            Restore Live
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setProjectState(project.id, "archive")}
                                            className="shrink-0 whitespace-nowrap rounded-lg border border-line bg-paper px-2.5 py-1.5 font-display text-xs font-medium text-muted hover:text-ink"
                                        >
                                            Restore Archive
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => permanentlyDeleteProject(project.id)}
                                            className="shrink-0 whitespace-nowrap rounded-lg border border-danger/40 bg-danger-soft px-2.5 py-1.5 font-display text-xs font-semibold text-danger hover:bg-danger hover:text-white"
                                        >
                                            Purge
                                        </button>
                                    </>
                                ) : null}
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 font-display text-xs">
                    <span className="text-muted">
                        Page {safePage} of {totalPages} ({filteredItems.length} total)
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="rounded-lg border border-line bg-paper px-3 py-1.5 font-semibold text-ink disabled:opacity-40"
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            className="rounded-lg border border-line bg-paper px-3 py-1.5 font-semibold text-ink disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}