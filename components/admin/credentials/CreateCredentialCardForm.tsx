"use client";

import { useActionState, useEffect, useRef } from "react";
import {
    createCredentialCard,
    type CredentialActionResult,
} from "@/app/admin/credentials/actions";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { inputClass, labelClass } from "./types";

interface CreateCredentialCardFormProps {
    targetState: "live" | "archive";
    onDone?: () => void;
}

export function CreateCredentialCardForm({
                                             targetState,
                                             onDone,
                                         }: CreateCredentialCardFormProps) {
    const action = createCredentialCard.bind(null, targetState);
    const [state, formAction, isPending] = useActionState<
        CredentialActionResult | null,
        FormData
    >(action, null);

    const lastHandledNonce = useRef<number | null>(null);

    useEffect(() => {
        if (state?.ok && state.nonce !== lastHandledNonce.current) {
            lastHandledNonce.current = state.nonce;
            onDone?.();
        }
    }, [state, onDone]);

    return (
        <form
            action={formAction}
            className="space-y-4 rounded-2xl border border-sky-400/30 bg-paper/70 p-4 sm:p-6"
        >
            <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-ink">
                    New Issuer / Credential Card ({targetState === "live" ? "Live" : "Archive"})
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
                    <label className={labelClass}>Issuer / Card Name *</label>
                    <input
                        name="name"
                        type="text"
                        required
                        placeholder="e.g., Google, AWS, Coursera, Hackathon"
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
                        placeholder="e.g., Cybersecurity, Cloud, Software"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Category</label>
                    <input
                        name="category"
                        type="text"
                        placeholder="e.g., Certification, License, Course"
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
                    placeholder="Overview of credentials issued under this organization or track..."
                    className={inputClass}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass}>Issuer / Verification URL</label>
                    <input
                        name="url"
                        type="url"
                        placeholder="https://..."
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Tags / Skills (one per line)</label>
                    <textarea
                        name="tags"
                        rows={2}
                        placeholder={"Incident Response\nIAM"}
                        className={inputClass}
                    />
                </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-ink">
                <input
                    name="featured"
                    type="checkbox"
                    className="h-4 w-4 rounded border-line accent-sky-400"
                />
                <span>Featured card</span>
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