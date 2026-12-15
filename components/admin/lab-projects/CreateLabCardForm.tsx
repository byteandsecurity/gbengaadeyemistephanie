"use client";

import { useActionState } from "react";
import {
    createLabCard,
    type LabActionResult,
} from "@/app/admin/lab-projects/actions";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { inputClass, labelClass } from "./types";

interface CreateLabCardFormProps {
    targetState: "live" | "archive";
    onDone?: () => void;
}

export function CreateLabCardForm({
                                      targetState,
                                      onDone,
                                  }: CreateLabCardFormProps) {
    const action = createLabCard.bind(null, targetState);
    const [state, formAction, isPending] = useActionState<
        LabActionResult | null,
        FormData
    >(action, null);

    return (
        <form
            action={formAction}
            className="space-y-4 rounded-2xl border border-emerald-400/30 bg-paper/70 p-4 sm:p-6"
        >
            <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-ink">
                    New Lab Card ({targetState === "live" ? "Live" : "Archive"})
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
                    <label className={labelClass}>Lab Card / Group Name *</label>
                    <input
                        name="name"
                        type="text"
                        required
                        placeholder="e.g., Security Labs, Tooling & Prototypes"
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
                        placeholder="e.g., Sandbox / Experimentation"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Category</label>
                    <input
                        name="category"
                        type="text"
                        placeholder="e.g., Lab, Prototype, Script"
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
                    placeholder="Overview of experiments or lab projects in this card..."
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
                        placeholder={"Sandbox\nAutomation"}
                        className={inputClass}
                    />
                </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-ink">
                <input
                    name="featured"
                    type="checkbox"
                    className="h-4 w-4 rounded border-line accent-emerald-400"
                />
                <span>Featured card</span>
            </label>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isPending}
                    className="w-full rounded-xl bg-emerald px-5 py-2.5 font-display text-sm font-semibold text-zinc-950 transition hover:bg-emerald-light disabled:opacity-60 sm:w-auto"
                >
                    {isPending
                        ? "Creating..."
                        : `Create in ${targetState === "live" ? "Live" : "Archive"}`}
                </button>
            </div>
        </form>
    );
}