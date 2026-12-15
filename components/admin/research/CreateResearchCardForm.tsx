"use client";

import { useActionState } from "react";
import {
    createResearchCard,
    type ResearchActionResult,
} from "@/app/admin/research/actions";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { inputClass, labelClass } from "./types";

interface CreateResearchCardFormProps {
    targetState: "live" | "archive";
    onDone?: () => void;
}

export function CreateResearchCardForm({
                                           targetState,
                                           onDone,
                                       }: CreateResearchCardFormProps) {
    const action = createResearchCard.bind(null, targetState);
    const [state, formAction, isPending] = useActionState<
        ResearchActionResult | null,
        FormData
    >(action, null);

    return (
        <form
            action={formAction}
            className="space-y-4 rounded-2xl border border-purple-400/30 bg-paper/70 p-4 sm:p-6"
        >
            <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-ink">
                    New Research Card ({targetState === "live" ? "Live" : "Archive"})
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
                    <label className={labelClass}>Research Domain / Card Name *</label>
                    <input
                        name="name"
                        type="text"
                        required
                        placeholder="e.g., AI Security, Network Defense, Undergraduate Thesis"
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
                    <label className={labelClass}>Context / Lab</label>
                    <input
                        name="context"
                        type="text"
                        placeholder="e.g., Independent Research / ABUAD"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Category</label>
                    <input
                        name="category"
                        type="text"
                        placeholder="e.g., Publication, Preprint, Technical Report"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Region</label>
                    <input
                        name="region"
                        type="text"
                        placeholder="e.g., Global"
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Description</label>
                <textarea
                    name="description"
                    rows={3}
                    placeholder="Overview of this research track or publication group..."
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
                    <label className={labelClass}>Tags / Keywords (one per line)</label>
                    <textarea
                        name="tags"
                        rows={2}
                        placeholder={"Threat Detection\nZero Trust"}
                        className={inputClass}
                    />
                </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-ink">
                <input
                    name="featured"
                    type="checkbox"
                    className="h-4 w-4 rounded border-line accent-purple-400"
                />
                <span>Featured card</span>
            </label>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isPending}
                    className="w-full rounded-xl bg-purple-400 px-5 py-2.5 font-display text-sm font-semibold text-zinc-950 transition hover:bg-purple-300 disabled:opacity-60 sm:w-auto"
                >
                    {isPending
                        ? "Creating..."
                        : `Create in ${targetState === "live" ? "Live" : "Archive"}`}
                </button>
            </div>
        </form>
    );
}