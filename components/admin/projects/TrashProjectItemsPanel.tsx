"use client";

import { useState } from "react";
import {
    moveProjectItemToCard,
    permanentlyDeleteProjectItem,
    setProjectItemState,
} from "@/app/admin/projects/actions";
import type { ProjectCardRecord, ProjectItemRecord } from "./types";

interface TrashProjectItemsPanelProps {
    deletedItems: ProjectItemRecord[];
    cardById: Map<string, ProjectCardRecord>;
    availableTargetCards: ProjectCardRecord[];
}

export function TrashProjectItemsPanel({
                                           deletedItems,
                                           cardById,
                                           availableTargetCards,
                                       }: TrashProjectItemsPanelProps) {
    const [moveTargetByItem, setMoveTargetByItem] = useState<Record<string, string>>({});

    if (deletedItems.length === 0) {
        return (
            <p className="rounded-2xl border border-line bg-surface px-5 py-8 text-center text-sm text-muted">
                No deleted projects in trash.
            </p>
        );
    }

    return (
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
                            {(item.summary ?? item.description) ? (
                                <p className="line-clamp-2 text-sm text-muted">
                                    {item.summary ?? item.description}
                                </p>
                            ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {parent && parent.lifecycleState !== "deleted" ? (
                                <button
                                    type="button"
                                    onClick={() => setProjectItemState(item.id, "live")}
                                    className="rounded-xl border border-emerald/40 bg-emerald-soft px-3.5 py-2 font-display text-xs font-semibold text-emerald-light hover:bg-emerald hover:text-zinc-950"
                                >
                                    Restore Item
                                </button>
                            ) : null}

                            {availableTargetCards.length > 0 ? (
                                <div className="flex items-center gap-1.5">
                                    <select
                                        aria-label="Target project card"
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
                                            moveProjectItemToCard(item.id, chosenTarget, true)
                                        }
                                        className="rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-2 font-display text-xs font-semibold text-sky-300 hover:bg-sky-400 hover:text-zinc-950"
                                    >
                                        Move
                                    </button>
                                </div>
                            ) : null}

                            <button
                                type="button"
                                onClick={() => permanentlyDeleteProjectItem(item.id)}
                                className="rounded-xl border border-danger/40 bg-danger-soft px-3.5 py-2 font-display text-xs font-semibold text-danger hover:bg-danger hover:text-white"
                            >
                                Permanently Delete
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}