"use client";

import { useActionState, useState } from "react";
import {
    moveLabItemToCard,
    updateLabItem,
    type LabActionResult,
} from "@/app/admin/lab-projects/actions";
import { ParentCardSelect } from "@/components/admin/ParentCardSelect";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import {
    inputClass,
    labelClass,
    type LabCardRecord,
    type LabItemRecord,
} from "./types";

interface EditLabItemFormProps {
    item: LabItemRecord;
    availableCards: LabCardRecord[];
    onClose: () => void;
}

export function EditLabItemForm({
                                    item,
                                    availableCards,
                                    onClose,
                                }: EditLabItemFormProps) {
    const [state, formAction, isPending] = useActionState<
        LabActionResult | null,
        FormData
    >(updateLabItem.bind(null, item.id), null);

    const [targetCardId, setTargetCardId] = useState<string>(item.cardId ?? "");
    const [isMoving, setIsMoving] = useState(false);

    async function handleCardChange(nextCardId: string) {
        setTargetCardId(nextCardId);
        if (!nextCardId || nextCardId === item.cardId) return;

        setIsMoving(true);
        try {
            await moveLabItemToCard(item.id, nextCardId, false);
            onClose();
        } finally {
            setIsMoving(false);
        }
    }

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
                    id={`move-lab-card-${item.id}`}
                    value={targetCardId}
                    onChange={handleCardChange}
                    cards={availableCards}
                    label={isMoving ? "Parent Card (Moving...)" : "Parent Lab Card"}
                    selectClassName="mt-1 w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink focus:border-emerald-300 focus:outline-none"
                />

                <div>
                    <label className={labelClass}>Track</label>
                    <select
                        key={`lab-item-track-${item.id}-${item.track ?? "both"}`}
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
                    <label className={labelClass}>Lab #</label>
                    <input
                        name="projectNumber"
                        type="number"
                        min={1}
                        defaultValue={item.projectNumber}
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                <div>
                    <label className={labelClass}>Group Name *</label>
                    <input
                        name="groupName"
                        type="text"
                        required
                        defaultValue={item.groupName}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Title *</label>
                    <input
                        name="title"
                        type="text"
                        required
                        defaultValue={item.title}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Lab Type</label>
                    <input
                        name="labType"
                        type="text"
                        defaultValue={item.labType ?? ""}
                        placeholder="e.g., Network Lab, Script, Tool"
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Summary *</label>
                <textarea
                    name="summary"
                    rows={2}
                    required
                    defaultValue={item.summary}
                    className={inputClass}
                />
            </div>

            <div>
                <label className={labelClass}>Skills / Tools (one per line)</label>
                <textarea
                    name="skills"
                    rows={2}
                    defaultValue={item.skills.join("\n")}
                    placeholder={"Python\nWireshark"}
                    className={inputClass}
                />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <label htmlFor={`edit-lab-doc-${item.id}`} className={labelClass}>
                        Document URL
                    </label>
                    <input
                        id={`edit-lab-doc-${item.id}`}
                        name="docUrl"
                        type="url"
                        defaultValue={item.docUrl ?? ""}
                        className={inputClass}
                    />
                    <UploadThingButton
                        endpoint="documentUploader"
                        targetInputId={`edit-lab-doc-${item.id}`}
                        label="Upload document"
                    />
                </div>

                <div>
                    <label className={labelClass}>Repo URL</label>
                    <input
                        name="repoUrl"
                        type="url"
                        defaultValue={item.repoUrl ?? ""}
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Additional Documents (one URL per line)</label>
                <textarea
                    name="additionalDocsText"
                    rows={2}
                    defaultValue={Array.isArray(item.additionalDocs) ? item.additionalDocs.join("\n") : ""}
                    placeholder={"https://utfs.io/...\nhttps://..."}
                    className={inputClass}
                />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <label className={labelClass}>External URL</label>
                    <input
                        name="externalUrl"
                        type="url"
                        defaultValue={item.externalUrl ?? ""}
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
                            className="h-4 w-4 rounded border-line accent-emerald-400"
                        />
                        <span>Published</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                        <input
                            name="featured"
                            type="checkbox"
                            defaultChecked={item.featured}
                            className="h-4 w-4 rounded border-line accent-emerald-400"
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
                        className="rounded-lg bg-emerald px-3.5 py-1.5 font-display text-xs font-semibold text-zinc-950 hover:bg-emerald-light disabled:opacity-60"
                    >
                        {isPending ? "Saving..." : "Save Lab Project"}
                    </button>
                </div>
            </div>
        </form>
    );
}