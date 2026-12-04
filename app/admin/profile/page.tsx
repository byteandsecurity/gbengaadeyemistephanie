import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { loadProfileValues } from "@/lib/admin/load";
import { ProfileSectionsForm } from "@/components/admin/profile/ProfileSectionsForm";
import { PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "About / Profile" };

export default async function ProfilePage() {
    await requireAdmin();
    const initial = await loadProfileValues();

    return (
        <div className="max-w-4xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PageTitle title="About / Profile" />
                <Link
                    href="/admin"
                    className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-violet/40 hover:text-violet-light"
                >
                    &larr; Dashboard
                </Link>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                All fields are pre-filled from the database. Edit any section and save it independently without touching the rest.
            </p>

            <ProfileSectionsForm initial={initial} />
        </div>
    );
}