import { notFound } from "next/navigation";
import { eq, getTableColumns } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { getDb } from "@/db";
import { requireAdmin } from "@/lib/auth/session";
import { findCollection } from "@/lib/admin/collections";
import { toFormValue, type FormValues } from "@/lib/admin/fields";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { EntryForm } from "@/components/admin/EntryForm";
import { PageTitle } from "@/components/admin/ui";
import {
    archiveEntry,
    deleteEntry,
    permanentlyDeleteEntry,
    restoreEntry,
    saveEntry,
} from "../../../actions";

interface EditEntryPageProps {
    params: Promise<{ collection: string; id: string }>;
}

export default async function EditEntryPage({ params }: EditEntryPageProps) {
    await requireAdmin();
    const { collection: slug, id: rawId } = await params;
    const id = decodeURIComponent(rawId);
    const collection = findCollection(slug);
    if (!collection) notFound();

    const idCol = getTableColumns(collection.table).id as PgColumn;
    const [row] = (await getDb()
        .select()
        .from(collection.table)
        .where(eq(idCol, id))) as Record<string, unknown>[];
    if (!row) notFound();

    const initial: FormValues = {};
    for (const f of collection.fields) {
        initial[f.name] = toFormValue(f, row[f.name]);
    }

    const lifecycleState =
        typeof row.lifecycleState === "string" ? row.lifecycleState : "live";
    const isDeleted = lifecycleState === "deleted";
    const isArchived = lifecycleState === "archive";

    return (
        <div className="max-w-3xl space-y-8">
            <PageTitle title={`Edit ${collection.singular}`} />
            <EntryForm
                fields={collection.fields}
                initial={initial}
                initialPublished={Boolean(row.published)}
                action={saveEntry.bind(null, slug, id)}
                cancelHref={`/admin/c/${slug}`}
                submitLabel="Save and update site"
            />

            <section aria-labelledby="lifecycle-title" className="space-y-4 border-t border-line pt-8">
                <h2 id="lifecycle-title" className="text-lg font-bold">
                    Lifecycle &amp; Trash
                </h2>
                <p className="text-[0.95rem] text-muted">
                    Current state: <strong className="text-ink">{lifecycleState}</strong>. Moving to trash sets{" "}
                    <code className="font-mono text-xs">lifecycle_state = &quot;deleted&quot;</code> and hides it from the site.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                    {isDeleted || isArchived ? (
                        <form action={restoreEntry.bind(null, slug, id)}>
                            <button
                                type="submit"
                                className="rounded-md border border-line bg-white px-4 py-2 font-display text-sm font-medium text-ink hover:bg-paper"
                            >
                                Restore to live
                            </button>
                        </form>
                    ) : (
                        <form action={archiveEntry.bind(null, slug, id)}>
                            <button
                                type="submit"
                                className="rounded-md border border-line bg-white px-4 py-2 font-display text-sm font-medium text-ink hover:bg-paper"
                            >
                                Archive {collection.singular}
                            </button>
                        </form>
                    )}

                    {!isDeleted ? (
                        <form action={deleteEntry.bind(null, slug, id)}>
                            <ConfirmButton
                                message={`Move this ${collection.singular} to trash? You can restore it from Trash later.`}
                            >
                                Move to trash
                            </ConfirmButton>
                        </form>
                    ) : (
                        <form action={permanentlyDeleteEntry.bind(null, slug, id)}>
                            <ConfirmButton
                                message={`Permanently delete this ${collection.singular}? This cannot be undone.`}
                            >
                                Delete permanently
                            </ConfirmButton>
                        </form>
                    )}
                </div>
            </section>
        </div>
    );
}