"use client";

import { useMemo, useState } from "react";
import {
    permanentlyDeleteLabCard,
    setLabCardState,
} from "@/app/admin/lab-projects/actions";
import { CreateLabCardForm } from "./CreateLabCardForm";
import { LabCardDrawer } from "./LabCardDrawer";
import { TrashLabItemsPanel } from "./TrashLabItemsPanel";
import {
    toTime,
    type DeleteSubTab,
    type LabCardRecord,
    type LabItemRecord,
    type MainTab,
    type SearchScope,
    type SortOrder,
} from "./types";

interface LabProjectsWorkspaceProps {
    cards: LabCardRecord[];
    items: LabItemRecord[];
}

export function LabProjectsWorkspace({ cards, items }: LabProjectsWorkspaceProps) {
    const [activeTab, setActiveTab] = useState<MainTab>("live");
    const [deleteSubTab, setDeleteSubTab] = useState<DeleteSubTab>("cards");
    const [searchQuery, setSearchQuery] = useState("");
    const [searchScope, setSearchScope] = useState<SearchScope>("general");
    const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
    const [pageSize, setPageSize] = useState<8 | 12 | 16>(12);
    const [page, setPage] = useState(1);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

    const cardById = useMemo(() => {
        const map = new Map<string, LabCardRecord>();
        for (const c of cards) map.set(c.id, c);
        return map;
    }, [cards]);

    const itemsByCardId = useMemo(() => {
        const map = new Map<string, LabItemRecord[]>();
        for (const item of items) {
            if (!item.cardId) continue;
            const list = map.get(item.cardId) ?? [];
            list.push(item);
            map.set(item.cardId, list);
        }

        for (const [, list] of map) {
            list.sort(
                (a, b) =>
                    a.projectNumber - b.projectNumber ||
                    a.title.localeCompare(b.title),
            );
        }

        return map;
    }, [items]);

    const tabCounts = useMemo(() => {
        const liveCards = cards.filter((c) => c.lifecycleState === "live").length;
        const archiveCards = cards.filter((c) => c.lifecycleState === "archive").length;
        const deletedCards = cards.filter((c) => c.lifecycleState === "deleted").length;
        const deletedItems = items.filter((i) => i.lifecycleState === "deleted").length;

        return {
            live: liveCards,
            archive: archiveCards,
            delete: deletedCards + deletedItems,
            deletedCards,
            deletedItems,
        };
    }, [cards, items]);

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matchesCard = (card: LabCardRecord): boolean => {
        if (!normalizedQuery) return true;
        const cardHaystack = [
            card.name,
            card.track ?? "",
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
                [
                    it.title,
                    it.groupName ?? "",
                    it.track ?? "",
                    it.labType ?? "",
                    it.summary ?? "",
                    it.skills.join(" "),
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(normalizedQuery),
            );
        }
        return false;
    };

    const sortCards = (list: LabCardRecord[]) => {
        const copy = [...list];
        if (sortOrder === "oldest") {
            copy.sort(
                (a, b) => toTime(a.createdAt) - toTime(b.createdAt) || a.position - b.position,
            );
        } else if (sortOrder === "edited") {
            copy.sort((a, b) => toTime(b.updatedAt) - toTime(a.updatedAt));
        } else {
            copy.sort((a, b) => toTime(b.createdAt) - toTime(a.createdAt));
        }
        return copy;
    };

    const tabCards = useMemo(() => {
        const stateFilter =
            activeTab === "live" ? "live" : activeTab === "archive" ? "archive" : "deleted";
        return sortCards(
            cards.filter((c) => c.lifecycleState === stateFilter && matchesCard(c)),
        );
    }, [cards, activeTab, normalizedQuery, searchScope, sortOrder, itemsByCardId]);

    const deletedItems = useMemo(() => {
        return items
            .filter((it) => it.lifecycleState === "deleted")
            .filter((it) => {
                if (!normalizedQuery) return true;
                const parentName = it.cardId ? cardById.get(it.cardId)?.name ?? "" : "";
                return [
                    it.title,
                    it.groupName ?? "",
                    it.track ?? "",
                    it.summary ?? "",
                    it.labType ?? "",
                    it.skills.join(" "),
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
            <LabCardDrawer
                card={selectedCard}
                cardItems={itemsByCardId.get(selectedCard.id) ?? []}
                availableCards={availableTargetCards}
                onClose={() => setSelectedCardId(null)}
            />
        );
    }

    return (
        <div className="space-y-6">
            {/* Main Lifecycle Tabs + Create Button */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4">
                <div
                    className="flex flex-wrap items-center gap-2"
                    role="tablist"
                    aria-label="Lab projects lifecycle tabs"
                >
                    {(
                        [
                            { id: "live", label: "Live", count: tabCounts.live },
                            { id: "archive", label: "Archive", count: tabCounts.archive },
                            { id: "delete", label: "Delete", count: tabCounts.delete },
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
                                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-display text-sm font-semibold transition-colors ${
                                    active
                                        ? "bg-emerald text-zinc-950"
                                        : "border border-line bg-paper text-muted hover:text-ink"
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                                        active
                                            ? "bg-zinc-950/15 text-zinc-950"
                                            : "bg-surface text-ink"
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {activeTab === "live" || activeTab === "archive" ? (
                    <button
                        type="button"
                        onClick={() => setShowCreateForm((prev) => !prev)}
                        className="w-full rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 font-display text-sm font-semibold text-emerald-light transition hover:bg-emerald-500/25 sm:w-auto"
                    >
                        {showCreateForm
                            ? "Hide Form"
                            : `+ Create ${activeTab === "live" ? "Live" : "Archived"} Card`}
                    </button>
                ) : null}
            </div>

            {/* Create Card Form */}
            {showCreateForm && (activeTab === "live" || activeTab === "archive") ? (
                <CreateLabCardForm
                    targetState={activeTab}
                    onDone={() => setShowCreateForm(false)}
                />
            ) : null}

            {/* Search, Scope, Sort & Page Size Toolbar */}
            <div className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2 lg:col-span-2">
                    <label className="sr-only" htmlFor="lab-search">
                        Search lab projects
                    </label>
                    <input
                        id="lab-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder={
                            searchScope === "general"
                                ? "Search lab cards..."
                                : "Search cards, lab projects, and stack..."
                        }
                        className="w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-emerald-300 focus:outline-none"
                    />
                </div>

                <div>
                    <label className="sr-only" htmlFor="lab-scope">
                        Search scope
                    </label>
                    <select
                        id="lab-scope"
                        value={searchScope}
                        onChange={(e) => {
                            setSearchScope(e.target.value as SearchScope);
                            setPage(1);
                        }}
                        className="w-full rounded-xl border border-line bg-paper px-3 py-2 font-display text-sm text-ink focus:border-emerald-300 focus:outline-none"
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
                        className="w-full rounded-xl border border-line bg-paper px-3 py-2 font-display text-sm text-ink focus:border-emerald-300 focus:outline-none"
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
                        className="rounded-xl border border-line bg-paper px-2.5 py-2 font-display text-sm text-ink focus:border-emerald-300 focus:outline-none"
                    >
                        <option value={8}>8</option>
                        <option value={12}>12</option>
                        <option value={16}>16</option>
                    </select>
                </div>
            </div>

            {/* Delete Tab Sub-Tabs */}
            {activeTab === "delete" ? (
                <div className="space-y-5">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setDeleteSubTab("cards")}
                            className={`rounded-xl px-4 py-2 font-display text-xs font-semibold transition ${
                                deleteSubTab === "cards"
                                    ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-light"
                                    : "border border-line bg-surface text-muted hover:text-ink"
                            }`}
                        >
                            Cards ({tabCounts.deletedCards})
                        </button>
                        <button
                            type="button"
                            onClick={() => setDeleteSubTab("items")}
                            className={`rounded-xl px-4 py-2 font-display text-xs font-semibold transition ${
                                deleteSubTab === "items"
                                    ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-light"
                                    : "border border-line bg-surface text-muted hover:text-ink"
                            }`}
                        >
                            Specific Items ({tabCounts.deletedItems})
                        </button>
                    </div>

                    {deleteSubTab === "items" ? (
                        <TrashLabItemsPanel
                            deletedItems={deletedItems}
                            cardById={cardById}
                            availableTargetCards={availableTargetCards}
                        />
                    ) : null}
                </div>
            ) : null}

            {/* Cards Grid */}
            {activeTab !== "delete" || deleteSubTab === "cards" ? (
                pagedCards.length === 0 ? (
                    <p className="rounded-2xl border border-line bg-surface px-5 py-8 text-center text-sm text-muted">
                        No lab cards match your current filter.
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
                                    className="flex flex-col justify-between rounded-2xl border border-emerald-400/30 bg-surface p-5 transition-all hover:border-emerald-300"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                      <span
                          title={card.category ?? "Lab"}
                          className="min-w-0 truncate rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-display text-xs font-semibold text-emerald-light"
                      >
                        {card.category ?? "Lab"}
                      </span>
                                            <span className="shrink-0 whitespace-nowrap font-display text-xs font-medium text-muted">
                        {childCount} {childCount === 1 ? "entry" : "entries"}
                      </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedCardId(card.id)}
                                            className="mt-3 block text-left font-display text-xl font-bold text-ink hover:text-emerald-light"
                                        >
                                            {card.name}
                                        </button>

                                        {card.context ? (
                                            <p className="mt-1 line-clamp-1 text-xs font-medium text-emerald-light/90">
                                                {card.context}
                                            </p>
                                        ) : null}

                                        {card.description ? (
                                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                                                {card.description}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-line/70 pt-3.5">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedCardId(card.id)}
                                            className="rounded-lg border border-line bg-paper px-2.5 py-1.5 font-display text-xs font-semibold text-ink hover:border-emerald-300 hover:text-emerald-light"
                                        >
                                            Open / Edit
                                        </button>

                                        {activeTab === "live" ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setLabCardState(card.id, "archive")}
                                                    className="rounded-lg border border-line bg-paper px-2.5 py-1.5 font-display text-xs font-medium text-muted hover:text-ink"
                                                >
                                                    Archive
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setLabCardState(card.id, "deleted")}
                                                    className="rounded-lg border border-danger/35 bg-danger-soft px-2.5 py-1.5 font-display text-xs font-medium text-danger hover:bg-danger hover:text-white"
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        ) : null}

                                        {activeTab === "archive" ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setLabCardState(card.id, "live")}
                                                    className="rounded-lg border border-emerald/40 bg-emerald-soft px-2.5 py-1.5 font-display text-xs font-semibold text-emerald-light"
                                                >
                                                    Move to Live
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setLabCardState(card.id, "deleted")}
                                                    className="rounded-lg border border-danger/35 bg-danger-soft px-2.5 py-1.5 font-display text-xs font-medium text-danger hover:bg-danger hover:text-white"
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        ) : null}

                                        {activeTab === "delete" ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setLabCardState(card.id, "live")}
                                                    className="rounded-lg border border-emerald/40 bg-emerald-soft px-2.5 py-1.5 font-display text-xs font-semibold text-emerald-light"
                                                >
                                                    Restore Live
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setLabCardState(card.id, "archive")}
                                                    className="rounded-lg border border-line bg-paper px-2.5 py-1.5 font-display text-xs font-medium text-muted hover:text-ink"
                                                >
                                                    Restore Archive
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => permanentlyDeleteLabCard(card.id)}
                                                    className="rounded-lg border border-danger/40 bg-danger-soft px-2.5 py-1.5 font-display text-xs font-semibold text-danger hover:bg-danger hover:text-white"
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

            {/* Pagination */}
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