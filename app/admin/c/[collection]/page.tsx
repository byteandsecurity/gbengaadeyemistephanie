import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { findCollection } from "@/lib/admin/collections";
import { listRecognitionData } from "@/app/admin/recognition/actions";
import { RecognitionWorkspace } from "@/components/admin/recognition/RecognitionWorkspace";
import { PageTitle } from "@/components/admin/ui";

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