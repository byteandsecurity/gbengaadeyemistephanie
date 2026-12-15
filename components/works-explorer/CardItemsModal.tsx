"use client";

import { useEffect } from "react";
import type { ParentCard } from "@/content/types";
import {
    getCardItemBullets,
    getCardItemId,
    getCardItemImage,
    getCardItemLinks,
    getCardItemSubtitle,
    getCardItemSummary,
    getCardItemTitle,
} from "./types";

interface CardItemsModalProps {
    card: ParentCard<unknown> | null;
    expandedIds: Record<string, boolean>;
    onToggleItem: (itemKey: string) => void;
    onClose: () => void;
}

export function CardItemsModal({
                                   card,
                                   expandedIds,
                                   onToggleItem,
                                   onClose,
                               }: CardItemsModalProps) {
    useEffect(() => {
        if (!card) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [card, onClose]);

    if (!card) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="parent-card-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm sm:p-6"
            onClick={onClose}
        >
            <div
                className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-surface text-ink shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4 border-b border-line bg-paper/70 px-6 py-5">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-violet-deep dark:text-violet-light">
                            {card.context || card.category || card.domain} - {card.items.length}{" "}
                            {card.items.length === 1 ? "item" : "items"}
                        </p>
                        <h3
                            id="parent-card-modal-title"
                            className="mt-1 font-display text-2xl font-bold text-ink"
                        >
                            {card.name}
                        </h3>
                        {card.description ? (
                            <p className="mt-1.5 text-sm text-muted">{card.description}</p>
                        ) : null}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="shrink-0 rounded-xl border border-line bg-surface px-4 py-2 font-display text-xs font-semibold text-ink transition-colors hover:border-violet/50 sm:text-sm"
                    >
                        &larr; Back
                    </button>
                </div>

                <div className="overflow-y-auto px-6 py-5">
                    {card.items.length === 0 ? (
                        <p className="rounded-xl border border-line bg-paper p-6 text-center text-sm text-muted">
                            No published items inside this card yet.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {card.items.map((raw, idx) => {
                                const itemId = getCardItemId(raw, idx);
                                const itemKey = `${card.id}:${itemId}:${idx}`;
                                const isItemOpen = Boolean(expandedIds[itemKey]);
                                const title = getCardItemTitle(raw, idx);
                                const subtitle = getCardItemSubtitle(raw);
                                const summary = getCardItemSummary(raw);
                                const bullets = getCardItemBullets(raw);
                                const imageUrl = getCardItemImage(raw);
                                const itemLinks = getCardItemLinks(raw);

                                return (
                                    <div
                                        key={itemKey}
                                        className="rounded-xl border border-line bg-paper p-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h4 className="font-display text-base font-bold text-ink">
                                                    {title}
                                                </h4>
                                                {subtitle ? (
                                                    <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
                                                ) : null}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => onToggleItem(itemKey)}
                                                className="shrink-0 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-violet/50"
                                            >
                                                {isItemOpen ? "Show less" : "Show more"}
                                            </button>
                                        </div>

                                        {imageUrl ? (
                                            <div className="mt-3 overflow-hidden rounded-lg border border-line bg-surface">
                                                <img
                                                    src={imageUrl}
                                                    alt={title}
                                                    className="max-h-60 w-full object-contain"
                                                />
                                            </div>
                                        ) : null}

                                        {itemLinks.length > 0 ? (
                                            <div className="mt-3 flex flex-wrap gap-3">
                                                {itemLinks.map((lnk) => (
                                                    <a
                                                        key={`${itemKey}-${lnk.label}-${lnk.href}`}
                                                        href={lnk.href}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-xs font-semibold text-violet-deep underline underline-offset-4 hover:opacity-80 dark:text-violet-light"
                                                    >
                                                        {lnk.label}
                                                    </a>
                                                ))}
                                            </div>
                                        ) : null}

                                        {isItemOpen ? (
                                            <div className="mt-3 space-y-2.5 border-t border-line pt-3 text-sm text-ink/90">
                                                {summary ? (
                                                    <p className="leading-relaxed">{summary}</p>
                                                ) : null}
                                                {bullets.length > 0 ? (
                                                    <ul className="list-disc space-y-1 pl-5 text-sm">
                                                        {bullets.map((b) => (
                                                            <li key={b}>{b}</li>
                                                        ))}
                                                    </ul>
                                                ) : null}
                                                {!summary && bullets.length === 0 && !imageUrl ? (
                                                    <p className="text-xs text-muted">
                                                        No additional description or notes on this item.
                                                    </p>
                                                ) : null}
                                            </div>
                                        ) : null}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}