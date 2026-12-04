import type { ReactNode } from "react";

export const inputClass =
    "block w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 font-body text-base text-ink placeholder:text-muted/70 transition-colors focus:border-violet-light focus:outline-none aria-[invalid=true]:border-danger";

export const buttonClass =
    "inline-flex items-center justify-center rounded-xl bg-violet-deep px-5 py-2.5 font-display text-base font-semibold text-white transition-colors hover:bg-violet disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButtonClass =
    "inline-flex items-center justify-center rounded-xl border border-line bg-surface px-5 py-2.5 font-display text-base font-semibold text-ink transition-colors hover:border-violet/40 hover:bg-paper";

export function Notice({ tone, children }: { tone: "ok" | "error"; children: ReactNode }) {
    const styles =
        tone === "ok"
            ? "border border-ok/30 bg-ok-soft text-ok"
            : "border border-danger/30 bg-danger-soft text-danger";
    return (
        <p
            role={tone === "error" ? "alert" : "status"}
            className={`rounded-xl px-4 py-3 font-display text-[0.95rem] font-medium ${styles}`}
        >
            {children}
        </p>
    );
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h1>
            {children ? <div className="flex flex-wrap items-center gap-3">{children}</div> : null}
        </div>
    );
}