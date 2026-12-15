"use client";

import { useActionState, useState } from "react";
import {
    moveCredentialItemToCard,
    updateCredentialItem,
    type CredentialActionResult,
} from "@/app/admin/credentials/actions";
import { ParentCardSelect } from "@/components/admin/ParentCardSelect";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import {
    inputClass,
    labelClass,
    type CredentialCardRecord,
    type CredentialItemRecord,
} from "./types";

interface EditCredentialItemFormProps {
    item: CredentialItemRecord;
    availableCards: CredentialCardRecord[];
    onClose: () => void;
}

export function EditCredentialItemForm({
                                           item,
                                           availableCards,
                                           onClose,
                                       }: EditCredentialItemFormProps) {
    const [state, formAction, isPending] = useActionState<
        CredentialActionResult | null,
        FormData
    >(updateCredentialItem.bind(null, item.id), null);

    const [targetCardId, setTargetCardId] = useState<string>(item.cardId ?? "");
    const [isMoving, setIsMoving] = useState(false);

    async function handleCardChange(nextCardId: string) {
        setTargetCardId(nextCardId);
        if (!nextCardId || nextCardId === item.cardId) return;

        setIsMoving(true);
        try {
            await moveCredentialItemToCard(item.id, nextCardId, false);
            onClose();
        } finally {
            setIsMoving(false);
        }
    }

    const additionalDocsValue = Array.isArray(item.additionalDocs)
        ? item.additionalDocs.join("\n")
        : "";

    return (
        <form
            action={formAction}
            className="space-y-3 rounded-xl border border-line bg-surface p-4"
        >
            {state ? (
                <StatusBanner
                    message={state.message}
                    nonce={state.nonce}
                    variant={state.ok ? "success" : "error"}
                />
            ) : null}

            <div className="grid gap-3 sm:grid-cols-3">
                <ParentCardSelect
                    id={`move-cred-card-${item.id}`}
                    value={targetCardId}
                    onChange={handleCardChange}
                    cards={availableCards}
                    label={isMoving ? "Parent Card (Moving...)" : "Parent Issuer Card"}
                    selectClassName="mt-1 w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink focus:border-sky-300 focus:outline-none"
                />

                <div>
                    <label className={labelClass}>Track</label>
                    <select
                        key={`edit-cred-track-${item.id}-${item.track ?? "both"}`}
                        name="track"
                        defaultValue={item.track ?? "both"}
                        className={inputClass}
                    >
                        <option value="none">None (General Track)</option>
                        <option value="both">Both (Software &amp; Cybersecurity)</option>
                        <option value="software">Software</option>
                        <option value="cybersecurity">Cybersecurity</option>
                    </select>
                </div>

                <div>
                    <label className={labelClass}>Credential Type</label>
                    <input
                        name="credentialType"
                        type="text"
                        defaultValue={item.credentialType ?? ""}
                        placeholder="Certificate, Course, License..."
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <label className={labelClass}>Title / Certificate Name *</label>
                    <input
                        name="title"
                        type="text"
                        required
                        defaultValue={item.title}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Issuer</label>
                    <input
                        name="issuer"
                        type="text"
                        defaultValue={item.issuer ?? ""}
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                <div>
                    <label className={labelClass}>Issue Date</label>
                    <input
                        name="issueDate"
                        type="text"
                        defaultValue={item.issueDate ?? ""}
                        placeholder="2025-06"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Expiry Date</label>
                    <input
                        name="expiryDate"
                        type="text"
                        defaultValue={item.expiryDate ?? ""}
                        placeholder="2028-06 or Never"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Credential ID</label>
                    <input
                        name="credentialId"
                        type="text"
                        defaultValue={item.credentialId ?? ""}
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Description</label>
                <textarea
                    name="description"
                    rows={2}
                    defaultValue={item.description ?? ""}
                    className={inputClass}
                />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <label htmlFor={`edit-cred-img-${item.id}`} className={labelClass}>
                        Certificate Image URL
                    </label>
                    <input
                        id={`edit-cred-img-${item.id}`}
                        name="imageUrl"
                        type="url"
                        defaultValue={item.imageUrl ?? ""}
                        className={inputClass}
                    />
                    <UploadThingButton
                        endpoint="imageUploader"
                        targetInputId={`edit-cred-img-${item.id}`}
                        label="Upload image"
                    />
                </div>
                <div>
                    <label htmlFor={`edit-cred-doc-${item.id}`} className={labelClass}>
                        Certificate Document / PDF URL
                    </label>
                    <input
                        id={`edit-cred-doc-${item.id}`}
                        name="docUrl"
                        type="url"
                        defaultValue={item.docUrl ?? ""}
                        className={inputClass}
                    />
                    <UploadThingButton
                        endpoint="documentUploader"
                        targetInputId={`edit-cred-doc-${item.id}`}
                        label="Upload document"
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Additional Document URLs (one per line)</label>
                <textarea
                    name="additionalDocsText"
                    rows={2}
                    defaultValue={additionalDocsValue}
                    placeholder={"https://utfs.io/f/transcript-or-syllabus.pdf\nhttps://..."}
                    className={inputClass}
                />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <label className={labelClass}>Verify URL</label>
                    <input
                        name="verifyUrl"
                        type="url"
                        defaultValue={item.verifyUrl ?? ""}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Link URL</label>
                    <input
                        name="url"
                        type="url"
                        defaultValue={item.url ?? ""}
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-4 text-xs text-ink">
                    <label className="inline-flex items-center gap-1.5">
                        <input
                            name="published"
                            type="checkbox"
                            defaultChecked={item.published}
                            className="h-4 w-4 rounded border-line accent-sky-400"
                        />
                        <span>Published</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                        <input
                            name="featured"
                            type="checkbox"
                            defaultChecked={item.featured}
                            className="h-4 w-4 rounded border-line accent-sky-400"
                        />
                        <span>Featured</span>
                    </label>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-line bg-paper px-3 py-1.5 font-display text-xs text-muted hover:text-ink"
                    >
                        Done
                    </button>
                    <button
                        type="submit"
                        disabled={isPending || isMoving}
                        className="rounded-lg bg-sky-400 px-3.5 py-1.5 font-display text-xs font-semibold text-zinc-950 hover:bg-sky-300 disabled:opacity-60"
                    >
                        {isPending ? "Saving..." : "Save Credential"}
                    </button>
                </div>
            </div>
        </form>
    );
}