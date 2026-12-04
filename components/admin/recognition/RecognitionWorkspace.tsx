"use client";

import { useActionState, useMemo, useState } from "react";
import {
    createRecognitionCard,
    createRecognitionItem,
    moveRecognitionItemToCard,
    permanentlyDeleteRecognitionCard,
    permanentlyDeleteRecognitionItem,
    setRecognitionCardState,
    setRecognitionItemState,
    updateRecognitionCard,
    updateRecognitionItem,
    type RecognitionActionResult,
} from "@/app/admin/recognition/actions";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { UploadThingButton } from "@/components/admin/UploadThingButton";

export interface RecognitionCardRecord {
    id: string;
    name: string;
    slug: string;
    category: string | null;
    context: string | null;
    region: string | null;
    description: string;
    tags: string[];
    docUrl: string | null;
    url: string | null;
    featured: boolean;
    lifecycleState: string;
    deletedAt: Date | string | null;
    position: number;
    published: boolean;
    createdAt: Date | string;
    updatedAt: Date | string;
}

export interface RecognitionItemRecord {
    id: string;
    cardId: string | null;
    lastCardName: string | null;
    title: string;
    issuer: string | null;
    year: string | null;
    recognitionType: string | null;
    description: string | null;
    imageUrl: string | null;
    url: string | null;
    docUrl: string | null;
    externalUrl: string | null;
    featured: boolean;
    lifecycleState: string;
    deletedAt: Date | string | null;
    position: number;
    published: boolean;
    createdAt: Date | string;
    updatedAt: Date | string;
}

interface RecognitionWorkspaceProps {
    cards: RecognitionCardRecord[];
    items: RecognitionItemRecord[];
}

type MainTab = "live" | "archive" | "delete";
type DeleteSubTab = "cards" | "items";
type SearchScope = "general" | "specific";
type SortOrder = "oldest" | "newest" | "edited";

const inputClass =
    "mt-1 w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-amber-300 focus:outline-none";

const labelClass =
    "block font-display text-xs font-semibold uppercase tracking-wider text-muted";

function toTime(value: Date | string | null | undefined): number {
    if (!value) return 0;
    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
}

function CreateCardForm({
                            targetState,
                            onDone,
                        }: {
    targetState: "live" | "archive";
    onDone?: () => void;
}) {
    const action = createRecognitionCard.bind(null, targetState);
    const [state, formAction, isPending] = useActionState<
        RecognitionActionResult | null,
        FormData
    >(action, null);

    return (
        <form
            action={async (fd) => {
                formAction(fd);
                if (onDone) onDone();
            }}
            className="space-y-4 rounded-2xl border border-amber-400/30 bg-paper/70 p-4 sm:p-6"
        >
            <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-ink">
                    New Recognition Card ({targetState === "live" ? "Live" : "Archive"})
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
                    <label className={labelClass}>Organization / Card Name *</label>
                    <input
                        name="name"
                        type="text"
                        required
                        placeholder="e.g., National Merit / Hackathon / Fellowship"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Context / Year</label>
                    <input
                        name="context"
                        type="text"
                        placeholder="e.g., 2025 or Global Track"
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className={labelClass}>Category</label>
                    <input
                        name="category"
                        type="text"
                        placeholder="e.g., Award, Honor, Mention"
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Region</label>
                    <input
                        name="region"
                        type="text"
                        placeholder="e.g., West Africa / Global"
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className={labelClass}>Description</label>
                <textarea
                    name="description"
                    rows={3}
                    placeholder="Brief overview of this recognition group or organization..."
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
                        placeholder={"Leadership\nSecurity"}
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
                    {isPending ? "Creating..." : `Create in ${targetState === "live" ? "Live" : "Archive"}`}
                </button>
            </div>
        </form>
    );
}

function CardDetailDrawer({
                              card,
                              cardItems,
                              onClose,
                          }: {
    card: RecognitionCardRecord;
    cardItems: RecognitionItemRecord[];
    onClose: () => void;
}) {
    const [state, formAction, isPending] = useActionState<
        RecognitionActionResult | null,
        FormData
    >(updateRecognitionCard.bind(null, card.id), null);

    const [itemState, itemFormAction, isCreatingItem] = useActionState<
        RecognitionActionResult | null,
        FormData
    >(createRecognitionItem.bind(null, card.id), null);

    const [editingItemId, setEditingItemId] = useState<string | null>(null);

    return (
        <div className="space-y-6 rounded-2xl border border-amber-400/40 bg-surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
          <span className="inline-flex rounded-full bg-amber-500/15 px-2.5 py-0.5 font-display text-xs font-semibold text-amber-300">
            Card Details &bull; {card.lifecycleState}
          </span>
                    <h2 className="mt-1.5 text-2xl font-bold text-ink">{card.name}</h2>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-line bg-paper px-3.5 py-2 font-display text-xs font-semibold text-ink hover:border-amber-300"
                >
                    &larr; Back to Cards
                </button>
            </div>

            {/* Edit Parent Card Form */}
            <form action={formAction} className="space-y-4 rounded-xl border border-line bg-paper/60 p-4 sm:p-5">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-amber-300">
                    Edit Organization Card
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
                        <label className={labelClass}>Context</label>
                        <input
                            name="context"
                            type="text"
                            defaultValue={card.context ?? ""}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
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
                            className="h-4 w-4 rounded border-line accent-amber-400"
                        />
                        <span>Featured</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="submit"
                            disabled={isPending}
                            className="rounded-xl bg-amber-400 px-4 py-2 font-display text-xs font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-60"
                        >
                            {isPending ? "Saving..." : "Save Card"}
                        </button>
                        {card.lifecycleState !== "deleted" ? (
                            <button
                                type="button"
                                onClick={async () => {
                                    await setRecognitionCardState(card.id, "deleted");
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

            {/* Nested Items inside this Card */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-ink">
                        Recognitions in {card.name} ({cardItems.length})
                    </h3>
                </div>

                {cardItems.length === 0 ? (
                    <p className="rounded-xl border border-line bg-paper/50 px-4 py-5 text-sm text-muted">
                        No recognition entries inside this card yet. Add one below.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {cardItems.map((item) => {
                            const isEditing = editingItemId === item.id;
                            return (
                                <div
                                    key={item.id}
                                    className="rounded-xl border border-line bg-paper/70 p-4 space-y-3"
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
                                            </div>
                                            {item.description ? (
                                                <p className="mt-1 text-sm text-muted">{item.description}</p>
                                            ) : null}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setEditingItemId(isEditing ? null : item.id)}
                                                className="rounded-lg border border-line bg-surface px-3 py-1.5 font-display text-xs font-medium text-ink hover:border-amber-300"
                                            >
                                                {isEditing ? "Cancel" : "Edit"}
                                            </button>
                                            {item.lifecycleState !== "deleted" ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setRecognitionItemState(item.id, "deleted")}
                                                    className="rounded-lg border border-danger/35 bg-danger-soft px-3 py-1.5 font-display text-xs font-medium text-danger hover:bg-danger hover:text-white"
                                                >
                                                    Delete
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setRecognitionItemState(item.id, "live")}
                                                    className="rounded-lg border border-emerald/35 bg-emerald-soft px-3 py-1.5 font-display text-xs font-medium text-emerald-light"
                                                >
                                                    Restore
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {isEditing ? (
                                        <EditRecognitionItemForm
                                            item={item}
                                            onClose={() => setEditingItemId(null)}
                                        />
                                    ) : null}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Create New Item inside this Card */}
                <form
                    action={itemFormAction}
                    className="space-y-4 rounded-xl border border-line bg-paper/60 p-4 sm:p-5"
                >
                    <h4 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-light">
                        Add Recognition Entry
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
                                placeholder="e.g., Dean's List / Best Security Project"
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

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>Issuer / Organization</label>
                            <input
                                name="issuer"
                                type="text"
                                defaultValue={card.name}
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Recognition Type</label>
                            <input
                                name="recognitionType"
                                type="text"
                                placeholder="Award, Grant, Honor..."
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Description</label>
                        <textarea
                            name="description"
                            rows={2}
                            className={inputClass}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor={`new-rec-img-${card.id}`} className={labelClass}>
                                Image URL
                            </label>
                            <input
                                id={`new-rec-img-${card.id}`}
                                name="imageUrl"
                                type="url"
                                placeholder="https://utfs.io/..."
                                className={inputClass}
                            />
                            <UploadThingButton
                                endpoint="imageUploader"
                                targetInputId={`new-rec-img-${card.id}`}
                                label="Upload image"
                            />
                        </div>

                        <div>
                            <label htmlFor={`new-rec-doc-${card.id}`} className={labelClass}>
                                Document URL
                            </label>
                            <input
                                id={`new-rec-doc-${card.id}`}
                                name="docUrl"
                                type="url"
                                placeholder="https://utfs.io/..."
                                className={inputClass}
                            />
                            <UploadThingButton
                                endpoint="documentUploader"
                                targetInputId={`new-rec-doc-${card.id}`}
                                label="Upload document"
                            />
                        </div>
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
                                    className="h-4 w-4 rounded border-line accent-amber-400"
                                />
                                <span>Published</span>
                            </label>
                            <label className="inline-flex items-center gap-2">
                                <input
                                    name="featured"
                                    type="checkbox"
                                    className="h-4 w-4 rounded border-line accent-amber-400"
                                />
                                <span>Featured</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={isCreatingItem}
                            className="w-full rounded-xl bg-emerald px-4 py-2 font-display text-xs font-semibold text-zinc-950 hover:bg-emerald-light disabled:opacity-60 sm:w-auto"
                        >
                            {isCreatingItem ? "Adding..." : "Add Recognition"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function EditRecognitionItemForm({
                                     item,
                                     onClose,
                                 }: {
    item: RecognitionItemRecord;
    onClose: () => void;
}) {
    const [state, formAction, isPending] = useActionState<
        RecognitionActionResult | null,
        FormData
    >(updateRecognitionItem.bind(null, item.id), null);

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
                <div className="sm:col-span-2">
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
                    <label className={labelClass}>Year</label>
                    <input
                        name="year"
                        type="text"
                        defaultValue={item.year ?? ""}
                        className={inputClass}
                    />
                </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <label className={labelClass}>Issuer</label>
                    <input
                        name="issuer"
                        type="text"
                        defaultValue={item.issuer ?? ""}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Type</label>
                    <input
                        name="recognitionType"
                        type="text"
                        defaultValue={item.recognitionType ?? ""}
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
                    <label htmlFor={`edit-rec-img-${item.id}`} className={labelClass}>
                        Image URL
                    </label>
                    <input
                        id={`edit-rec-img-${item.id}`}
                        name="imageUrl"
                        type="url"
                        defaultValue={item.imageUrl ?? ""}
                        className={inputClass}
                    />
                    <UploadThingButton
                        endpoint="imageUploader"
                        targetInputId={`edit-rec-img-${item.id}`}
                        label="Upload image"
                    />
                </div>
                <div>
                    <label htmlFor={`edit-rec-doc-${item.id}`} className={labelClass}>
                        Document URL
                    </label>
                    <input
                        id={`edit-rec-doc-${item.id}`}
                        name="docUrl"
                        type="url"
                        defaultValue={item.docUrl ?? ""}
                        className={inputClass}
                    />
                    <UploadThingButton
                        endpoint="documentUploader"
                        targetInputId={`edit-rec-doc-${item.id}`}
                        label="Upload document"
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
                        disabled={isPending}
                        className="rounded-lg bg-amber-400 px-3.5 py-1.5 font-display text-xs font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-60"
                    >
                        {isPending ? "Saving..." : "Save Entry"}
                    </button>
                </div>
            </div>
        </form>
    );
}

export function RecognitionWorkspace({ cards, items }: RecognitionWorkspaceProps) {
    const [activeTab, setActiveTab] = useState<MainTab>("live");
    const [deleteSubTab, setDeleteSubTab] = useState<DeleteSubTab>("cards");
    const [searchQuery, setSearchQuery] = useState("");
    const [searchScope, setSearchScope] = useState<SearchScope>("general");
    const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
    const [pageSize, setPageSize] = useState<8 | 12 | 16>(12);
    const [page, setPage] = useState(1);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
    const [moveTargetByItem, setMoveTargetByItem] = useState<Record<string, string>>({});

    const cardById = useMemo(() => {
        const map = new Map<string, RecognitionCardRecord>();
        for (const c of cards) map.set(c.id, c);
        return map;
    }, [cards]);

    const itemsByCardId = useMemo(() => {
        const map = new Map<string, RecognitionItemRecord[]>();
        for (const item of items) {
            if (!item.cardId) continue;
            const list = map.get(item.cardId) ?? [];
            list.push(item);
            map.set(item.cardId, list);
        }
        return map;
    }, [items]);

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matchesCard = (card: RecognitionCardRecord): boolean => {
        if (!normalizedQuery) return true;
        const cardHaystack = [
            card.name,
            card.context ?? "",
            card.category ?? "",
            card.region ?? "",
            card.description,
            card.tags.join(" "),
        ]
            .join(" ")
            .toLowerCase();

        if (cardHaystack.includes(normalizedQuery)) return true;
        if (searchScope === "specific") {
            const children = itemsByCardId.get(card.id) ?? [];
            return children.some((it) =>
                [it.title, it.issuer ?? "", it.year ?? "", it.description ?? ""]
                    .join(" ")
                    .toLowerCase()
                    .includes(normalizedQuery),
            );
        }
        return false;
    };

    const sortCards = (list: RecognitionCardRecord[]) => {
        const copy = [...list];
        if (sortOrder === "oldest") {
            copy.sort((a, b) => toTime(a.createdAt) - toTime(b.createdAt) || a.position - b.position);
        } else if (sortOrder === "edited") {
            copy.sort((a, b) => toTime(b.updatedAt) - toTime(a.updatedAt));
        } else {
            copy.sort((a, b) => toTime(b.createdAt) - toTime(a.createdAt));
        }
        return copy;
    };

    const tabCards = useMemo(() => {
        const stateFilter = activeTab === "live" ? "live" : activeTab === "archive" ? "archive" : "deleted";
        return sortCards(cards.filter((c) => c.lifecycleState === stateFilter && matchesCard(c)));
    }, [cards, activeTab, normalizedQuery, searchScope, sortOrder, itemsByCardId]);

    const deletedItems = useMemo(() => {
        return items
            .filter((it) => it.lifecycleState === "deleted")
            .filter((it) => {
                if (!normalizedQuery) return true;
                const parentName = it.cardId ? cardById.get(it.cardId)?.name ?? "" : "";
                return [
                    it.title,
                    it.issuer ?? "",
                    it.year ?? "",
                    it.description ?? "",
                    it.lastCardName ?? "",
                    parentName,
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(normalizedQuery);
            });
    }, [items, normalizedQuery, cardById]);

    const totalPages = Math.max(1, Math.ceil(tabCards.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pagedCards = tabCards.slice((safePage - 1) * pageSize, safePage * pageSize);

    const selectedCard = selectedCardId ? cardById.get(selectedCardId) ?? null : null;
    const availableTargetCards = cards.filter((c) => c.lifecycleState !== "deleted");

    if (selectedCard) {
        return (
            <CardDetailDrawer
                card={selectedCard}
                cardItems={itemsByCardId.get(selectedCard.id) ?? []}
                onClose={() => setSelectedCardId(null)}
            />
        );
    }

    return (
        <div className="space-y-6">
            {/* Main Lifecycle Tabs + Create Button */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Recognition lifecycle tabs">
                    {(
                        [
                            { id: "live", label: "Live" },
                            { id: "archive", label: "Archive" },
                            { id: "delete", label: "Delete" },
                        ] as const
                    ).map((tab) => {
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    setShowCreateForm(false);
                                    setPage(1);
                                }}
                                className={`rounded-xl px-4 py-2 font-display text-sm font-semibold transition-colors ${
                                    active
                                        ? "bg-amber-400 text-zinc-950"
                                        : "border border-line bg-paper text-muted hover:text-ink"
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {activeTab === "live" || activeTab === "archive" ? (
                    <button
                        type="button"
                        onClick={() => setShowCreateForm((prev) => !prev)}
                        className="w-full rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2 font-display text-sm font-semibold text-amber-300 transition hover:bg-amber-500/25 sm:w-auto"
                    >
                        {showCreateForm ? "Hide Form" : `+ Create ${activeTab === "live" ? "Live" : "Archived"} Card`}
                    </button>
                ) : null}
            </div>

            {/* Create Card Drawer (Live or Archive) */}
            {showCreateForm && (activeTab === "live" || activeTab === "archive") ? (
                <CreateCardForm
                    targetState={activeTab}
                    onDone={() => setShowCreateForm(false)}
                />
            ) : null}

            {/* Search, Scope, Sort & Page Size Toolbar */}
            <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2 lg:col-span-2">
                    <label className="sr-only" htmlFor="rec-search">
                        Search recognition
                    </label>
                    <input
                        id="rec-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder={
                            searchScope === "general"
                                ? "Search organization cards..."
                                : "Search cards and nested recognitions..."
                        }
                        className="w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-amber-300 focus:outline-none"
                    />
                </div>

                <div>
                    <label className="sr-only" htmlFor="rec-scope">
                        Search scope
                    </label>
                    <select
                        id="rec-scope"
                        value={searchScope}
                        onChange={(e) => {
                            setSearchScope(e.target.value as SearchScope);
                            setPage(1);
                        }}
                        className="w-full rounded-xl border border-line bg-paper px-3 py-2 font-display text-sm text-ink focus:border-amber-300 focus:outline-none"
                    >
                        <option value="general">Scope: General (Cards)</option>
                        <option value="specific">Scope: Specific (Cards + Items)</option>
                    </select>
                </div>

                <div className="flex items-center gap-2">
                    <select
                        aria-label="Sort order"
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                        className="w-full rounded-xl border border-line bg-paper px-3 py-2 font-display text-sm text-ink focus:border-amber-300 focus:outline-none"
                    >
                        <option value="newest">Newest to Oldest</option>
                        <option value="oldest">Oldest to Newest</option>
                        <option value="edited">Recently Edited</option>
                    </select>

                    <select
                        aria-label="Items per page"
                        value={pageSize}
                        onChange={(e) => {
                            setPageSize(Number(e.target.value) as 8 | 12 | 16);
                            setPage(1);
                        }}
                        className="rounded-xl border border-line bg-paper px-2.5 py-2 font-display text-sm text-ink focus:border-amber-300 focus:outline-none"
                    >
                        <option value={8}>8</option>
                        <option value={12}>12</option>
                        <option value={16}>16</option>
                    </select>
                </div>
            </div>

            {/* Delete Tab: 2 Sub-Tabs (Cards vs Specific Items) */}
            {activeTab === "delete" ? (
                <div className="space-y-5">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setDeleteSubTab("cards")}
                            className={`rounded-xl px-4 py-2 font-display text-xs font-semibold transition ${
                                deleteSubTab === "cards"
                                    ? "border border-amber-400/50 bg-amber-500/20 text-amber-300"
                                    : "border border-line bg-surface text-muted hover:text-ink"
                            }`}
                        >
                            Cards ({cards.filter((c) => c.lifecycleState === "deleted").length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setDeleteSubTab("items")}
                            className={`rounded-xl px-4 py-2 font-display text-xs font-semibold transition ${
                                deleteSubTab === "items"
                                    ? "border border-amber-400/50 bg-amber-500/20 text-amber-300"
                                    : "border border-line bg-surface text-muted hover:text-ink"
                            }`}
                        >
                            Specific Items ({deletedItems.length})
                        </button>
                    </div>

                    {deleteSubTab === "items" ? (
                        deletedItems.length === 0 ? (
                            <p className="rounded-2xl border border-line bg-surface px-5 py-8 text-center text-sm text-muted">
                                No deleted recognition items in trash.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {deletedItems.map((item) => {
                                    const parent = item.cardId ? cardById.get(item.cardId) : undefined;
                                    const parentState = parent ? parent.lifecycleState : "orphaned";

                                    const badgeInfo =
                                        parentState === "live"
                                            ? {
                                                label: `Parent: ${parent?.name ?? "Card"} (Live)`,
                                                cls: "border-emerald/40 bg-emerald-soft text-emerald-light",
                                            }
                                            : parentState === "archive"
                                                ? {
                                                    label: `Parent: ${parent?.name ?? "Card"} (Archived)`,
                                                    cls: "border-zinc-500/40 bg-zinc-500/20 text-zinc-300",
                                                }
                                                : parentState === "deleted"
                                                    ? {
                                                        label: `Parent: ${parent?.name ?? "Card"} (In Delete)`,
                                                        cls: "border-danger/40 bg-danger-soft text-danger",
                                                    }
                                                    : {
                                                        label: `Orphaned (${item.lastCardName ?? "Parent Deleted"})`,
                                                        cls: "border-zinc-700 bg-zinc-950 text-zinc-200",
                                                    };

                                    const chosenTarget =
                                        moveTargetByItem[item.id] ?? availableTargetCards[0]?.id ?? "";

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4"
                                        >
                                            <div className="space-y-1.5">
                                                <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold text-ink">
                            {item.title}
                          </span>
                                                    <span
                                                        className={`inline-flex rounded-full border px-2.5 py-0.5 font-display text-xs font-semibold ${badgeInfo.cls}`}
                                                    >
                            {badgeInfo.label}
                          </span>
                                                </div>
                                                {item.description ? (
                                                    <p className="text-sm text-muted">{item.description}</p>
                                                ) : null}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                {parent && parent.lifecycleState !== "deleted" ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setRecognitionItemState(item.id, "live")}
                                                        className="rounded-xl border border-emerald/40 bg-emerald-soft px-3.5 py-2 font-display text-xs font-semibold text-emerald-light hover:bg-emerald hover:text-zinc-950"
                                                    >
                                                        Restore Item
                                                    </button>
                                                ) : null}

                                                {availableTargetCards.length > 0 ? (
                                                    <div className="flex items-center gap-1.5">
                                                        <select
                                                            aria-label="Target card"
                                                            value={chosenTarget}
                                                            onChange={(e) =>
                                                                setMoveTargetByItem((prev) => ({
                                                                    ...prev,
                                                                    [item.id]: e.target.value,
                                                                }))
                                                            }
                                                            className="rounded-xl border border-line bg-paper px-2.5 py-2 text-xs text-ink"
                                                        >
                                                            {availableTargetCards.map((c) => (
                                                                <option key={c.id} value={c.id}>
                                                                    {c.name} ({c.lifecycleState})
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                chosenTarget &&
                                                                moveRecognitionItemToCard(item.id, chosenTarget, true)
                                                            }
                                                            className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-2 font-display text-xs font-semibold text-amber-300 hover:bg-amber-400 hover:text-zinc-950"
                                                        >
                                                            Move
                                                        </button>
                                                    </div>
                                                ) : null}

                                                <button
                                                    type="button"
                                                    onClick={() => permanentlyDeleteRecognitionItem(item.id)}
                                                    className="rounded-xl border border-danger/40 bg-danger-soft px-3.5 py-2 font-display text-xs font-semibold text-danger hover:bg-danger hover:text-white"
                                                >
                                                    Permanently Delete
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )
                    ) : null}
                </div>
            ) : null}

            {/* Cards Grid (Shown for Live, Archive, and Delete > Cards) */}
            {activeTab !== "delete" || deleteSubTab === "cards" ? (
                pagedCards.length === 0 ? (
                    <p className="rounded-2xl border border-line bg-surface px-5 py-8 text-center text-sm text-muted">
                        No recognition cards match your current filter.
                    </p>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {pagedCards.map((card) => {
                            const childCount = (itemsByCardId.get(card.id) ?? []).filter(
                                (i) => i.lifecycleState !== "deleted",
                            ).length;

                            return (
                                <article
                                    key={card.id}
                                    className="flex flex-col justify-between rounded-2xl border border-amber-400/30 bg-surface p-5 transition-all hover:border-amber-300"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex rounded-full bg-amber-500/15 px-2.5 py-0.5 font-display text-xs font-semibold text-amber-300">
                        {card.category ?? "Recognition"}
                      </span>
                                            <span className="font-display text-xs font-medium text-muted">
                        {childCount} {childCount === 1 ? "entry" : "entries"}
                      </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedCardId(card.id)}
                                            className="mt-3 block text-left font-display text-xl font-bold text-ink hover:text-amber-300"
                                        >
                                            {card.name}
                                        </button>

                                        {card.context ? (
                                            <p className="mt-1 text-xs font-medium text-amber-300/90">
                                                {card.context}
                                            </p>
                                        ) : null}

                                        {card.description ? (
                                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                                                {card.description}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3.5">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedCardId(card.id)}
                                            className="rounded-lg border border-line bg-paper px-3 py-1.5 font-display text-xs font-semibold text-ink hover:border-amber-300 hover:text-amber-300"
                                        >
                                            Open / Edit
                                        </button>

                                        {activeTab === "live" ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setRecognitionCardState(card.id, "archive")}
                                                    className="rounded-lg border border-line bg-paper px-3 py-1.5 font-display text-xs font-medium text-muted hover:text-ink"
                                                >
                                                    Archive
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setRecognitionCardState(card.id, "deleted")}
                                                    className="rounded-lg border border-danger/35 bg-danger-soft px-3 py-1.5 font-display text-xs font-medium text-danger hover:bg-danger hover:text-white"
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        ) : null}

                                        {activeTab === "archive" ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setRecognitionCardState(card.id, "live")}
                                                    className="rounded-lg border border-emerald/40 bg-emerald-soft px-3 py-1.5 font-display text-xs font-semibold text-emerald-light"
                                                >
                                                    Move to Live
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setRecognitionCardState(card.id, "deleted")}
                                                    className="rounded-lg border border-danger/35 bg-danger-soft px-3 py-1.5 font-display text-xs font-medium text-danger hover:bg-danger hover:text-white"
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        ) : null}

                                        {activeTab === "delete" ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setRecognitionCardState(card.id, "live")}
                                                    className="rounded-lg border border-emerald/40 bg-emerald-soft px-3 py-1.5 font-display text-xs font-semibold text-emerald-light"
                                                >
                                                    Restore Live
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setRecognitionCardState(card.id, "archive")}
                                                    className="rounded-lg border border-line bg-paper px-3 py-1.5 font-display text-xs font-medium text-muted hover:text-ink"
                                                >
                                                    Restore Archive
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => permanentlyDeleteRecognitionCard(card.id)}
                                                    className="rounded-lg border border-danger/40 bg-danger-soft px-3 py-1.5 font-display text-xs font-semibold text-danger hover:bg-danger hover:text-white"
                                                >
                                                    Purge
                                                </button>
                                            </>
                                        ) : null}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )
            ) : null}

            {/* Pagination Controls */}
            {(activeTab !== "delete" || deleteSubTab === "cards") && totalPages > 1 ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 font-display text-xs">
          <span className="text-muted">
            Page {safePage} of {totalPages} ({tabCards.length} total)
          </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="rounded-lg border border-line bg-paper px-3 py-1.5 font-semibold text-ink disabled:opacity-40"
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            className="rounded-lg border border-line bg-paper px-3 py-1.5 font-semibold text-ink disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}