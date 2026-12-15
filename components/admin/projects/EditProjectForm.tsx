"use client";

import { useActionState } from "react";
import {
    setProjectState,
    updateProject,
    type ProjectActionResult,
} from "@/app/admin/projects/actions";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import { inputClass, labelClass, type ProjectRecord } from "./types";

interface EditProjectFormProps {
    project: ProjectRecord;
    onClose: () => void;
}

export function EditProjectForm({ project, onClose }: EditProjectFormProps) {
    const [state, formAction, isPending] = useActionState<
        ProjectActionResult | null,
        FormData
    >(updateProject.bind(null, project.id), null);

    return (
        <div className="space-y-5 rounded-2xl border border-sky-400/40 bg-surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
                    <span className="inline-flex rounded-full bg-sky-500/15 px-2.5 py-0.5 font-display text-xs font-semibold text-sky-300">
                        Editing &bull; {project.lifecycleState}
                    </span>
                    <h2 className="mt-1.5 text-2xl font-bold text-ink">{project.title}</h2>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-line bg-paper px-3.5 py-2 font-display text-xs font-semibold text-ink hover:border-sky-300"
                >
                    &larr; Back to Projects
                </button>
            </div>

            <form action={formAction} className="space-y-4">
                {state ? (
                    <StatusBanner
                        message={state.message}
                        nonce={state.nonce}
                        variant={state.ok ? "success" : "error"}
                    />
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelClass}>Title *</label>
                        <input
                            name="title"
                            type="text"
                            required
                            defaultValue={project.title}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Slug</label>
                        <input
                            name="slug"
                            type="text"
                            defaultValue={project.slug ?? ""}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-4">
                    <div>
                        <label className={labelClass}>Tier</label>
                        <select
                            key={`proj-tier-${project.id}-${project.tier}`}
                            name="tier"
                            defaultValue={project.tier}
                            className={inputClass}
                        >
                            <option value="featured">Featured</option>
                            <option value="early">Early</option>
                        </select>
                    </div>
                    <div>
                        <label className={labelClass}>Track</label>
                        <select
                            key={`proj-track-${project.id}-${project.track}`}
                            name="track"
                            defaultValue={project.track}
                            className={inputClass}
                        >
                            <option value="software">Software</option>
                            <option value="cybersecurity">Cybersecurity</option>
                            <option value="both">Both</option>
                        </select>
                    </div>
                    <div>
                        <label className={labelClass}>Status</label>
                        <input
                            name="status"
                            type="text"
                            defaultValue={project.status}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Period</label>
                        <input
                            name="period"
                            type="text"
                            defaultValue={project.period ?? ""}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div>
                    <label className={labelClass}>Tagline</label>
                    <input
                        name="tagline"
                        type="text"
                        defaultValue={project.tagline ?? ""}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className={labelClass}>Description *</label>
                    <textarea
                        name="description"
                        rows={3}
                        required
                        defaultValue={project.description}
                        className={inputClass}
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelClass}>Stack (one per line or comma-separated)</label>
                        <textarea
                            name="stack"
                            rows={2}
                            defaultValue={project.stack.join("\n")}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Highlights (one per line)</label>
                        <textarea
                            name="highlights"
                            rows={2}
                            defaultValue={project.highlights.join("\n")}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelClass}>Live URL</label>
                        <input
                            name="liveUrl"
                            type="url"
                            defaultValue={project.liveUrl ?? ""}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Repo URL</label>
                        <input
                            name="repoUrl"
                            type="url"
                            defaultValue={project.repoUrl ?? ""}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor={`edit-proj-doc-${project.id}`} className={labelClass}>
                            Document / Case Study URL
                        </label>
                        <input
                            id={`edit-proj-doc-${project.id}`}
                            name="docUrl"
                            type="url"
                            defaultValue={project.docUrl ?? ""}
                            className={inputClass}
                        />
                        <UploadThingButton
                            endpoint="documentUploader"
                            targetInputId={`edit-proj-doc-${project.id}`}
                            label="Upload document"
                        />
                    </div>
                    <div>
                        <label className={labelClass}>External URL</label>
                        <input
                            name="externalUrl"
                            type="url"
                            defaultValue={project.externalUrl ?? ""}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div>
                    <label className={labelClass}>Additional Documents (one URL per line)</label>
                    <textarea
                        name="additionalDocsText"
                        rows={2}
                        defaultValue={
                            Array.isArray(project.additionalDocs)
                                ? project.additionalDocs.join("\n")
                                : ""
                        }
                        placeholder={"https://utfs.io/...\nhttps://..."}
                        className={inputClass}
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <label className="inline-flex items-center gap-2 text-sm text-ink">
                        <input
                            name="featured"
                            type="checkbox"
                            defaultChecked={project.featured}
                            className="h-4 w-4 rounded border-line accent-sky-400"
                        />
                        <span>Featured flag</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="submit"
                            disabled={isPending}
                            className="rounded-xl bg-sky-400 px-4 py-2 font-display text-xs font-semibold text-zinc-950 hover:bg-sky-300 disabled:opacity-60"
                        >
                            {isPending ? "Saving..." : "Save Changes"}
                        </button>
                        {project.lifecycleState !== "deleted" ? (
                            <button
                                type="button"
                                onClick={async () => {
                                    await setProjectState(project.id, "deleted");
                                    onClose();
                                }}
                                className="rounded-xl border border-danger/40 bg-danger-soft px-3.5 py-2 font-display text-xs font-semibold text-danger hover:bg-danger hover:text-white"
                            >
                                Move to Trash
                            </button>
                        ) : null}
                    </div>
                </div>
            </form>
        </div>
    );
}
