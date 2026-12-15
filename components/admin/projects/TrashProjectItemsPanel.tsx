"use client";

import {
    permanentlyDeleteProject,
    setProjectState,
} from "@/app/admin/projects/actions";
import type { ProjectRecord } from "./types";

interface TrashProjectItemsPanelProps {
    deletedProjects: ProjectRecord[];
    onEdit?: (projectId: string) => void;
}

export function TrashProjectItemsPanel({
                                           deletedProjects,
                                           onEdit,
                                       }: TrashProjectItemsPanelProps) {
    if (deletedProjects.length === 0) {
        return (
            <p className="rounded-2xl border border-line bg-surface px-5 py-8 text-center text-sm text-muted">
                No deleted projects in trash.
            </p>
        );
    }

    return (
        <div className="space-y-3">
            {deletedProjects.map((project) => (
                <div
                    key={project.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4"
                >
                    <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-base font-bold text-ink">
                                {project.title}
                            </span>
                            <span className="inline-flex rounded-full border border-danger/40 bg-danger-soft px-2.5 py-0.5 font-display text-xs font-semibold text-danger">
                                {project.track} &bull; {project.tier}
                            </span>
                        </div>
                        {project.tagline ? (
                            <p className="text-xs font-medium text-sky-300/90">
                                {project.tagline}
                            </p>
                        ) : null}
                        {project.description ? (
                            <p className="line-clamp-2 text-sm text-muted">
                                {project.description}
                            </p>
                        ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {onEdit ? (
                            <button
                                type="button"
                                onClick={() => onEdit(project.id)}
                                className="rounded-xl border border-line bg-paper px-3.5 py-2 font-display text-xs font-semibold text-ink hover:border-sky-300 hover:text-sky-300"
                            >
                                Edit
                            </button>
                        ) : null}

                        <button
                            type="button"
                            onClick={() => setProjectState(project.id, "live")}
                            className="rounded-xl border border-emerald/40 bg-emerald-soft px-3.5 py-2 font-display text-xs font-semibold text-emerald-light hover:bg-emerald hover:text-zinc-950"
                        >
                            Restore Live
                        </button>

                        <button
                            type="button"
                            onClick={() => setProjectState(project.id, "archive")}
                            className="rounded-xl border border-line bg-paper px-3.5 py-2 font-display text-xs font-medium text-muted hover:text-ink"
                        >
                            Restore Archive
                        </button>

                        <button
                            type="button"
                            onClick={() => permanentlyDeleteProject(project.id)}
                            className="rounded-xl border border-danger/40 bg-danger-soft px-3.5 py-2 font-display text-xs font-semibold text-danger hover:bg-danger hover:text-white"
                        >
                            Permanently Delete
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}