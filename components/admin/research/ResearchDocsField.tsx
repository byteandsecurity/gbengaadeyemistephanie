"use client";

import { useState } from "react";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import { inputClass, labelClass } from "./types";

interface ResearchDocsFieldProps {
    idPrefix: string;
    initialDocUrl?: string | null;
    initialPages?: string[];
}

export function ResearchDocsField({
                                      idPrefix,
                                      initialDocUrl,
                                      initialPages = [],
                                  }: ResearchDocsFieldProps) {
    const initialList = [
        ...(initialDocUrl ? [initialDocUrl] : []),
        ...initialPages.filter((p) => p && p !== initialDocUrl),
    ];

    const [docs, setDocs] = useState<string[]>(
        initialList.length > 0 ? initialList : [""],
    );

    function updateDoc(index: number, value: string) {
        setDocs((prev) => prev.map((d, i) => (i === index ? value : d)));
    }

    function addSlot() {
        setDocs((prev) => [...prev, ""]);
    }

    function removeSlot(index: number) {
        setDocs((prev) =>
            prev.length <= 1 ? [""] : prev.filter((_, i) => i !== index),
        );
    }

    const cleaned = docs.map((d) => d.trim()).filter(Boolean);
    const primaryDocUrl = cleaned[0] ?? "";
    const extraPages = cleaned.slice(1).join("\n");

    return (
        <div className="space-y-3">
            {/* Submitted with FormData */}
            <input type="hidden" name="docUrl" value={primaryDocUrl} />
            <input type="hidden" name="pages" value={extraPages} />

            <div className="flex items-center justify-between">
                <span className={labelClass}>Research Documents ({cleaned.length})</span>
                <button
                    type="button"
                    onClick={addSlot}
                    className="rounded-lg border border-purple-400/40 bg-purple-500/15 px-2.5 py-1 font-display text-xs font-semibold text-purple-300 hover:bg-purple-500/25"
                >
                    + Add Document
                </button>
            </div>

            <div className="space-y-2.5">
                {docs.map((url, idx) => {
                    const inputId = `${idPrefix}-doc-${idx}`;
                    return (
                        <div
                            key={inputId}
                            className="space-y-1.5 rounded-xl border border-line bg-paper/60 p-3"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <label htmlFor={inputId} className={labelClass}>
                                    {idx === 0 ? "Primary Document URL" : `Document #${idx + 1} URL`}
                                </label>
                                {docs.length > 1 ? (
                                    <button
                                        type="button"
                                        onClick={() => removeSlot(idx)}
                                        className="font-display text-xs font-medium text-danger hover:underline"
                                    >
                                        Remove
                                    </button>
                                ) : null}
                            </div>

                            <input
                                id={inputId}
                                type="url"
                                value={url}
                                onChange={(e) => updateDoc(idx, e.target.value)}
                                onInput={(e) =>
                                    updateDoc(idx, (e.target as HTMLInputElement).value)
                                }
                                placeholder="https://utfs.io/..."
                                className={inputClass}
                            />

                            <UploadThingButton
                                endpoint="documentUploader"
                                targetInputId={inputId}
                                label={idx === 0 ? "Upload primary document" : `Upload document #${idx + 1}`}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}