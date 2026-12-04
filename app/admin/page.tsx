import Link from "next/link";
import { and, count, eq, isNull, type SQLWrapper } from "drizzle-orm";
import type { AnyPgTable, PgColumn } from "drizzle-orm/pg-core";
import { getDb, hasDatabase } from "@/db";
import * as t from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { collections } from "@/lib/admin/collections";

function getGermanGreeting(hour: number): string {
    if (hour < 12) return "Guten Morgen";
    if (hour < 18) return "Guten Tag";
    return "Guten Abend";
}

type LiveItemTable = AnyPgTable & {
    deletedAt: SQLWrapper;
    lifecycleState: PgColumn;
};

async function getDashboardStats() {
    const fallback = {
        recognitionCards: 0,
        recognitionItems: 0,
        credentialCards: 0,
        credentialItems: 0,
        researchCards: 0,
        researchItems: 0,
        labCards: 0,
        labItems: 0,
        projectItems: 0,
        experienceCards: 0,
        experienceItems: 0,
    };

    if (!hasDatabase()) return fallback;

    const db = getDb();

    const activeParent = (domain: string) =>
        and(
            eq(t.parentCards.domain, domain),
            isNull(t.parentCards.deletedAt),
            eq(t.parentCards.lifecycleState, "live"),
        );

    const countLiveItems = (table: LiveItemTable) =>
        db
            .select({ value: count() })
            .from(table)
            .where(and(isNull(table.deletedAt), eq(table.lifecycleState, "live")));

    const [
        [recCards],
        [recItems],
        [credCards],
        [credItems],
        [resCards],
        [resItems],
        [labCards],
        [labItems],
        [projItems],
        [expCards],
        [expItems],
    ] = await Promise.all([
        db.select({ value: count() }).from(t.parentCards).where(activeParent("recognition")),
        countLiveItems(t.recognitionItems),
        db.select({ value: count() }).from(t.parentCards).where(activeParent("credentials")),
        countLiveItems(t.credentialItems),
        db.select({ value: count() }).from(t.parentCards).where(activeParent("research")),
        countLiveItems(t.researchItems),
        db.select({ value: count() }).from(t.parentCards).where(activeParent("lab_projects")),
        countLiveItems(t.labProjectItems),
        countLiveItems(t.projects),
        db.select({ value: count() }).from(t.parentCards).where(activeParent("experience")),
        countLiveItems(t.experienceItems),
    ]);

    return {
        recognitionCards: recCards?.value ?? 0,
        recognitionItems: recItems?.value ?? 0,
        credentialCards: credCards?.value ?? 0,
        credentialItems: credItems?.value ?? 0,
        researchCards: resCards?.value ?? 0,
        researchItems: resItems?.value ?? 0,
        labCards: labCards?.value ?? 0,
        labItems: labItems?.value ?? 0,
        projectItems: projItems?.value ?? 0,
        experienceCards: expCards?.value ?? 0,
        experienceItems: expItems?.value ?? 0,
    };
}

function findCollectionHref(slugs: string[], fallback: string) {
    const matched = collections.find((c) => slugs.includes(c.slug));
    return matched ? `/admin/c/${matched.slug}` : fallback;
}

export default async function AdminDashboardPage() {
    await requireAdmin();
    const stats = await getDashboardStats();

    // WAT (UTC+1) hour for greeting
    const watHour = (new Date().getUTCHours() + 1) % 24;
    const greeting = getGermanGreeting(watHour);
    const currentYear = new Date().getUTCFullYear();

    const recognitionHref = findCollectionHref(["recognition", "recognitions"], "/admin/c/recognition");
    const credentialsHref = findCollectionHref(["credentials", "certificates"], "/admin/c/credentials");
    const researchHref = findCollectionHref(["research"], "/admin/c/research");
    const labProjectsHref = findCollectionHref(["lab-projects", "lab_projects", "labs"], "/admin/c/lab-projects");
    const projectsHref = findCollectionHref(["projects"], "/admin/c/projects");
    const experienceHref = findCollectionHref(["experience", "work"], "/admin/c/experience");

    return (
        <div className="space-y-10">
            {/* Top Action Strip: About/Profile + Activity Log */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-5 py-4">
                <div>
                    <p className="font-display text-xs font-semibold uppercase tracking-wider text-violet-light">
                        Admin Workspace
                    </p>
                    <p className="mt-0.5 text-sm text-muted">
                        Edit your profile details or review recent audit activity.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 font-display text-sm">
                    <Link
                        href="/admin/profile"
                        className="rounded-xl border border-violet/40 bg-violet-soft px-4 py-2 font-semibold text-violet-light transition-colors hover:border-violet-light hover:bg-violet-deep hover:text-white"
                    >
                        About / Profile
                    </Link>
                    <Link
                        href="/admin/activity"
                        className="rounded-xl border border-line bg-paper px-3.5 py-2 font-medium text-ink transition-colors hover:border-violet/50 hover:text-violet-light"
                    >
                        Activity Log
                    </Link>
                </div>
            </div>

            {/* Greeting & Bilingual Motivational Line */}
            <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
                <p className="font-display text-xs font-semibold uppercase tracking-widest text-emerald-light">
                    Daily Overview
                </p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                    {greeting}
                </h1>
                <p className="mt-3 font-display text-base font-medium text-muted sm:text-lg">
                    Keep building with intention. &middot;{" "}
                    <span className="italic text-ink/90">Weiter mit Klarheit bauen.</span>
                </p>
            </section>

            {/* Main Content Cards Grid (6 Cards: 2 Rows of 3) */}
            <section aria-label="Content sections" className="space-y-6">
                {/* Row 1: Recognition, Credentials, Research */}
                <div className="grid gap-6 md:grid-cols-3">
                    <Link
                        href={recognitionHref}
                        className="group flex flex-col justify-between rounded-2xl border border-amber-400/35 bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-500/10"
                    >
                        <div>
              <span className="inline-flex rounded-full bg-amber-500/15 px-3 py-1 font-display text-xs font-semibold text-amber-300">
                Honors &amp; Awards
              </span>
                            <h2 className="mt-4 text-2xl font-bold text-ink group-hover:text-amber-300">
                                Recognition
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                Manage organizations, awards, badges, and recognition entries.
                            </p>
                        </div>
                        <p className="mt-6 font-display text-sm font-semibold text-amber-300">
                            {stats.recognitionCards} Organizations &bull; {stats.recognitionItems} Recognitions
                        </p>
                    </Link>

                    <Link
                        href={credentialsHref}
                        className="group flex flex-col justify-between rounded-2xl border border-emerald/35 bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-emerald-light hover:bg-emerald-soft/40"
                    >
                        <div>
              <span className="inline-flex rounded-full bg-emerald-soft px-3 py-1 font-display text-xs font-semibold text-emerald-light">
                Certifications
              </span>
                            <h2 className="mt-4 text-2xl font-bold text-ink group-hover:text-emerald-light">
                                Credentials
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                Organize issuers, certificates, licenses, and course credentials.
                            </p>
                        </div>
                        <p className="mt-6 font-display text-sm font-semibold text-emerald-light">
                            {stats.credentialCards} Issuers &bull; {stats.credentialItems} Credentials
                        </p>
                    </Link>

                    <Link
                        href={researchHref}
                        className="group flex flex-col justify-between rounded-2xl border border-sky-400/30 bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-500/10"
                    >
                        <div>
              <span className="inline-flex rounded-full bg-sky-500/15 px-3 py-1 font-display text-xs font-semibold text-sky-300">
                Publications &amp; Studies
              </span>
                            <h2 className="mt-4 text-2xl font-bold text-ink group-hover:text-sky-300">
                                Research
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                Maintain research contexts, papers, and technical investigations.
                            </p>
                        </div>
                        <p className="mt-6 font-display text-sm font-semibold text-sky-300">
                            {stats.researchCards} Contexts &bull; {stats.researchItems} Research
                        </p>
                    </Link>
                </div>

                {/* Row 2: Lab Projects, Projects, Experience / Work */}
                <div className="grid gap-6 md:grid-cols-3">
                    <Link
                        href={labProjectsHref}
                        className="group flex flex-col justify-between rounded-2xl border border-orange-400/35 bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-orange-300 hover:bg-orange-500/10"
                    >
                        <div>
              <span className="inline-flex rounded-full bg-orange-500/15 px-3 py-1 font-display text-xs font-semibold text-orange-300">
                Hands-On Labs
              </span>
                            <h2 className="mt-4 text-2xl font-bold text-ink group-hover:text-orange-300">
                                Lab Projects
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                Track contexts and individual lab exercises across security and systems.
                            </p>
                        </div>
                        <p className="mt-6 font-display text-sm font-semibold text-orange-300">
                            {stats.labCards} Contexts &bull; {stats.labItems} Lab Works
                        </p>
                    </Link>

                    <Link
                        href={projectsHref}
                        className="group flex flex-col justify-between rounded-2xl border border-indigo-400/35 bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-500/10"
                    >
                        <div>
              <span className="inline-flex rounded-full bg-indigo-500/15 px-3 py-1 font-display text-xs font-semibold text-indigo-300">
                Direct Builds
              </span>
                            <h2 className="mt-4 text-2xl font-bold text-ink group-hover:text-indigo-300">
                                Projects
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                Manage standalone software and security projects in table view.
                            </p>
                        </div>
                        <p className="mt-6 font-display text-sm font-semibold text-indigo-300">
                            {stats.projectItems} Projects
                        </p>
                    </Link>

                    <Link
                        href={experienceHref}
                        className="group flex flex-col justify-between rounded-2xl border border-rose-400/35 bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-500/10"
                    >
                        <div>
              <span className="inline-flex rounded-full bg-rose-500/15 px-3 py-1 font-display text-xs font-semibold text-rose-300">
                Career &amp; Roles
              </span>
                            <h2 className="mt-4 text-2xl font-bold text-ink group-hover:text-rose-300">
                                Experience / Work
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                Update organizations, roles, timelines, and responsibilities.
                            </p>
                        </div>
                        <p className="mt-6 font-display text-sm font-semibold text-rose-300">
                            {stats.experienceCards} Organizations &bull; {stats.experienceItems} Roles
                        </p>
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-muted">
                <p className="font-display">Portfolio Admin &copy; {currentYear}</p>
                <p>Live counts exclude deleted and archived items.</p>
            </footer>
        </div>
    );
}