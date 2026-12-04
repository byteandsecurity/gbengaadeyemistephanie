import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { listRecognitionData } from "./actions";
import { RecognitionWorkspace } from "@/components/admin/recognition/RecognitionWorkspace";
import { PageTitle } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Recognition" };

export default async function RecognitionPage() {
    await requireAdmin();
    const { cards, items } = await listRecognitionData();

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <PageTitle title="Recognition" />
                <Link
                    href="/admin"
                    className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-amber-300/60 hover:text-amber-300"
                >
                    &larr; Dashboard
                </Link>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                Organize recognition organizations and individual honors across Live, Archive, and Trash (30-day retention).
            </p>

            <RecognitionWorkspace cards={cards} items={items} />
        </div>
    );
}