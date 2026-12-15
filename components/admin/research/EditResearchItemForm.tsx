"use client";

import { useActionState, useState } from "react";
import {
    moveResearchItemToCard,
    updateResearchItem,
    type ResearchActionResult,
} from "@/app/admin/research/actions";
import { ParentCardSelect } from "@/components/admin/ParentCardSelect";
import { AdditionalDocsField } from "@/components/admin/research/AdditionalDocsField";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import {
    inputClass,
    labelClass,
    type ResearchCardRecord,
    type ResearchItemRecord,
} from "./types";

interface EditResearchItemFormProps {
    item: ResearchItemRecord;
    availableCards: ResearchCardRecord[];
    onClose: () => void;
}

export function EditResearchItemForm({
                                         item,
                                         availableCards,
                                         onClose,
                                     }: EditResearchItemFormProps) {
    const [state, formAction, isPending] = useActionState<
        ResearchActionResult | null,
        FormData
    >(updateResearchItem.bind(null, item.id), null);

    const [targetCardId, setTargetCardId] = useState<string>(item.cardId ?? "");
    const [isMoving, setIsMoving] = useState(false);

    async function handleCardChange(nextCardId: string) {
        setTargetCardId(nextCardId);
        if (!nextCardId || nextCardId === item.cardId) return;

        setIsMoving(true);
        try {
            await moveResearchItemToCard(item.id, nextCardId, false);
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
                    id={`move-res-card-${item.id}`}
                    value={targetCardId}
                    onChange={handleCardChange}
                    cards={availableCards}
                    label={isMoving ? "Parent Card (Moving...)" : "Parent Research Card"}
                    selectClassName="mt-1 w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink focus:border-purple-300 focus:outline-none"
                />

                <div>
                    <label className={labelClass}>Track</label>
                    <select
                        key={`res-item-track-${item.id}-${item.track ?? "both"}`}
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
                    <label className={labelClass}>Year</label>
                    <input
                        name="year"
                        type="text"
                        defaultValue={item.year ?? ""}
                        placeholder="2026"
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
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
                    <label className={labelClass}>Context *</label>
                    <input
                        name="context"
                        type="text"
                        required
                        defaultValue={item.context}
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Tag</label>
                <input
                    name="tag"
                    type="text"
                    defaultValue={item.tag ?? ""}
                    placeholder="e.g., Security, AI, Systems"
                    className={inputClass}
                />
            </div>

            <div>
                <label className={labelClass}>Summary *</label>
                <textarea
                    name="summary"
                    rows={3}
                    required
                    defaultValue={item.summary}
                    className={inputClass}
                />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <label htmlFor={`edit-res-doc-${item.id}`} className={labelClass}>
                        Document / PDF URL
                    </label>
                    <input
                        id={`edit-res-doc-${item.id}`}
                        name="docUrl"
                        type="url"
                        defaultValue={item.docUrl ?? ""}
                        className={inputClass}
                    />
                    <UploadThingButton
                        endpoint="documentUploader"
                        targetInputId={`edit-res-doc-${item.id}`}
                        label="Upload document"
                    />
                </div>

                <div>
                    <label className={labelClass}>Pages / Sections (one per line)</label>
                    <textarea
                        name="pages"
                        rows={2}
                        defaultValue={item.pages.join("\n")}
                        placeholder={"Abstract\nMethodology\nResults"}
                        className={inputClass}
                    />
                </div>
            </div>

            <AdditionalDocsField
                idPrefix={`edit-res-${item.id}`}
                initialUrls={Array.isArray(item.additionalDocs) ? item.additionalDocs : []}
            />

            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <label className={labelClass}>Link URL</label>
                    <input
                        name="url"
                        type="url"
                        defaultValue={item.url ?? ""}
                        className={inputClass}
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
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-4 text-xs text-ink">
                    <label className="inline-flex items-center gap-1.5">
                        <input
                            name="published"
                            type="checkbox"
                            defaultChecked={item.published}
                            className="h-4 w-4 rounded border-line accent-purple-400"
                        />
                        <span>Published</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                        <input
                            name="featured"
                            type="checkbox"
                            defaultChecked={item.featured}
                            className="h-4 w-4 rounded border-line accent-purple-400"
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
                        className="rounded-lg bg-purple-400 px-3.5 py-1.5 font-display text-xs font-semibold text-zinc-950 hover:bg-purple-300 disabled:opacity-60"
                    >
                        {isPending ? "Saving..." : "Save Entry"}
                    </button>
                </div>
            </div>
        </form>
    );
}