"use client";

import { useActionState } from "react";
import {
    createExperienceCard,
    type ExperienceActionResult,
} from "@/app/admin/experience/actions";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { inputClass, labelClass } from "./types";

interface CreateExperienceCardFormProps {
    targetState: "live" | "archive";
    onDone?: () => void;
}

export function CreateExperienceCardForm({
                                             targetState,
                                             onDone,
                                         }: CreateExperienceCardFormProps) {
    const action = createExperienceCard.bind(null, targetState);
    const [state, formAction, isPending] = useActionState<
        ExperienceActionResult | null,
        FormData
    >(action, null);

    return (
        <form
            action={formAction}
            className="space-y-4 rounded-2xl border border-amber-400/30 bg-paper/70 p-4 sm:p-6"
        >
            <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-ink">
                    New Experience Card ({targetState === "live" ? "Live" : "Archive"})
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
                    <label className={labelClass}>Card / Organization Name *</label>
                    <input
                        name="name"
                        type="text"
                        required
                        placeholder="e.g., Organization, Team, or Program"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Track</label>
                    <select
                        name="track"
                        defaultValue="both"
                        className={inputClass}
                    >
                        <option value="none">None (General Track)</option>
                        <option value="both">Both (Software &amp; Cybersecurity)</option>
                        <option value="software">Software</option>
                        <option value="cybersecurity">Cybersecurity</option>
                    </select>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div>
                    <label className={labelClass}>Context</label>
                    <input
                        name="context"
                        type="text"
                        placeholder="e.g., Engineering, Security, Leadership"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Category</label>
                    <input
                        name="category"
                        type="text"
                        placeholder="e.g., Full-Time, Internship, Fellowship"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Region / Location</label>
                    <input
                        name="region"
                        type="text"
                        placeholder="e.g., Lagos / Remote"
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Description</label>
                <textarea
                    name="description"
                    rows={3}
                    placeholder="Overview of this organization or experience group..."
                    className={inputClass}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass}>Link URL</label>
                    <input
                        name="url"
                        type="url"
                        placeholder="https://..."
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Tags (one per line)</label>
                    <textarea
                        name="tags"
                        rows={2}
                        placeholder={"Leadership\nEngineering"}
                        className={inputClass}
                    />
                </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-ink">
                <input
                    name="featured"
                    type="checkbox"
                    className="h-4 w-4 rounded border-line accent-amber-400"
                />
                <span>Featured card</span>
            </label>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isPending}
                    className="w-full rounded-xl bg-amber-400 px-5 py-2.5 font-display text-sm font-semibold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-60 sm:w-auto"
                >
                    {isPending
                        ? "Creating..."
                        : `Create in ${targetState === "live" ? "Live" : "Archive"}`}
                </button>
            </div>
        </form>
    );
}