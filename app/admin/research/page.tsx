import Link from "next/link";
import { listResearchData } from "@/app/admin/research/actions";
import { ResearchWorkspace } from "@/components/admin/research/ResearchWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminResearchPage() {
    const { cards, items } = await listResearchData();

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                        Research &amp; Publications
                    </h1>
                    <p className="mt-1 text-xs font-medium text-muted">
                        Manage research themes, papers, preprints, and technical reports across Live, Archive, and Trash.
                    </p>
                </div>

                <Link
                    href="/admin"
                    className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-purple-300 hover:text-purple-300"
                >
                    &larr; Dashboard
                </Link>
            </div>

            <ResearchWorkspace cards={cards} items={items} />
        </div>
    );
}