"use client";

import { useEffect, useState } from "react";

interface StatusBannerProps {
    message?: string;
    nonce?: number;
    variant?: "success" | "error";
    autoHideMs?: number;
}

export function StatusBanner({
                                 message,
                                 nonce,
                                 variant = "success",
                                 autoHideMs = 5000,
                             }: StatusBannerProps) {
    const [visible, setVisible] = useState(Boolean(message));

    useEffect(() => {
        if (!message) {
            setVisible(false);
            return;
        }
        setVisible(true);
        const timer = window.setTimeout(() => {
            setVisible(false);
        }, autoHideMs);
        return () => window.clearTimeout(timer);
    }, [message, nonce, autoHideMs]);

    if (!visible || !message) return null;

    const styles =
        variant === "error"
            ? "border-danger/40 bg-danger-soft text-danger"
            : "border-emerald/40 bg-emerald-soft text-emerald-light";

    return (
        <div
            role="status"
            aria-live="polite"
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 font-display text-xs font-medium sm:text-sm ${styles}`}
        >
            <span>{message}</span>
            <button
                type="button"
                onClick={() => setVisible(false)}
                aria-label="Dismiss notification"
                className="rounded-lg px-2 py-0.5 text-base leading-none opacity-80 transition hover:bg-black/10 hover:opacity-100"
            >
                &times;
            </button>
        </div>
    );
}