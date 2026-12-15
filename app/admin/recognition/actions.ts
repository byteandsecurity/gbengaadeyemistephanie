"use server";

import { revalidatePath } from "next/cache";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import * as t from "@/db/schema";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/session";

export interface RecognitionActionResult {
    ok: boolean;
    message: string;
    nonce: number;
}

export type TrackValue = "none" | "both" | "software" | "cybersecurity";

function slugify(input: string): string {
    return (
        input
            .toLowerCase()
            .normalize("NFKD")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 48) || "recognition"
    );
}

function splitLines(raw: FormDataEntryValue | null): string[] {
    if (typeof raw !== "string") return [];
    return raw
        .split(/\r?\n|,/)
        .map((line) => line.trim())
        .filter(Boolean);
}

function parseTrack(
    raw: FormDataEntryValue | null,
    fallback: TrackValue = "both",
): TrackValue {
    if (typeof raw === "string") {
        const cleaned = raw.trim().toLowerCase();
        if (
            cleaned === "none" ||
            cleaned === "both" ||
            cleaned === "software" ||
            cleaned === "cybersecurity"
        ) {
            return cleaned;
        }
    }
    return fallback;
}

function optionalText(raw: FormDataEntryValue | null): string | null {
    if (typeof raw !== "string") return null;
    const trimmed = raw.trim();
    return trimmed.length > 0 ? trimmed : null;
}

function refreshRecognitionViews() {
    revalidatePath("/", "layout");
    revalidatePath("/admin", "layout");
    revalidatePath("/admin/recognition");
    revalidatePath("/admin/c/recognition");
    revalidatePath("/software");
    revalidatePath("/cybersecurity");
    revalidatePath("/works");
}

async function uniqueCardId(base: string): Promise<string> {
    const db = getDb();
    for (let i = 1; i < 50; i++) {
        const candidate = i === 1 ? `recognition:${base}` : `recognition:${base}-${i}`;
        const existing = await db
            .select({ id: t.parentCards.id })
            .from(t.parentCards)
            .where(eq(t.parentCards.id, candidate))
            .limit(1);
        if (existing.length === 0) return candidate;
    }
    return `recognition:${base}-${Date.now().toString(36)}`;
}

async function uniqueItemId(base: string): Promise<string> {
    const db = getDb();
    for (let i = 1; i < 50; i++) {
        const candidate = i === 1 ? `rec-${base}` : `rec-${base}-${i}`;
        const existing = await db
            .select({ id: t.recognitionItems.id })
            .from(t.recognitionItems)
            .where(eq(t.recognitionItems.id, candidate))
            .limit(1);
        if (existing.length === 0) return candidate;
    }
    return `rec-${base}-${Date.now().toString(36)}`;
}

export async function createRecognitionCard(
    targetState: "live" | "archive",
    _prev: RecognitionActionResult | null,
    formData: FormData,
): Promise<RecognitionActionResult> {
    const session = await requireAdmin();
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
        return { ok: false, message: "Organization / card name is required.", nonce: Date.now() };
    }

    const db = getDb();
    const slug = slugify(name);
    const id = await uniqueCardId(slug);
    const isLive = targetState === "live";
    const track = parseTrack(formData.get("track"), "both");

    const [existingLive] = await db
        .select({ pos: t.parentCards.position })
        .from(t.parentCards)
        .where(and(eq(t.parentCards.domain, "recognition"), isNull(t.parentCards.deletedAt)))
        .orderBy(desc(t.parentCards.position))
        .limit(1);

    const nextPosition = (existingLive?.pos ?? -1) + 1;

    await db.insert(t.parentCards).values({
        id,
        domain: "recognition",
        slug,
        name,
        track,
        category: optionalText(formData.get("category")),
        context: optionalText(formData.get("context")),
        region: optionalText(formData.get("region")),
        description: String(formData.get("description") ?? "").trim(),
        tags: splitLines(formData.get("tags")),
        docUrl: optionalText(formData.get("docUrl")),
        url: optionalText(formData.get("url")),
        featured: formData.get("featured") === "on",
        lifecycleState: targetState,
        deletedAt: null,
        position: nextPosition,
        published: isLive,
    });

    await audit(
        session.user.email ?? "admin",
        "recognition.card.create",
        `recognition/${id}`,
        `created in ${targetState} (${track})`,
    );
    refreshRecognitionViews();

    return {
        ok: true,
        message: `Created "${name}" in ${isLive ? "Live" : "Archive"} (track: ${track}).`,
        nonce: Date.now(),
    };
}

export async function updateRecognitionCard(
    cardId: string,
    _prev: RecognitionActionResult | null,
    formData: FormData,
): Promise<RecognitionActionResult> {
    const session = await requireAdmin();
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
        return { ok: false, message: "Card name cannot be empty.", nonce: Date.now() };
    }

    const db = getDb();
    const [existing] = await db
        .select()
        .from(t.parentCards)
        .where(and(eq(t.parentCards.id, cardId), eq(t.parentCards.domain, "recognition")));

    if (!existing) {
        return { ok: false, message: "Recognition card not found.", nonce: Date.now() };
    }

    const now = new Date();
    const track = parseTrack(formData.get("track"), parseTrack(existing.track, "both"));

    await db
        .update(t.parentCards)
        .set({
            name,
            slug: existing.slug || slugify(name),
            track,
            category: optionalText(formData.get("category")),
            context: optionalText(formData.get("context")),
            region: optionalText(formData.get("region")),
            description: String(formData.get("description") ?? "").trim(),
            tags: splitLines(formData.get("tags")),
            docUrl: optionalText(formData.get("docUrl")),
            url: optionalText(formData.get("url")),
            featured: formData.get("featured") === "on",
            updatedAt: now,
        })
        .where(eq(t.parentCards.id, cardId));

    if (existing.name !== name) {
        await db
            .update(t.recognitionItems)
            .set({ lastCardName: name, updatedAt: now })
            .where(eq(t.recognitionItems.cardId, cardId));
    }

    await audit(session.user.email ?? "admin", "recognition.card.update", `recognition/${cardId}`);
    refreshRecognitionViews();

    return { ok: true, message: `Updated "${name}" (track: ${track}).`, nonce: Date.now() };
}

export async function setRecognitionCardState(
    cardId: string,
    nextState: "live" | "archive" | "deleted",
): Promise<void> {
    const session = await requireAdmin();
    const db = getDb();
    const now = new Date();
    const isLive = nextState === "live";

    await db
        .update(t.parentCards)
        .set({
            lifecycleState: nextState,
            deletedAt: nextState === "deleted" ? now : null,
            published: isLive,
            updatedAt: now,
        })
        .where(and(eq(t.parentCards.id, cardId), eq(t.parentCards.domain, "recognition")));

    await audit(
        session.user.email ?? "admin",
        `recognition.card.${nextState}`,
        `recognition/${cardId}`,
    );
    refreshRecognitionViews();
}

export async function permanentlyDeleteRecognitionCard(cardId: string): Promise<void> {
    const session = await requireAdmin();
    const db = getDb();

    const [card] = await db
        .select({ name: t.parentCards.name })
        .from(t.parentCards)
        .where(and(eq(t.parentCards.id, cardId), eq(t.parentCards.domain, "recognition")));

    if (card) {
        await db
            .update(t.recognitionItems)
            .set({ lastCardName: card.name })
            .where(eq(t.recognitionItems.cardId, cardId));
    }

    await db
        .delete(t.parentCards)
        .where(and(eq(t.parentCards.id, cardId), eq(t.parentCards.domain, "recognition")));

    await audit(
        session.user.email ?? "admin",
        "recognition.card.purge",
        `recognition/${cardId}`,
    );
    refreshRecognitionViews();
}

export async function createRecognitionItem(
    cardId: string,
    _prev: RecognitionActionResult | null,
    formData: FormData,
): Promise<RecognitionActionResult> {
    const session = await requireAdmin();
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
        return { ok: false, message: "Recognition title is required.", nonce: Date.now() };
    }

    const db = getDb();
    const [card] = await db
        .select()
        .from(t.parentCards)
        .where(and(eq(t.parentCards.id, cardId), eq(t.parentCards.domain, "recognition")));

    if (!card) {
        return { ok: false, message: "Parent card not found.", nonce: Date.now() };
    }

    const id = await uniqueItemId(slugify(title));
    const published = formData.get("published") === "on";
    const itemState = card.lifecycleState === "deleted" ? "deleted" : card.lifecycleState;
    const parentTrack = parseTrack(card.track, "both");
    const track = parseTrack(formData.get("track"), parentTrack);
    const additionalDocs = splitLines(
        formData.get("additionalDocsText") ?? formData.get("additionalDocs"),
    );

    await db.insert(t.recognitionItems).values({
        id,
        cardId: card.id,
        lastCardName: card.name,
        title,
        issuer: optionalText(formData.get("issuer")) ?? card.name,
        track,
        year: optionalText(formData.get("year")),
        recognitionType: optionalText(formData.get("recognitionType")),
        description: optionalText(formData.get("description")),
        imageUrl: optionalText(formData.get("imageUrl")),
        url: optionalText(formData.get("url")),
        docUrl: optionalText(formData.get("docUrl")),
        additionalDocs,
        externalUrl: optionalText(formData.get("externalUrl")),
        featured: formData.get("featured") === "on",
        lifecycleState: itemState,
        deletedAt: itemState === "deleted" ? new Date() : null,
        published: itemState === "live" ? published : false,
    });

    await audit(
        session.user.email ?? "admin",
        "recognition.item.create",
        `recognition/${cardId}/${id}`,
    );
    refreshRecognitionViews();

    return { ok: true, message: `Added "${title}" to ${card.name} (track: ${track}).`, nonce: Date.now() };
}

export async function updateRecognitionItem(
    itemId: string,
    _prev: RecognitionActionResult | null,
    formData: FormData,
): Promise<RecognitionActionResult> {
    const session = await requireAdmin();
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
        return { ok: false, message: "Recognition title is required.", nonce: Date.now() };
    }

    const db = getDb();
    const [existing] = await db
        .select()
        .from(t.recognitionItems)
        .where(eq(t.recognitionItems.id, itemId));

    if (!existing) {
        return { ok: false, message: "Recognition item not found.", nonce: Date.now() };
    }

    const track = parseTrack(formData.get("track"), parseTrack(existing.track, "both"));
    const additionalDocs = splitLines(
        formData.get("additionalDocsText") ?? formData.get("additionalDocs"),
    );

    await db
        .update(t.recognitionItems)
        .set({
            title,
            issuer: optionalText(formData.get("issuer")),
            track,
            year: optionalText(formData.get("year")),
            recognitionType: optionalText(formData.get("recognitionType")),
            description: optionalText(formData.get("description")),
            imageUrl: optionalText(formData.get("imageUrl")),
            url: optionalText(formData.get("url")),
            docUrl: optionalText(formData.get("docUrl")),
            additionalDocs,
            externalUrl: optionalText(formData.get("externalUrl")),
            featured: formData.get("featured") === "on",
            published: formData.get("published") === "on",
            updatedAt: new Date(),
        })
        .where(eq(t.recognitionItems.id, itemId));

    await audit(
        session.user.email ?? "admin",
        "recognition.item.update",
        `recognition/${itemId}`,
    );
    refreshRecognitionViews();

    return { ok: true, message: `Updated "${title}" (track: ${track}).`, nonce: Date.now() };
}

export async function setRecognitionItemState(
    itemId: string,
    nextState: "live" | "archive" | "deleted",
): Promise<void> {
    const session = await requireAdmin();
    const now = new Date();
    await getDb()
        .update(t.recognitionItems)
        .set({
            lifecycleState: nextState,
            deletedAt: nextState === "deleted" ? now : null,
            published: nextState === "live",
            updatedAt: now,
        })
        .where(eq(t.recognitionItems.id, itemId));

    await audit(
        session.user.email ?? "admin",
        `recognition.item.${nextState}`,
        `recognition/${itemId}`,
    );
    refreshRecognitionViews();
}

export async function moveRecognitionItemToCard(
    itemId: string,
    targetCardId: string,
    restoreToLive = true,
): Promise<void> {
    const session = await requireAdmin();
    const db = getDb();
    const [card] = await db
        .select()
        .from(t.parentCards)
        .where(and(eq(t.parentCards.id, targetCardId), eq(t.parentCards.domain, "recognition")));

    if (!card) return;

    const state = restoreToLive && card.lifecycleState !== "deleted" ? "live" : card.lifecycleState;

    await db
        .update(t.recognitionItems)
        .set({
            cardId: card.id,
            lastCardName: card.name,
            lifecycleState: state,
            deletedAt: state === "deleted" ? new Date() : null,
            published: state === "live",
            updatedAt: new Date(),
        })
        .where(eq(t.recognitionItems.id, itemId));

    await audit(
        session.user.email ?? "admin",
        "recognition.item.move",
        `recognition/${itemId} -> ${targetCardId}`,
    );
    refreshRecognitionViews();
}

export async function permanentlyDeleteRecognitionItem(itemId: string): Promise<void> {
    const session = await requireAdmin();
    await getDb().delete(t.recognitionItems).where(eq(t.recognitionItems.id, itemId));
    await audit(
        session.user.email ?? "admin",
        "recognition.item.purge",
        `recognition/${itemId}`,
    );
    refreshRecognitionViews();
}

export async function listRecognitionData() {
    const db = getDb();
    const [cards, items] = await Promise.all([
        db
            .select()
            .from(t.parentCards)
            .where(eq(t.parentCards.domain, "recognition"))
            .orderBy(asc(t.parentCards.position), asc(t.parentCards.createdAt)),
        db
            .select()
            .from(t.recognitionItems)
            .orderBy(asc(t.recognitionItems.position), asc(t.recognitionItems.createdAt)),
    ]);

    return { cards, items };
}