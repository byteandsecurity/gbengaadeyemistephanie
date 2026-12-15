import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { findCollection } from "@/lib/admin/collections";
import { listRecognitionData } from "@/app/admin/recognition/actions";
import { RecognitionWorkspace } from "@/components/admin/recognition/RecognitionWorkspace";
import { PageTitle } from "@/components/admin/ui";
import { CredentialsWorkspace } from "@/components/admin/credentials/CredentialsWorkspace";
import { listCredentialsData } from "@/app/admin/credentials/actions";
import { listResearchData } from "@/app/admin/research/actions";
import { ResearchWorkspace } from "@/components/admin/research/ResearchWorkspace";
import { listLabProjectsData } from "@/app/admin/lab-projects/actions";
import { LabProjectsWorkspace } from "@/components/admin/lab-projects/LabProjectsWorkspace";
import { listProjects } from "../../projects/actions";
import { ProjectsWorkspace } from "@/components/admin/projects/ProjectsWorkspace";
import { ExperienceWorkspace } from "@/components/admin/experience/ExperienceWorkspace";
import { listExperienceData } from "@/app/admin/experience/actions";

interface CollectionPageProps {
    params: Promise<{ collection: string }>;
}

export async function generateMetadata({
                                           params,
                                       }: CollectionPageProps): Promise<Metadata> {
    const { collection: slug } = await params;
    const col = findCollection(slug);
    return { title: col ? col.label : "Collection" };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
    await requireAdmin();
    const { collection: slug } = await params;
    const collection = findCollection(slug);
    if (!collection) notFound();

    if (slug === "recognition") {
        const { cards, items } = await listRecognitionData();

        return (
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <PageTitle title={collection.label} />
                        <p className="mt-1 text-xs font-medium text-muted">
                            Appears on: {collection.appearsOn}
                        </p>
                    </div>
                    <Link
                        href="/admin"
                        className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-amber-300 hover:text-amber-300"
                    >
                        &larr; Dashboard
                    </Link>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                    Manage recognition organizations and individual awards across Live, Archive, and Trash (30-day retention).
                </p>

                <RecognitionWorkspace cards={cards} items={items} />
            </div>
        );
    }
    if (slug === "credentials") {
        const { cards, items } = await listCredentialsData();

        return (
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <PageTitle title={collection.label} />
                        <p className="mt-1 text-xs font-medium text-muted">
                            Appears on: {collection.appearsOn}
                        </p>
                    </div>
                    <Link
                        href="/admin"
                        className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-sky-300 hover:text-sky-300"
                    >
                        &larr; Dashboard
                    </Link>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                    Manage issuer cards and certifications across Live, Archive, and Trash (30-day retention).
                </p>

                <CredentialsWorkspace cards={cards} items={items} />
            </div>
        );
    }
    if (slug === "research") {
        const { cards, items } = await listResearchData();

        return (
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <PageTitle title={collection.label} />
                        <p className="mt-1 text-xs font-medium text-muted">
                            Appears on: {collection.appearsOn}
                        </p>
                    </div>
                    <Link
                        href="/admin"
                        className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-purple-300 hover:text-purple-300"
                    >
                        &larr; Dashboard
                    </Link>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                    Manage research cards and papers across Live, Archive, and Trash (30-day retention).
                </p>

                <ResearchWorkspace cards={cards} items={items} />
            </div>
        );
    }
    if (slug === "labs" || slug === "lab-projects") {
        const { cards, items } = await listLabProjectsData();

        return (
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <PageTitle title={collection.label} />
                        <p className="mt-1 text-xs font-medium text-muted">
                            Appears on: {collection.appearsOn}
                        </p>
                    </div>
                    <Link
                        href="/admin"
                        className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-emerald-300 hover:text-emerald-light"
                    >
                        &larr; Dashboard
                    </Link>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                    Manage lab cards and experiments across Live, Archive, and Trash (30-day retention).
                </p>

                <LabProjectsWorkspace cards={cards} items={items} />
            </div>
        );
    }
    if (slug === "projects") {
        const items = await listProjects();

        return (
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <PageTitle title={collection.label} />
                        <p className="mt-1 text-xs font-medium text-muted">
                            Appears on: {collection.appearsOn}
                        </p>
                    </div>
                    <Link
                        href="/admin"
                        className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-sky-300 hover:text-sky-300"
                    >
                        &larr; Dashboard
                    </Link>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                    Manage software and cybersecurity projects across Live, Archive, and Trash.
                </p>

                <ProjectsWorkspace items={items} />
            </div>
        );
    }
    if (slug === "experience") {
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
                        <PageTitle title={collection.label} />
                        <p className="mt-1 text-xs font-medium text-muted">
                            Appears on: {collection.appearsOn}
                        </p>
                    </div>
                    <Link
                        href="/admin"
                        className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-amber-300 hover:text-amber-300"
                    >
                        &larr; Dashboard
                    </Link>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                    Manage experience cards and nested roles across Live, Archive, and Trash (30-day retention).
                </p>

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

    // Fallback for other collection slugs until their dedicated workspaces are wired
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PageTitle title={collection.label} />
                <Link
                    href="/admin"
                    className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink"
                >
                    &larr; Dashboard
                </Link>
            </div>
            <p className="text-sm text-muted">
                Dedicated workspace for <strong className="text-ink">{collection.label}</strong> is queued next in your build order.
            </p>
        </div>
    );
}