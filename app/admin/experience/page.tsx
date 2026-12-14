import Link from "next/link";
import { listExperienceData } from "@/app/admin/experience/actions";
import { ExperienceWorkspace } from "@/components/admin/experience/ExperienceWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminExperiencePage() {
    const {
        cards,
        items,
        projectOptions,
        researchOptions,
        linksByExperienceId,
    } = await listExperienceData();

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                        Experience
                    </h1>
                    <p className="mt-1 text-xs font-medium text-muted">
                        Manage experience cards and nested roles across Live, Archive, and Trash.
                    </p>
                </div>

                <Link
                    href="/admin"
                    className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-amber-300 hover:text-amber-300"
                >
                    &larr; Dashboard
                </Link>
            </div>

            <ExperienceWorkspace
                cards={cards}
                items={items}
                projectOptions={projectOptions}
                researchOptions={researchOptions}
                linksByExperienceId={linksByExperienceId}
            />
        </div>
    );
}