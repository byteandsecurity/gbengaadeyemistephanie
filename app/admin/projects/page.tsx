import Link from "next/link";
import { listProjects } from "@/app/admin/projects/actions";
import { ProjectsWorkspace } from "@/components/admin/projects/ProjectsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
    const items = await listProjects();

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                        Projects
                    </h1>
                    <p className="mt-1 text-xs font-medium text-muted">
                        Manage software and cybersecurity projects across Live, Archive, and Trash.
                    </p>
                </div>

                <Link
                    href="/admin"
                    className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-sky-300 hover:text-sky-300"
                >
                    &larr; Dashboard
                </Link>
            </div>

            <ProjectsWorkspace items={items} />
        </div>
    );
}