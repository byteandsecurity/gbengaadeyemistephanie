"use client";

import { useActionState, useState } from "react";
import {
    createCredentialItem,
    setCredentialCardState,
    setCredentialItemState,
    updateCredentialCard,
    type CredentialActionResult,
} from "@/app/admin/credentials/actions";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import { EditCredentialItemForm } from "./EditCredentialItemForm";
import {
    inputClass,
    labelClass,
    type CredentialCardRecord,
    type CredentialItemRecord,
} from "./types";

interface CredentialCardDrawerProps {
    card: CredentialCardRecord;
    cardItems: CredentialItemRecord[];
    availableCards: CredentialCardRecord[];
    onClose: () => void;
}

export function CredentialCardDrawer({
                                         card,
                                         cardItems,
                                         availableCards,
                                         onClose,
                                     }: CredentialCardDrawerProps) {
    const [state, formAction, isPending] = useActionState<
        CredentialActionResult | null,
        FormData
    >(updateCredentialCard.bind(null, card.id), null);

    const [itemState, itemFormAction, isCreatingItem] = useActionState<
        CredentialActionResult | null,
        FormData
    >(createCredentialItem.bind(null, card.id), null);

    const [editingItemId, setEditingItemId] = useState<string | null>(null);

    return (
        <div className="space-y-6 rounded-2xl border border-sky-400/40 bg-surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
          <span className="inline-flex rounded-full bg-sky-500/15 px-2.5 py-0.5 font-display text-xs font-semibold text-sky-300">
            Card Details &bull; {card.lifecycleState}
          </span>
                    <h2 className="mt-1.5 text-2xl font-bold text-ink">{card.name}</h2>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-line bg-paper px-3.5 py-2 font-display text-xs font-semibold text-ink hover:border-sky-300"
                >
                    &larr; Back to Cards
                </button>
            </div>

            {/* Edit Parent Card */}
            <form
                action={formAction}
                className="space-y-4 rounded-xl border border-line bg-paper/60 p-4 sm:p-5"
            >
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-sky-300">
                    Edit Issuer Card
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
                        <label className={labelClass}>Issuer / Card Name *</label>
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
                            key={`cred-card-track-${card.id}-${card.track ?? "both"}`}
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
                        <label className={labelClass}>Context</label>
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
                            className="h-4 w-4 rounded border-line accent-sky-400"
                        />
                        <span>Featured</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="submit"
                            disabled={isPending}
                            className="rounded-xl bg-sky-400 px-4 py-2 font-display text-xs font-semibold text-zinc-950 hover:bg-sky-300 disabled:opacity-60"
                        >
                            {isPending ? "Saving..." : "Save Card"}
                        </button>
                        {card.lifecycleState !== "deleted" ? (
                            <button
                                type="button"
                                onClick={async () => {
                                    await setCredentialCardState(card.id, "deleted");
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

            {/* Nested Credentials inside this Card */}
            <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-ink">
                    Credentials in {card.name} ({cardItems.length})
                </h3>

                {cardItems.length === 0 ? (
                    <p className="rounded-xl border border-line bg-paper/50 px-4 py-5 text-sm text-muted">
                        No credentials inside this card yet. Add one below.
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
                                                {item.issueDate ? (
                                                    <span className="text-xs text-muted">
                            Issued: {item.issueDate}
                          </span>
                                                ) : null}
                                            </div>
                                            {item.description ? (
                                                <p className="mt-1 text-sm text-muted">{item.description}</p>
                                            ) : null}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setEditingItemId(isEditing ? null : item.id)}
                                                className="rounded-lg border border-line bg-surface px-3 py-1.5 font-display text-xs font-medium text-ink hover:border-sky-300"
                                            >
                                                {isEditing ? "Cancel" : "Edit"}
                                            </button>
                                            {item.lifecycleState !== "deleted" ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setCredentialItemState(item.id, "deleted")}
                                                    className="rounded-lg border border-danger/35 bg-danger-soft px-3 py-1.5 font-display text-xs font-medium text-danger hover:bg-danger hover:text-white"
                                                >
                                                    Delete
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setCredentialItemState(item.id, "live")}
                                                    className="rounded-lg border border-emerald/35 bg-emerald-soft px-3 py-1.5 font-display text-xs font-medium text-emerald-light"
                                                >
                                                    Restore
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {isEditing ? (
                                        <EditCredentialItemForm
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

                {/* Create New Credential inside this Card */}
                <form
                    action={itemFormAction}
                    className="space-y-4 rounded-xl border border-line bg-paper/60 p-4 sm:p-5"
                >
                    <h4 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-light">
                        Add Credential / Certificate
                    </h4>

                    {itemState ? (
                        <StatusBanner
                            message={itemState.message}
                            nonce={itemState.nonce}
                            variant={itemState.ok ? "success" : "error"}
                        />
                    ) : null}

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                            <label className={labelClass}>Title *</label>
                            <input
                                name="title"
                                type="text"
                                required
                                placeholder="e.g., Google Cybersecurity Certificate"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Issuer</label>
                            <input
                                name="issuer"
                                type="text"
                                defaultValue={card.name}
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Track</label>
                            <select
                                key={`new-cred-track-${card.id}-${card.track ?? "both"}`}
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
                            <label className={labelClass}>Issue Date</label>
                            <input
                                name="issueDate"
                                type="text"
                                placeholder="2025-05"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Expiry Date</label>
                            <input
                                name="expiryDate"
                                type="text"
                                placeholder="2028-05"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Credential ID</label>
                            <input
                                name="credentialId"
                                type="text"
                                placeholder="CERT-12345"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Type</label>
                        <input
                            name="credentialType"
                            type="text"
                            placeholder="Certificate, Course, License..."
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Description</label>
                        <textarea name="description" rows={2} className={inputClass} />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor={`new-cred-img-${card.id}`} className={labelClass}>
                                Certificate Image URL
                            </label>
                            <input
                                id={`new-cred-img-${card.id}`}
                                name="imageUrl"
                                type="url"
                                placeholder="https://utfs.io/..."
                                className={inputClass}
                            />
                            <UploadThingButton
                                endpoint="imageUploader"
                                targetInputId={`new-cred-img-${card.id}`}
                                label="Upload image"
                            />
                        </div>

                        <div>
                            <label htmlFor={`new-cred-doc-${card.id}`} className={labelClass}>
                                Certificate Document URL
                            </label>
                            <input
                                id={`new-cred-doc-${card.id}`}
                                name="docUrl"
                                type="url"
                                placeholder="https://utfs.io/..."
                                className={inputClass}
                            />
                            <UploadThingButton
                                endpoint="documentUploader"
                                targetInputId={`new-cred-doc-${card.id}`}
                                label="Upload document"
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Additional Document URLs (one per line)</label>
                        <textarea
                            name="additionalDocsText"
                            rows={2}
                            placeholder={"https://utfs.io/f/transcript-or-syllabus.pdf\nhttps://..."}
                            className={inputClass}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>Verify URL</label>
                            <input
                                name="verifyUrl"
                                type="url"
                                placeholder="https://..."
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Link URL</label>
                            <input
                                name="url"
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
                                    className="h-4 w-4 rounded border-line accent-sky-400"
                                />
                                <span>Published</span>
                            </label>
                            <label className="inline-flex items-center gap-2">
                                <input
                                    name="featured"
                                    type="checkbox"
                                    className="h-4 w-4 rounded border-line accent-sky-400"
                                />
                                <span>Featured</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={isCreatingItem}
                            className="w-full rounded-xl bg-emerald px-4 py-2 font-display text-xs font-semibold text-zinc-950 hover:bg-emerald-light disabled:opacity-60 sm:w-auto"
                        >
                            {isCreatingItem ? "Adding..." : "Add Credential"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}