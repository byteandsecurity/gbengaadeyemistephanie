"use client";

import { useMemo, useState } from "react";
import { labelClass, type LinkedOption } from "./types";

interface LinkedItemsPickerProps {
    label: string;
    fieldName: "linkedProjectIds" | "linkedResearchIds";
    options: LinkedOption[];
    initialSelectedIds?: string[];
    emptyText: string;
}

export function LinkedItemsPicker({
                                      label,
                                      fieldName,
                                      options,
                                      initialSelectedIds = [],
                                      emptyText,
                                  }: LinkedItemsPickerProps) {
    const [selected, setSelected] = useState<string[]>(initialSelectedIds);
    const [query, setQuery] = useState("");

    const titleById = useMemo(
        () => new Map(options.map((opt) => [opt.id, opt.title])),
        [options],
    );

    const filteredOptions = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return options;
        return options.filter((opt) => opt.title.toLowerCase().includes(q));
    }, [options, query]);

    function toggleId(id: string) {
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        );
    }

    function removeId(id: string) {
        setSelected((prev) => prev.filter((item) => item !== id));
    }

    return (
        <div className="space-y-2.5 rounded-xl border border-line bg-paper/60 p-3">
            <div className="flex items-center justify-between gap-2">
                <span className={labelClass}>{label}</span>
                <div className="flex items-center gap-2">
          <span className="font-display text-[11px] font-semibold text-amber-300">
            {selected.length} selected
          </span>
                    {selected.length > 0 ? (
                        <button
                            type="button"
                            onClick={() => setSelected([])}
                            className="font-display text-[11px] text-muted underline-offset-2 hover:text-danger hover:underline"
                        >
                            Clear
                        </button>
                    ) : null}
                </div>
            </div>

            {/* Hidden inputs submitted with FormData */}
            {selected.map((id) => (
                <input key={id} type="hidden" name={fieldName} value={id} />
            ))}

            {/* Scrollable selected pills box (stays compact regardless of count) */}
            {selected.length > 0 ? (
                <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-line/80 bg-surface/80 p-2 pr-1.5">
                    {selected.map((id) => {
                        const title = titleById.get(id) ?? id;
                        return (
                            <span
                                key={id}
                                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 font-display text-[11px] font-medium text-amber-200"
                            >
                <span className="truncate">{title}</span>
                <button
                    type="button"
                    onClick={() => removeId(id)}
                    aria-label={`Remove ${title}`}
                    className="shrink-0 rounded-full px-1 text-amber-300/80 transition hover:bg-amber-400/20 hover:text-white"
                >
                  &times;
                </button>
              </span>
                        );
                    })}
                </div>
            ) : null}

            {options.length === 0 ? (
                <p className="text-xs text-muted">{emptyText}</p>
            ) : (
                <>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={`Filter ${label.toLowerCase()}...`}
                        className="w-full rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink placeholder:text-muted focus:border-amber-400 focus:outline-none"
                    />

                    <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                        {filteredOptions.length === 0 ? (
                            <p className="px-2 py-1 text-xs text-muted">No matching items.</p>
                        ) : (
                            filteredOptions.map((opt) => {
                                const checked = selected.includes(opt.id);
                                return (
                                    <label
                                        key={opt.id}
                                        className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs transition ${
                                            checked
                                                ? "bg-amber-500/10 text-amber-200"
                                                : "text-ink hover:bg-surface"
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleId(opt.id)}
                                            className="h-3.5 w-3.5 rounded border-line accent-amber-400"
                                        />
                                        <span className="line-clamp-1">{opt.title}</span>
                                    </label>
                                );
                            })
                        )}
                    </div>
                </>
            )}
        </div>
    );
}