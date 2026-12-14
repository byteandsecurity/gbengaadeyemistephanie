"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { eq, getTableColumns } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { getDb } from "@/db";
import * as t from "@/db/schema";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/session";
import { findCollection, profileFields } from "@/lib/admin/collections";
import { readForm, validate, type Field, type FormValues } from "@/lib/admin/fields";

export interface FormState {
  errors?: Record<string, string>;
  values?: FormValues;
  published?: boolean;
  message?: string;
  /** Changes on every submit so the form re-fills with what was typed */
  nonce?: number;
}

const ABOUT_EXTRA_FIELDS: Field[] = [
  { name: "aboutBadge", label: "About hero badge", type: "text" },
  { name: "aboutHeadline", label: "About hero headline", type: "text", max: 180 },
  { name: "portraitRole", label: "Portrait caption role", type: "text" },
  { name: "brandBadge", label: "Brand framework badge", type: "text" },
  { name: "brandTitle", label: "Brand section title", type: "text" },
  { name: "brandHeading", label: "Brand section heading", type: "text" },
  { name: "brandMission", label: "Brand mission statement", type: "textarea", rows: 2 },
  { name: "brandPillars", label: "Brand pillars", type: "lines", rows: 6 },
  { name: "brandLogoUrl", label: "Brand logo URL", type: "url" }
];

function getAllProfileFields(): Field[] {
  const existingNames = new Set(profileFields.map((f) => f.name));
  return [
    ...profileFields,
    ...ABOUT_EXTRA_FIELDS.filter((f) => !existingNames.has(f.name)),
  ];
}

function idColumn(table: PgTable): PgColumn {
  return getTableColumns(table).id as PgColumn;
}

function hasColumn(table: PgTable, columnName: string): boolean {
  return columnName in getTableColumns(table);
}

function slugify(text: string): string {
  return (
      text
          .toLowerCase()
          .normalize("NFKD")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 48) || "item"
  );
}

async function uniqueId(table: PgTable, base: string): Promise<string> {
  const db = getDb();
  const col = idColumn(table);
  for (let n = 1; n < 50; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const rows = await db.select({ id: col }).from(table).where(eq(col, candidate)).limit(1);
    if (rows.length === 0) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

function changedFields(
    fields: Field[],
    existing: Record<string, unknown>,
    next: Record<string, unknown>,
): string[] {
  return fields
      .filter((f) => JSON.stringify(existing[f.name] ?? null) !== JSON.stringify(next[f.name] ?? null))
      .map((f) => f.name);
}

/** Make the public pages and admin views pick up changes immediately. */
function refreshSite() {
  revalidatePath("/", "layout");
  revalidatePath("/about");
  revalidatePath("/admin", "layout");
}

export async function saveEntry(
    slug: string,
    id: string | null,
    _prev: FormState,
    formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();
  const collection = findCollection(slug);
  if (!collection) notFound();

  const raw = readForm(formData, collection.fields);
  const published = formData.get("published") === "on";
  const result = validate(collection.fields, raw);
  if (!result.ok) {
    return {
      errors: result.errors,
      values: raw,
      published,
      nonce: Date.now(),
      message: "Some fields need attention.",
    };
  }

  const db = getDb();
  const table = collection.table;
  const idCol = idColumn(table);
  const actor = session.user.email ?? "admin";

  if (id) {
    const [existing] = await db.select().from(table).where(eq(idCol, id));
    if (!existing) notFound();
    const changed = changedFields(
        collection.fields,
        existing as Record<string, unknown>,
        result.values,
    );
    if ((existing as { published?: boolean }).published !== published) changed.push("published");

    const updatePayload: Record<string, unknown> = {
      ...result.values,
      published,
    };
    if (hasColumn(table, "updatedAt")) {
      updatePayload.updatedAt = new Date();
    }

    await db
        .update(table)
        .set(updatePayload as never)
        .where(eq(idCol, id));

    await audit(
        actor,
        "item.update",
        `${slug}/${id}`,
        changed.length ? `changed: ${changed.join(", ")}` : "no changes",
    );
  } else {
    const titleText = String(result.values[collection.titleField] ?? "item");
    const targetId = await uniqueId(table, slugify(titleText));
    const insertPayload: Record<string, unknown> = {
      id: targetId,
      ...result.values,
      published,
    };

    if (hasColumn(table, "slug") && !insertPayload.slug) {
      insertPayload.slug = slugify(titleText);
    }
    if (hasColumn(table, "tier") && !insertPayload.tier) {
      insertPayload.tier = "featured";
    }
    if (hasColumn(table, "lifecycleState") && !insertPayload.lifecycleState) {
      insertPayload.lifecycleState = "live";
    }

    await db.insert(table).values(insertPayload as never);
    await audit(actor, "item.create", `${slug}/${targetId}`);
  }

  refreshSite();
  redirect(`/admin/c/${slug}?notice=${id ? "saved" : "created"}`);
}

/** Soft-deletes an entry by setting lifecycle_state = 'deleted' (30-day retention). */
export async function deleteEntry(slug: string, id: string): Promise<void> {
  const session = await requireAdmin();
  const collection = findCollection(slug);
  if (!collection) notFound();

  const table = collection.table;
  const actor = session.user.email ?? "admin";
  const payload: Record<string, unknown> = { published: false };

  if (hasColumn(table, "lifecycleState")) {
    payload.lifecycleState = "deleted";
  }
  if (hasColumn(table, "deletedAt")) {
    payload.deletedAt = new Date();
  }
  if (hasColumn(table, "updatedAt")) {
    payload.updatedAt = new Date();
  }

  await getDb()
      .update(table)
      .set(payload as never)
      .where(eq(idColumn(table), id));

  await audit(actor, "item.trash", `${slug}/${id}`, "moved to trash (lifecycle_state: deleted)");
  refreshSite();
  redirect(`/admin/c/${slug}?notice=deleted`);
}

export async function archiveEntry(slug: string, id: string): Promise<void> {
  const session = await requireAdmin();
  const collection = findCollection(slug);
  if (!collection) notFound();

  const table = collection.table;
  const payload: Record<string, unknown> = { published: false };
  if (hasColumn(table, "lifecycleState")) payload.lifecycleState = "archive";
  if (hasColumn(table, "updatedAt")) payload.updatedAt = new Date();

  await getDb()
      .update(table)
      .set(payload as never)
      .where(eq(idColumn(table), id));

  await audit(session.user.email ?? "admin", "item.archive", `${slug}/${id}`);
  refreshSite();
  redirect(`/admin/c/${slug}?notice=archived`);
}

export async function restoreEntry(slug: string, id: string): Promise<void> {
  const session = await requireAdmin();
  const collection = findCollection(slug);
  if (!collection) notFound();

  const table = collection.table;
  const payload: Record<string, unknown> = { published: true };
  if (hasColumn(table, "lifecycleState")) payload.lifecycleState = "live";
  if (hasColumn(table, "deletedAt")) payload.deletedAt = null;
  if (hasColumn(table, "updatedAt")) payload.updatedAt = new Date();

  await getDb()
      .update(table)
      .set(payload as never)
      .where(eq(idColumn(table), id));

  await audit(session.user.email ?? "admin", "item.restore", `${slug}/${id}`);
  refreshSite();
  redirect(`/admin/c/${slug}?notice=restored`);
}

export async function permanentlyDeleteEntry(slug: string, id: string): Promise<void> {
  const session = await requireAdmin();
  const collection = findCollection(slug);
  if (!collection) notFound();

  await getDb().delete(collection.table).where(eq(idColumn(collection.table), id));
  await audit(session.user.email ?? "admin", "item.delete_permanent", `${slug}/${id}`);
  refreshSite();
  redirect(`/admin/c/${slug}?notice=purged`);
}

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireAdmin();
  const allFields = getAllProfileFields();
  const raw = readForm(formData, allFields);
  const result = validate(allFields, raw);
  if (!result.ok) {
    return {
      errors: result.errors,
      values: raw,
      nonce: Date.now(),
      message: "Some fields need attention.",
    };
  }

  const db = getDb();
  const actor = session.user.email ?? "admin";
  const [existing] = await db.select().from(t.profile).where(eq(t.profile.id, 1));
  const changed = existing
      ? changedFields(allFields, existing as Record<string, unknown>, result.values)
      : ["created"];

  const values = { ...result.values, updatedAt: new Date() } as never;
  await db
      .insert(t.profile)
      .values({ id: 1, ...(values as object) } as never)
      .onConflictDoUpdate({ target: t.profile.id, set: values });

  await audit(
      actor,
      "profile.update",
      "profile",
      changed.length ? `changed: ${changed.join(", ")}` : "no changes",
  );

  refreshSite();
  return { message: "Saved. The site has been updated.", values: raw, nonce: Date.now() };
}

export type ProfileSectionKey =
    | "about"
    | "basic"
    | "media"
    | "contact"
    | "focus"
    | "software"
    | "security"
    | "brand";

const PROFILE_SECTION_FIELDS: Record<ProfileSectionKey, string[]> = {
  about: [
    "aboutBadge",
    "aboutHeadline",
    "portraitRole",
    "brandBadge",
    "brandTitle",
    "brandHeading",
    "brandMission",
    "brandPillars",
    "brandLogoUrl"
  ],
  basic: ["name", "shortName", "headline", "intro", "about"],
  media: ["avatarUrl", "cvDocUrl"],
  contact: ["email", "linkedin", "github", "socialLinks"],
  focus: ["focusAreas"],
  software: ["softwareTitle", "softwareLead", "softwareProof", "softwareCta"],
  security: ["securityTitle", "securityLead", "securityProof", "securityCta"],
  brand: ["brandGithub", "brandLinks"],
};

export async function saveProfileSection(
    section: ProfileSectionKey,
    _prev: FormState,
    formData: FormData,
): Promise<FormState> {
  const session = await requireAdmin();
  const allowedNames = PROFILE_SECTION_FIELDS[section];
  if (!allowedNames) {
    return { message: "Unknown profile section.", nonce: Date.now() };
  }

  const allFields = getAllProfileFields();
  const sectionFields = allFields.filter((f) => allowedNames.includes(f.name));
  const raw = readForm(formData, sectionFields);
  const result = validate(sectionFields, raw);

  if (!result.ok) {
    return {
      errors: result.errors,
      values: raw,
      nonce: Date.now(),
      message: "Please fix the highlighted fields in this section.",
    };
  }

  const db = getDb();
  const actor = session.user.email ?? "admin";
  const [existing] = await db.select().from(t.profile).where(eq(t.profile.id, 1));

  const changed = existing
      ? changedFields(sectionFields, existing as Record<string, unknown>, result.values)
      : allowedNames;

  // Merge with existing profile row so untouched sections remain intact
  const mergedValues = {
    ...(existing ?? {}),
    ...result.values,
    updatedAt: new Date(),
  };
  delete (mergedValues as { id?: unknown }).id;

  await db
      .insert(t.profile)
      .values({ id: 1, ...(mergedValues as object) } as never)
      .onConflictDoUpdate({
        target: t.profile.id,
        set: { ...result.values, updatedAt: new Date() } as never,
      });

  await audit(
      actor,
      "profile.update",
      `profile:${section}`,
      changed.length ? `changed: ${changed.join(", ")}` : "no changes",
  );

  refreshSite();
  return {
    message: "Section saved and live site updated.",
    values: raw,
    nonce: Date.now(),
  };
}