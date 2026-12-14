"use client";

import { useActionState } from "react";
import {
    createProject,
    type ProjectActionResult,
} from "@/app/admin/projects/actions";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import { inputClass, labelClass } from "./types";

interface CreateProjectFormProps {
    targetState: "live" | "archive";
    onDone?: () => void;
}

export function CreateProjectForm({ targetState, onDone }: CreateProjectFormProps) {
    const action = createProject.bind(null, targetState);
    const [state, formAction, isPending] = useActionState<
        ProjectActionResult | null,
        FormData
    >(action, null);

    return (
        <form
            action={formAction}
            className="space-y-4 rounded-2xl border border-sky-400/30 bg-paper/70 p-4 sm:p-6"
        >
            <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-ink">
                    New Project ({targetState === "live" ? "Live" : "Archive"})
                </h3>
                {onDone ? (
                    <button
                        type="button"
                        onClick={onDone}
                        className="text-xs font-medium text-muted hover:text-ink"
                    >
                        Close
                    </button>
                ) : null}
            </div>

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
                        placeholder="e.g., AuthorShelf"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Slug</label>
                    <input
                        name="slug"
                        type="text"
                        placeholder="auto-generated if blank"
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
                <div>
                    <label className={labelClass}>Tier</label>
                    <select name="tier" defaultValue="featured" className={inputClass}>
                        <option value="featured">Featured</option>
                        <option value="early">Early</option>
                    </select>
                </div>
                <div>
                    <label className={labelClass}>Track</label>
                    <select name="track" defaultValue="software" className={inputClass}>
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
                        defaultValue="Completed"
                        placeholder="Completed, In Progress..."
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Period</label>
                    <input
                        name="period"
                        type="text"
                        placeholder="e.g., 2026"
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Tagline</label>
                <input
                    name="tagline"
                    type="text"
                    placeholder="One-line hook for this project..."
                    className={inputClass}
                />
            </div>

            <div>
                <label className={labelClass}>Description *</label>
                <textarea
                    name="description"
                    rows={3}
                    required
                    placeholder="Architecture, problem solved, and key outcomes..."
                    className={inputClass}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass}>Stack (one per line or comma-separated)</label>
                    <textarea
                        name="stack"
                        rows={2}
                        placeholder={"Next.js\nTypeScript\nPostgreSQL"}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Highlights (one per line)</label>
                    <textarea
                        name="highlights"
                        rows={2}
                        placeholder={"Server actions with Zod\nMulti-environment DB"}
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
                        placeholder="https://..."
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Repo URL</label>
                    <input
                        name="repoUrl"
                        type="url"
                        placeholder="https://github.com/..."
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="new-proj-doc" className={labelClass}>
                        Document / Case Study URL
                    </label>
                    <input
                        id="new-proj-doc"
                        name="docUrl"
                        type="url"
                        placeholder="https://utfs.io/..."
                        className={inputClass}
                    />
                    <UploadThingButton
                        endpoint="documentUploader"
                        targetInputId="new-proj-doc"
                        label="Upload document"
                    />
                </div>
                <div>
                    <label className={labelClass}>External URL</label>
                    <input
                        name="externalUrl"
                        type="url"
                        placeholder="https://..."
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Additional Documents (one URL per line)</label>
                <textarea
                    name="additionalDocsText"
                    rows={2}
                    placeholder={"https://utfs.io/...\nhttps://..."}
                    className={inputClass}
                />
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-ink">
                <input
                    name="featured"
                    type="checkbox"
                    className="h-4 w-4 rounded border-line accent-sky-400"
                />
                <span>Featured flag</span>
            </label>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isPending}
                    className="w-full rounded-xl bg-sky-400 px-5 py-2.5 font-display text-sm font-semibold text-zinc-950 transition hover:bg-sky-300 disabled:opacity-60 sm:w-auto"
                >
                    {isPending
                        ? "Creating..."
                        : `Create in ${targetState === "live" ? "Live" : "Archive"}`}
                </button>
            </div>
        </form>
    );
}