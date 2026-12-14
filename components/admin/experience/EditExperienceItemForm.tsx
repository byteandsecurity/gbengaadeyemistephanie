"use client";

import { useActionState, useState } from "react";
import {
    moveExperienceItemToCard,
    updateExperienceItem,
    type ExperienceActionResult,
} from "@/app/admin/experience/actions";
import { ParentCardSelect } from "@/components/admin/ParentCardSelect";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import { LinkedItemsPicker } from "./LinkedItemsPicker";
import {
    inputClass,
    labelClass,
    type ExperienceCardRecord,
    type ExperienceItemRecord,
    type LinkedOption,
} from "./types";

interface EditExperienceItemFormProps {
    item: ExperienceItemRecord;
    availableCards: ExperienceCardRecord[];
    projectOptions: LinkedOption[];
    researchOptions: LinkedOption[];
    initialProjectIds: string[];
    initialResearchIds: string[];
    onClose: () => void;
}

export function EditExperienceItemForm({
                                           item,
                                           availableCards,
                                           projectOptions,
                                           researchOptions,
                                           initialProjectIds,
                                           initialResearchIds,
                                           onClose,
                                       }: EditExperienceItemFormProps) {
    const [state, formAction, isPending] = useActionState<
        ExperienceActionResult | null,
        FormData
    >(updateExperienceItem.bind(null, item.id), null);

    const [targetCardId, setTargetCardId] = useState<string>(item.cardId ?? "");
    const [isMoving, setIsMoving] = useState(false);

    async function handleCardChange(nextCardId: string) {
        setTargetCardId(nextCardId);
        if (!nextCardId || nextCardId === item.cardId) return;

        setIsMoving(true);
        try {
            await moveExperienceItemToCard(item.id, nextCardId, false);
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

            <div className="grid gap-3 sm:grid-cols-2">
                <ParentCardSelect
                    id={`move-exp-card-${item.id}`}
                    value={targetCardId}
                    onChange={handleCardChange}
                    cards={availableCards}
                    label={isMoving ? "Parent Card (Moving...)" : "Parent Experience Card"}
                    selectClassName="mt-1 w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink focus:border-amber-300 focus:outline-none"
                />

                <div>
                    <label className={labelClass}>Role *</label>
                    <input
                        name="role"
                        type="text"
                        required
                        defaultValue={item.role}
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                <div>
                    <label className={labelClass}>Employment Type</label>
                    <input
                        name="employmentType"
                        type="text"
                        defaultValue={item.employmentType ?? ""}
                        placeholder="Full-time, Internship..."
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Track</label>
                    <select
                        key={`exp-item-track-${item.id}-${item.track ?? "both"}`}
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
                    <label className={labelClass}>Status</label>
                    <input
                        name="status"
                        type="text"
                        defaultValue={item.status ?? ""}
                        placeholder="Active, Completed..."
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                <div>
                    <label className={labelClass}>Start Date</label>
                    <input
                        name="startDate"
                        type="text"
                        defaultValue={item.startDate ?? ""}
                        placeholder="2025-01 or Jan 2025"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>End Date</label>
                    <input
                        name="endDate"
                        type="text"
                        defaultValue={item.endDate ?? ""}
                        placeholder="2026-06 or Present"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Period Label</label>
                    <input
                        name="period"
                        type="text"
                        defaultValue={item.period}
                        placeholder="Jan 2025 – Present"
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Summary</label>
                <textarea
                    name="summary"
                    rows={2}
                    defaultValue={item.summary ?? ""}
                    className={inputClass}
                />
            </div>

            <div>
                <label className={labelClass}>Responsibilities (one per line)</label>
                <textarea
                    name="responsibilities"
                    rows={2}
                    defaultValue={item.responsibilities.join("\n")}
                    className={inputClass}
                />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <LinkedItemsPicker
                    label="Linked Projects"
                    fieldName="linkedProjectIds"
                    options={projectOptions}
                    initialSelectedIds={initialProjectIds}
                    emptyText="No projects available to link."
                />
                <LinkedItemsPicker
                    label="Linked Research"
                    fieldName="linkedResearchIds"
                    options={researchOptions}
                    initialSelectedIds={initialResearchIds}
                    emptyText="No research items available to link."
                />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                <div>
                    <label htmlFor={`edit-exp-doc-${item.id}`} className={labelClass}>
                        Document URL
                    </label>
                    <input
                        id={`edit-exp-doc-${item.id}`}
                        name="docUrl"
                        type="url"
                        defaultValue={item.docUrl ?? ""}
                        className={inputClass}
                    />
                    <UploadThingButton
                        endpoint="documentUploader"
                        targetInputId={`edit-exp-doc-${item.id}`}
                        label="Upload document"
                    />
                </div>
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

            <div>
                <label className={labelClass}>Additional Documents (one URL per line)</label>
                <textarea
                    name="additionalDocsText"
                    rows={2}
                    defaultValue={
                        Array.isArray(item.additionalDocs)
                            ? item.additionalDocs.join("\n")
                            : ""
                    }
                    placeholder={"https://utfs.io/...\nhttps://..."}
                    className={inputClass}
                />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-4 text-xs text-ink">
                    <label className="inline-flex items-center gap-1.5">
                        <input
                            name="isCurrent"
                            type="checkbox"
                            defaultChecked={item.isCurrent}
                            className="h-4 w-4 rounded border-line accent-amber-400"
                        />
                        <span>Current role</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                        <input
                            name="published"
                            type="checkbox"
                            defaultChecked={item.published}
                            className="h-4 w-4 rounded border-line accent-amber-400"
                        />
                        <span>Published</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                        <input
                            name="featured"
                            type="checkbox"
                            defaultChecked={item.featured}
                            className="h-4 w-4 rounded border-line accent-amber-400"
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
                        className="rounded-lg bg-amber-400 px-3.5 py-1.5 font-display text-xs font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-60"
                    >
                        {isPending ? "Saving..." : "Save Role"}
                    </button>
                </div>
            </div>
        </form>
    );
}