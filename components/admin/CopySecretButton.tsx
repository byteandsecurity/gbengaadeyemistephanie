"use client";

import { useState } from "react";

export function CopySecretButton({ secret }: { secret: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(secret);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg border border-line bg-surface px-2.5 py-1 font-display text-xs font-medium text-muted transition-colors hover:border-emerald/40 hover:text-ink"
        >
            {copied ? "Copied" : "Copy key"}
        </button>
    );
}