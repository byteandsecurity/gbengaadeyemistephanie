import Link from "next/link";
import { listLabProjectsData } from "@/app/admin/lab-projects/actions";
import { LabProjectsWorkspace } from "@/components/admin/lab-projects/LabProjectsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminLabProjectsPage() {
    const { cards, items } = await listLabProjectsData();

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                        Lab Projects
                    </h1>
                    <p className="mt-1 text-xs font-medium text-muted">
                        Manage lab cards and grouped lab items across Live, Archive, and Trash.
                    </p>
                </div>

                <Link
                    href="/admin"
                    className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-emerald-300 hover:text-emerald-light"
                >
                    &larr; Dashboard
                </Link>
            </div>

            <LabProjectsWorkspace cards={cards} items={items} />
        </div>
    );
}