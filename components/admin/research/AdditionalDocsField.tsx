"use client";

import { useState } from "react";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import { inputClass, labelClass } from "./types";

interface AdditionalDocsFieldProps {
    idPrefix: string;
    initialUrls?: string[];
}

export function AdditionalDocsField({
                                        idPrefix,
                                        initialUrls = [],
                                    }: AdditionalDocsFieldProps) {
    const [docs, setDocs] = useState<string[]>(
        initialUrls.length > 0 ? initialUrls : [],
    );

    function updateDoc(index: number, value: string) {
        setDocs((prev) => prev.map((d, i) => (i === index ? value : d)));
    }

    function addDoc() {
        setDocs((prev) => [...prev, ""]);
    }

    function removeDoc(index: number) {
        setDocs((prev) => prev.filter((_, i) => i !== index));
    }

    const serialized = docs.map((d) => d.trim()).filter(Boolean).join("\n");

    return (
        <div className="space-y-2.5 rounded-xl border border-line bg-paper/50 p-3.5">
            <input type="hidden" name="extraDocs" value={serialized} />

            <div className="flex items-center justify-between gap-2">
        <span className={labelClass}>
          Additional Documents ({docs.filter((d) => d.trim()).length})
        </span>
                <button
                    type="button"
                    onClick={addDoc}
                    className="rounded-lg border border-purple-400/40 bg-purple-500/15 px-2.5 py-1 font-display text-xs font-semibold text-purple-300 hover:bg-purple-500/25"
                >
                    + Add Document
                </button>
            </div>

            {docs.length === 0 ? (
                <p className="text-xs text-muted">
                    No extra documents attached. Click &ldquo;+ Add Document&rdquo; to upload another file.
                </p>
            ) : (
                <div className="space-y-2.5">
                    {docs.map((url, idx) => {
                        const inputId = `${idPrefix}-extra-doc-${idx}`;
                        return (
                            <div
                                key={inputId}
                                className="space-y-1.5 rounded-xl border border-line bg-surface p-3"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <label htmlFor={inputId} className={labelClass}>
                                        Extra Document #{idx + 1} URL
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => removeDoc(idx)}
                                        className="font-display text-xs font-medium text-danger hover:underline"
                                    >
                                        Remove
                                    </button>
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
                                    label={`Upload document #${idx + 1}`}
                                />
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}