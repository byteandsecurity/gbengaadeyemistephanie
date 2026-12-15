import Link from "next/link";
import { listCredentialsData } from "@/app/admin/credentials/actions";
import { CredentialsWorkspace } from "@/components/admin/credentials/CredentialsWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminCredentialsPage() {
    const { cards, items } = await listCredentialsData();

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                        Credentials &amp; Certifications
                    </h1>
                    <p className="mt-1 text-xs font-medium text-muted">
                        Manage issuer cards and certifications across Live, Archive, and Trash (30-day retention).
                    </p>
                </div>

                <Link
                    href="/admin"
                    className="rounded-xl border border-line bg-surface px-4 py-2 font-display text-sm font-medium text-ink transition-colors hover:border-sky-300 hover:text-sky-300"
                >
                    &larr; Dashboard
                </Link>
            </div>

            <CredentialsWorkspace cards={cards} items={items} />
        </div>
    );
}