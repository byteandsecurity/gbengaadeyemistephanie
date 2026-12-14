"use client";

import type { ParentCard } from "@/content/types";

type ParentCardWithLinks = ParentCard<unknown> & {
    docUrl?: string;
    url?: string;
};

interface ParentCardsGridProps {
    cards: ParentCardWithLinks[];
    startIdx: number;
    endIdx: number;
    onOpenCard: (card: ParentCardWithLinks) => void;
}

export function ParentCardsGrid({
                                    cards,
                                    startIdx,
                                    endIdx,
                                    onOpenCard,
                                }: ParentCardsGridProps) {
    if (cards.length === 0) {
        return (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center text-muted">
                No parent cards available for this filter.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {cards.slice(startIdx, endIdx).map((card) => (
                <div
                    key={card.id}
                    className="rounded-2xl border border-line bg-surface p-6"
                >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                {card.context || card.category || card.domain} • {card.items.length}{" "}
                                {card.items.length === 1 ? "item" : "items"}
                            </p>
                            <h3 className="mt-1 font-display text-xl font-bold text-ink">
                                {card.name}
                            </h3>
                            {card.description ? (
                                <p className="mt-1 text-sm text-muted">{card.description}</p>
                            ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {card.docUrl ? (
                                <a
                                    href={card.docUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-xl border border-emerald/35 bg-emerald-soft px-3.5 py-2 text-xs font-semibold text-emerald-deep transition-colors hover:border-emerald dark:text-emerald-light"
                                >
                                    View document
                                </a>
                            ) : null}

                            {card.url ? (
                                <a
                                    href={card.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-xl border border-violet/35 bg-violet-soft px-3.5 py-2 text-xs font-semibold text-violet-deep transition-colors hover:border-violet dark:text-violet-light"
                                >
                                    Open link
                                </a>
                            ) : null}

                            <button
                                type="button"
                                onClick={() => onOpenCard(card)}
                                className="rounded-xl border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-violet/50"
                            >
                                View items ({card.items.length})
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}