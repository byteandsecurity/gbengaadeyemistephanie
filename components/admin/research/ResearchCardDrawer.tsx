"use client";

import { useActionState, useState } from "react";
import {
    createResearchItem,
    setResearchCardState,
    setResearchItemState,
    updateResearchCard,
    type ResearchActionResult,
} from "@/app/admin/research/actions";
import { AdditionalDocsField } from "@/components/admin/research/AdditionalDocsField";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import { EditResearchItemForm } from "./EditResearchItemForm";
import {
    inputClass,
    labelClass,
    type ResearchCardRecord,
    type ResearchItemRecord,
} from "./types";

interface ResearchCardDrawerProps {
    card: ResearchCardRecord;
    cardItems: ResearchItemRecord[];
    availableCards: ResearchCardRecord[];
    onClose: () => void;
}

export function ResearchCardDrawer({
                                       card,
                                       cardItems,
                                       availableCards,
                                       onClose,
                                   }: ResearchCardDrawerProps) {
    const [state, formAction, isPending] = useActionState<
        ResearchActionResult | null,
        FormData
    >(updateResearchCard.bind(null, card.id), null);

    const [itemState, itemFormAction, isCreatingItem] = useActionState<
        ResearchActionResult | null,
        FormData
    >(createResearchItem.bind(null, card.id), null);

    const [editingItemId, setEditingItemId] = useState<string | null>(null);

    return (
        <div className="space-y-6 rounded-2xl border border-purple-400/40 bg-surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
          <span className="inline-flex rounded-full bg-purple-500/15 px-2.5 py-0.5 font-display text-xs font-semibold text-purple-300">
            Card Details &bull; {card.lifecycleState}
          </span>
                    <h2 className="mt-1.5 text-2xl font-bold text-ink">{card.name}</h2>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-line bg-paper px-3.5 py-2 font-display text-xs font-semibold text-ink hover:border-purple-300"
                >
                    &larr; Back to Cards
                </button>
            </div>

            {/* Edit Parent Card */}
            <form
                action={formAction}
                className="space-y-4 rounded-xl border border-line bg-paper/60 p-4 sm:p-5"
            >
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-purple-300">
                    Edit Research Card
                </h3>

                {state ? (
                    <StatusBanner
                        message={state.message}
                        nonce={state.nonce}
                        variant={state.ok ? "success" : "error"}
                    />
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelClass}>Card Name *</label>
                        <input
                            name="name"
                            type="text"
                            required
                            defaultValue={card.name}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Track</label>
                        <select
                            key={`res-card-track-${card.id}-${card.track ?? "both"}`}
                            name="track"
                            defaultValue={card.track ?? "both"}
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
                            defaultValue={card.context ?? ""}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Category</label>
                        <input
                            name="category"
                            type="text"
                            defaultValue={card.category ?? ""}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Region</label>
                        <input
                            name="region"
                            type="text"
                            defaultValue={card.region ?? ""}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                        name="description"
                        rows={3}
                        defaultValue={card.description}
                        className={inputClass}
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelClass}>Link URL</label>
                        <input
                            name="url"
                            type="url"
                            defaultValue={card.url ?? ""}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Tags (one per line)</label>
                        <textarea
                            name="tags"
                            rows={2}
                            defaultValue={card.tags.join("\n")}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <label className="inline-flex items-center gap-2 text-sm text-ink">
                        <input
                            name="featured"
                            type="checkbox"
                            defaultChecked={card.featured}
                            className="h-4 w-4 rounded border-line accent-purple-400"
                        />
                        <span>Featured</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="submit"
                            disabled={isPending}
                            className="rounded-xl bg-purple-400 px-4 py-2 font-display text-xs font-semibold text-zinc-950 hover:bg-purple-300 disabled:opacity-60"
                        >
                            {isPending ? "Saving..." : "Save Card"}
                        </button>
                        {card.lifecycleState !== "deleted" ? (
                            <button
                                type="button"
                                onClick={async () => {
                                    await setResearchCardState(card.id, "deleted");
                                    onClose();
                                }}
                                className="rounded-xl border border-danger/40 bg-danger-soft px-3.5 py-2 font-display text-xs font-semibold text-danger hover:bg-danger hover:text-white"
                            >
                                Move Card to Trash
                            </button>
                        ) : null}
                    </div>
                </div>
            </form>

            {/* Nested Research Entries */}
            <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-ink">
                    Research Entries in {card.name} ({cardItems.length})
                </h3>

                {cardItems.length === 0 ? (
                    <p className="rounded-xl border border-line bg-paper/50 px-4 py-5 text-sm text-muted">
                        No research entries inside this card yet. Add one below.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {cardItems.map((item) => {
                            const isEditing = editingItemId === item.id;
                            return (
                                <div
                                    key={item.id}
                                    className="space-y-3 rounded-xl border border-line bg-paper/70 p-4"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h4 className="font-display text-base font-bold text-ink">
                                                    {item.title}
                                                </h4>
                                                <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-display text-[11px] font-semibold text-muted">
                          {item.lifecycleState}
                        </span>
                                                {item.year ? (
                                                    <span className="text-xs text-muted">{item.year}</span>
                                                ) : null}
                                                {item.tag ? (
                                                    <span className="rounded-full bg-purple-500/15 px-2 py-0.5 font-display text-[11px] font-medium text-purple-300">
                            {item.tag}
                          </span>
                                                ) : null}
                                            </div>
                                            <p className="mt-1 line-clamp-2 text-sm text-muted">
                                                {item.summary}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setEditingItemId(isEditing ? null : item.id)}
                                                className="rounded-lg border border-line bg-surface px-3 py-1.5 font-display text-xs font-medium text-ink hover:border-purple-300"
                                            >
                                                {isEditing ? "Cancel" : "Edit"}
                                            </button>
                                            {item.lifecycleState !== "deleted" ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setResearchItemState(item.id, "deleted")}
                                                    className="rounded-lg border border-danger/35 bg-danger-soft px-3 py-1.5 font-display text-xs font-medium text-danger hover:bg-danger hover:text-white"
                                                >
                                                    Delete
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setResearchItemState(item.id, "live")}
                                                    className="rounded-lg border border-emerald/35 bg-emerald-soft px-3 py-1.5 font-display text-xs font-medium text-emerald-light"
                                                >
                                                    Restore
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {isEditing ? (
                                        <EditResearchItemForm
                                            item={item}
                                            availableCards={availableCards}
                                            onClose={() => setEditingItemId(null)}
                                        />
                                    ) : null}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Create New Research Entry */}
                <form
                    action={itemFormAction}
                    className="space-y-4 rounded-xl border border-line bg-paper/60 p-4 sm:p-5"
                >
                    <h4 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-light">
                        Add Research Entry
                    </h4>

                    {itemState ? (
                        <StatusBanner
                            message={itemState.message}
                            nonce={itemState.nonce}
                            variant={itemState.ok ? "success" : "error"}
                        />
                    ) : null}

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Title *</label>
                            <input
                                name="title"
                                type="text"
                                required
                                placeholder="e.g., Automated Intrusion Detection in Cloud Environments"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Year</label>
                            <input
                                name="year"
                                type="text"
                                placeholder="2026"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                            <label className={labelClass}>Context *</label>
                            <input
                                name="context"
                                type="text"
                                required
                                defaultValue={card.context ?? card.name}
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Track</label>
                            <select
                                key={`new-res-track-${card.id}-${card.track ?? "both"}`}
                                name="track"
                                defaultValue={card.track ?? "both"}
                                className={inputClass}
                            >
                                <option value="none">None (General Track)</option>
                                <option value="both">Both (Software &amp; Cybersecurity)</option>
                                <option value="software">Software</option>
                                <option value="cybersecurity">Cybersecurity</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Tag</label>
                            <input
                                name="tag"
                                type="text"
                                placeholder="e.g., Security, AI, Systems"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Summary *</label>
                        <textarea
                            name="summary"
                            rows={3}
                            required
                            placeholder="Concise summary of the research paper, finding, or investigation..."
                            className={inputClass}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor={`new-res-doc-${card.id}`} className={labelClass}>
                                Document / PDF URL
                            </label>
                            <input
                                id={`new-res-doc-${card.id}`}
                                name="docUrl"
                                type="url"
                                placeholder="https://utfs.io/..."
                                className={inputClass}
                            />
                            <UploadThingButton
                                endpoint="documentUploader"
                                targetInputId={`new-res-doc-${card.id}`}
                                label="Upload document"
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Pages / Sections (one per line)</label>
                            <textarea
                                name="pages"
                                rows={2}
                                placeholder={"Abstract\nMethodology\nResults"}
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <AdditionalDocsField idPrefix={`new-res-${card.id}`} />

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
                            <label className={labelClass}>External URL</label>
                            <input
                                name="externalUrl"
                                type="url"
                                placeholder="https://..."
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-5 text-sm text-ink">
                            <label className="inline-flex items-center gap-2">
                                <input
                                    name="published"
                                    type="checkbox"
                                    defaultChecked={card.lifecycleState === "live"}
                                    className="h-4 w-4 rounded border-line accent-purple-400"
                                />
                                <span>Published</span>
                            </label>
                            <label className="inline-flex items-center gap-2">
                                <input
                                    name="featured"
                                    type="checkbox"
                                    className="h-4 w-4 rounded border-line accent-purple-400"
                                />
                                <span>Featured</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={isCreatingItem}
                            className="w-full rounded-xl bg-emerald px-4 py-2 font-display text-xs font-semibold text-zinc-950 hover:bg-emerald-light disabled:opacity-60 sm:w-auto"
                        >
                            {isCreatingItem ? "Adding..." : "Add Research Entry"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}