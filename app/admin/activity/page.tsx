import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { auditLog } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Activity" };

interface ActivityRow {
    id: number;
    at: Date;
    actor: string;
    action: string;
    target: string | null;
    detail: string | null;
    ip: string | null;
}

function formatLagosTime(at: Date): string {
    return new Date(at).toLocaleString("en-GB", {
        timeZone: "Africa/Lagos",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });
}

function actionBadgeClass(action: string): string {
    if (action.includes("failed") || action.includes("delete")) {
        return "border-danger/35 bg-danger-soft text-danger";
    }
    if (action.includes("login") || action.includes("mfa") || action.includes("enabled")) {
        return "border-emerald/35 bg-emerald-soft text-emerald-light";
    }
    return "border-violet/35 bg-violet-soft text-violet-light";
}

function ActivityList({ rows }: { rows: ActivityRow[] }) {
    if (rows.length === 0) {
        return (
            <div className="rounded-2xl border border-line bg-surface px-5 py-8 text-center text-sm text-muted">
                No activity recorded yet.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Mobile View: Stacked Cards */}
            <div className="space-y-3 md:hidden">
                {rows.map((r) => (
                    <article
                        key={r.id}
                        className="rounded-2xl border border-line bg-surface p-4 space-y-2.5"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 font-display text-xs font-semibold ${actionBadgeClass(
                      r.action,
                  )}`}
              >
                {r.action}
              </span>
                            <span className="font-display text-xs text-muted">
                {formatLagosTime(r.at)}
              </span>
                        </div>

                        {r.detail ? (
                            <p className="break-words text-sm leading-relaxed text-ink">
                                {r.detail}
                            </p>
                        ) : null}

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2 text-xs text-muted">
              <span className="truncate">
                Target: <strong className="font-medium text-ink/90">{r.target ?? "—"}</strong>
              </span>
                            <span className="font-mono text-[11px]">{r.ip ?? "—"}</span>
                        </div>
                    </article>
                ))}
            </div>

            {/* Desktop View: Table */}
            <div className="hidden overflow-x-auto rounded-2xl border border-line bg-surface md:block">
                <table className="w-full text-left font-display text-sm">
                    <thead className="border-b border-line bg-paper/70 text-xs uppercase tracking-wider text-muted">
                    <tr>
                        <th className="px-4 py-3.5 font-semibold">Time (Lagos)</th>
                        <th className="px-4 py-3.5 font-semibold">Action</th>
                        <th className="px-4 py-3.5 font-semibold">Target</th>
                        <th className="px-4 py-3.5 font-semibold">Detail</th>
                        <th className="px-4 py-3.5 font-semibold">IP Address</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                    {rows.map((r) => (
                        <tr key={r.id} className="transition-colors hover:bg-violet-soft/20">
                            <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
                                {formatLagosTime(r.at)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5">
                  <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${actionBadgeClass(
                          r.action,
                      )}`}
                  >
                    {r.action}
                  </span>
                            </td>
                            <td className="max-w-[180px] truncate px-4 py-3.5 text-muted">
                                {r.target ?? "—"}
                            </td>
                            <td className="max-w-md break-words px-4 py-3.5 text-ink/90">
                                {r.detail ?? "—"}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-muted">
                                {r.ip ?? "—"}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default async function ActivityPage() {
    await requireAdmin();
    const rows = await getDb().select().from(auditLog).orderBy(desc(auditLog.at)).limit(200);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PageTitle title="Activity" />
                <Link
                    href="/admin"
                    className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-violet/40 hover:text-violet-light"
                >
                    &larr; Dashboard
                </Link>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                Every sign-in, failed attempt, and content change, newest first (last 200). Times are shown in Lagos time (WAT). Field names are logged without exposing secret values.
            </p>

            <ActivityList rows={rows} />
        </div>
    );
}