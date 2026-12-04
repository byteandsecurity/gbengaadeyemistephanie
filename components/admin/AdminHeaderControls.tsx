"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";

export function AdminHeaderControls() {
    const { theme, toggleTheme } = useTheme();
    const [manualOffline, setManualOffline] = useState(false);
    const [browserOffline, setBrowserOffline] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem("admin-offline-mode") === "true";
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setManualOffline(saved);
        setBrowserOffline(typeof navigator !== "undefined" ? !navigator.onLine : false);

        const handleOnline = () => setBrowserOffline(false);
        const handleOffline = () => setBrowserOffline(true);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);
        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    const isOffline = manualOffline || browserOffline;

    useEffect(() => {
        if (isOffline) {
            document.documentElement.dataset.adminOffline = "true";
        } else {
            delete document.documentElement.dataset.adminOffline;
        }
    }, [isOffline]);

    const toggleOffline = () => {
        const next = !manualOffline;
        setManualOffline(next);
        localStorage.setItem("admin-offline-mode", String(next));
    };

    return (
        <div className="flex flex-wrap items-center gap-2">
            <button
                type="button"
                onClick={toggleOffline}
                title={
                    browserOffline
                        ? "Browser is currently offline"
                        : "Toggle local offline workspace mode"
                }
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 font-display text-xs font-semibold transition-colors ${
                    isOffline
                        ? "border-amber-400/50 bg-amber-500/15 text-amber-300"
                        : "border-line bg-paper text-muted hover:border-emerald/40 hover:text-ink"
                }`}
            >
        <span
            className={`h-2 w-2 rounded-full ${
                isOffline ? "bg-amber-400" : "bg-emerald"
            }`}
        />
                {isOffline ? "Offline Mode" : "Online"}
            </button>

            <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="rounded-xl border border-line bg-paper px-3 py-1.5 font-display text-xs font-semibold text-muted transition-colors hover:border-violet/40 hover:text-ink"
            >
                {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>
        </div>
    );
}