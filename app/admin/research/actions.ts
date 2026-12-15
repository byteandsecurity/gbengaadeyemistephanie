"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { parentCards, researchItems } from "@/db/schema";

export interface ResearchActionResult {
    ok: boolean;
    message: string;
    nonce: number;
}

export type TrackValue = "none" | "both" | "software" | "cybersecurity";

function nextNonce(): number {
    return Date.now() + Math.floor(Math.random() * 1000);
}

function slugify(value: string): string {
    const base = value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return base || `research-${Date.now()}`;
}

function parseLines(raw: FormDataEntryValue | null): string[] {
    if (typeof raw !== "string") return [];
    return raw
        .split(/\r?\n|,/)
        .map((t) => t.trim())
        .filter(Boolean);
}

function parseTrack(raw: FormDataEntryValue | null, fallback: TrackValue = "both"): TrackValue {
    if (raw === "none" || raw === "both" || raw === "software" || raw === "cybersecurity") {
        return raw;
    }
    return fallback;
}

function strOrUndef(fd: FormData, key: string): string | undefined {
    const val = fd.get(key);
    if (typeof val !== "string") return undefined;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : undefined;
}

function revalidateResearchViews() {
    revalidatePath("/admin");
    revalidatePath("/admin/research");
    revalidatePath("/admin/c/research");
    revalidatePath("/software");
    revalidatePath("/cybersecurity");
    revalidatePath("/works");
}

export async function listResearchData() {
    const db = getDb();
    const [cards, items] = await Promise.all([
        db
            .select()
            .from(parentCards)
            .where(eq(parentCards.domain, "research")),
        db.select().from(researchItems),
    ]);

    return { cards, items };
}

export async function createResearchCard(
    targetState: "live" | "archive",
    _prev: ResearchActionResult | null,
    formData: FormData,
): Promise<ResearchActionResult> {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
        return {
            ok: false,
            message: "Research group / card name is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const now = new Date();
    const id = crypto.randomUUID();
    const track = parseTrack(formData.get("track"), "both");

    await db.insert(parentCards).values({
        id,
        domain: "research",
        name,
        slug: `${slugify(name)}-${id.slice(0, 6)}`,
        track,
        category: strOrUndef(formData, "category"),
        context: strOrUndef(formData, "context"),
        region: strOrUndef(formData, "region"),
        description: String(formData.get("description") ?? "").trim(),
        tags: parseLines(formData.get("tags")),
        url: strOrUndef(formData, "url"),
        featured: formData.get("featured") === "on",
        lifecycleState: targetState,
        position: 0,
        published: targetState === "live",
        createdAt: now,
        updatedAt: now,
    });

    revalidateResearchViews();
    return {
        ok: true,
        message: `Created "${name}" in ${targetState}.`,
        nonce: nextNonce(),
    };
}

export async function updateResearchCard(
    cardId: string,
    _prev: ResearchActionResult | null,
    formData: FormData,
): Promise<ResearchActionResult> {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
        return { ok: false, message: "Card name is required.", nonce: nextNonce() };
    }

    const db = getDb();
    const [existing] = await db
        .select()
        .from(parentCards)
        .where(eq(parentCards.id, cardId));

    const track = parseTrack(formData.get("track"), parseTrack(existing?.track, "both"));

    await db
        .update(parentCards)
        .set({
            name,
            track,
            category: strOrUndef(formData, "category"),
            context: strOrUndef(formData, "context"),
            region: strOrUndef(formData, "region"),
            description: String(formData.get("description") ?? "").trim(),
            tags: parseLines(formData.get("tags")),
            url: strOrUndef(formData, "url"),
            featured: formData.get("featured") === "on",
            updatedAt: new Date(),
        })
        .where(eq(parentCards.id, cardId));

    revalidateResearchViews();
    return { ok: true, message: "Research card updated.", nonce: nextNonce() };
}

export async function setResearchCardState(
    cardId: string,
    nextState: "live" | "archive" | "deleted",
): Promise<void> {
    const db = getDb();
    await db
        .update(parentCards)
        .set({
            lifecycleState: nextState,
            deletedAt: nextState === "deleted" ? new Date() : undefined,
            published: nextState === "live",
            updatedAt: new Date(),
        })
        .where(eq(parentCards.id, cardId));

    revalidateResearchViews();
}

export async function permanentlyDeleteResearchCard(cardId: string): Promise<void> {
    const db = getDb();
    await db.delete(parentCards).where(eq(parentCards.id, cardId));
    revalidateResearchViews();
}

export async function createResearchItem(
    cardId: string,
    _prev: ResearchActionResult | null,
    formData: FormData,
): Promise<ResearchActionResult> {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
        return {
            ok: false,
            message: "Research title is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const [parent] = await db
        .select()
        .from(parentCards)
        .where(eq(parentCards.id, cardId));

    const context =
        String(formData.get("context") ?? "").trim() ||
        parent?.context ||
        parent?.name ||
        "Research";
    const summary =
        String(formData.get("summary") ?? "").trim() ||
        parent?.description ||
        title;

    const now = new Date();
    const id = crypto.randomUUID();
    const published = formData.get("published") === "on";
    const parentTrack = parseTrack(parent?.track, "both");
    const track = parseTrack(formData.get("track"), parentTrack);
    const additionalDocs = parseLines(
        formData.get("extraDocs") ?? formData.get("additionalDocsText") ?? formData.get("additionalDocs"),
    );

    await db.insert(researchItems).values({
        id,
        cardId,
        lastCardName: parent?.name ?? undefined,
        title,
        context,
        track,
        year: strOrUndef(formData, "year"),
        tag: strOrUndef(formData, "tag"),
        summary,
        docUrl: strOrUndef(formData, "docUrl"),
        additionalDocs,
        externalUrl: strOrUndef(formData, "externalUrl"),
        url: strOrUndef(formData, "url"),
        pages: parseLines(formData.get("pages")),
        featured: formData.get("featured") === "on",
        lifecycleState: "live",
        position: 0,
        published,
        createdAt: now,
        updatedAt: now,
    });

    revalidateResearchViews();
    return { ok: true, message: `Added "${title}".`, nonce: nextNonce() };
}

export async function updateResearchItem(
    itemId: string,
    _prev: ResearchActionResult | null,
    formData: FormData,
): Promise<ResearchActionResult> {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
        return {
            ok: false,
            message: "Research title is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const [existing] = await db
        .select()
        .from(researchItems)
        .where(eq(researchItems.id, itemId));

    const context =
        String(formData.get("context") ?? "").trim() ||
        existing?.context ||
        "Research";
    const summary =
        String(formData.get("summary") ?? "").trim() ||
        existing?.summary ||
        title;

    const published = formData.get("published") === "on";
    const track = parseTrack(formData.get("track"), parseTrack(existing?.track, "both"));
    const additionalDocs = parseLines(
        formData.get("extraDocs") ?? formData.get("additionalDocsText") ?? formData.get("additionalDocs"),
    );

    await db
        .update(researchItems)
        .set({
            title,
            context,
            track,
            year: strOrUndef(formData, "year"),
            tag: strOrUndef(formData, "tag"),
            summary,
            docUrl: strOrUndef(formData, "docUrl"),
            additionalDocs,
            externalUrl: strOrUndef(formData, "externalUrl"),
            url: strOrUndef(formData, "url"),
            pages: parseLines(formData.get("pages")),
            featured: formData.get("featured") === "on",
            published,
            updatedAt: new Date(),
        })
        .where(eq(researchItems.id, itemId));

    revalidateResearchViews();
    return { ok: true, message: "Research entry updated.", nonce: nextNonce() };
}

export async function setResearchItemState(
    itemId: string,
    nextState: "live" | "archive" | "deleted",
): Promise<void> {
    const db = getDb();
    await db
        .update(researchItems)
        .set({
            lifecycleState: nextState,
            deletedAt: nextState === "deleted" ? new Date() : undefined,
            published: nextState === "live",
            updatedAt: new Date(),
        })
        .where(eq(researchItems.id, itemId));

    revalidateResearchViews();
}

export async function moveResearchItemToCard(
    itemId: string,
    targetCardId: string,
    restoreToLive: boolean,
): Promise<void> {
    const db = getDb();
    const [targetCard] = await db
        .select()
        .from(parentCards)
        .where(eq(parentCards.id, targetCardId));

    await db
        .update(researchItems)
        .set({
            cardId: targetCardId,
            lastCardName: targetCard?.name ?? undefined,
            ...(restoreToLive
                ? { lifecycleState: "live", deletedAt: undefined, published: true }
                : {}),
            updatedAt: new Date(),
        })
        .where(eq(researchItems.id, itemId));

    revalidateResearchViews();
}

export async function permanentlyDeleteResearchItem(itemId: string): Promise<void> {
    const db = getDb();
    await db.delete(researchItems).where(eq(researchItems.id, itemId));
    revalidateResearchViews();
}