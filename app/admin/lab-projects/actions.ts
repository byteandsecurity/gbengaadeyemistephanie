"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { labProjectItems, parentCards } from "@/db/schema";

export interface LabActionResult {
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
    return base || `lab-${Date.now()}`;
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

function intOrDefault(fd: FormData, key: string, fallback: number): number {
    const raw = fd.get(key);
    if (typeof raw !== "string") return fallback;
    const parsed = Number.parseInt(raw.trim(), 10);
    return Number.isNaN(parsed) ? fallback : parsed;
}

function revalidateLabViews() {
    revalidatePath("/admin");
    revalidatePath("/admin/labs");
    revalidatePath("/admin/lab-projects");
    revalidatePath("/admin/c/labs");
    revalidatePath("/admin/c/lab-projects");
    revalidatePath("/software");
    revalidatePath("/cybersecurity");
    revalidatePath("/works");
}

export async function listLabProjectsData() {
    const db = getDb();
    const [cards, items] = await Promise.all([
        db
            .select()
            .from(parentCards)
            .where(eq(parentCards.domain, "lab_projects")),
        db.select().from(labProjectItems),
    ]);

    return { cards, items };
}

export async function createLabCard(
    targetState: "live" | "archive",
    _prev: LabActionResult | null,
    formData: FormData,
): Promise<LabActionResult> {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
        return {
            ok: false,
            message: "Lab card / group name is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const now = new Date();
    const id = crypto.randomUUID();
    const track = parseTrack(formData.get("track"), "both");

    await db.insert(parentCards).values({
        id,
        domain: "lab_projects",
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

    revalidateLabViews();
    return {
        ok: true,
        message: `Created "${name}" in ${targetState}.`,
        nonce: nextNonce(),
    };
}

export async function updateLabCard(
    cardId: string,
    _prev: LabActionResult | null,
    formData: FormData,
): Promise<LabActionResult> {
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

    revalidateLabViews();
    return { ok: true, message: "Lab card updated.", nonce: nextNonce() };
}

export async function setLabCardState(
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

    revalidateLabViews();
}

export async function permanentlyDeleteLabCard(cardId: string): Promise<void> {
    const db = getDb();
    await db.delete(parentCards).where(eq(parentCards.id, cardId));
    revalidateLabViews();
}

export async function createLabItem(
    cardId: string,
    _prev: LabActionResult | null,
    formData: FormData,
): Promise<LabActionResult> {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
        return {
            ok: false,
            message: "Lab project title is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const [parent] = await db
        .select()
        .from(parentCards)
        .where(eq(parentCards.id, cardId));

    const groupName =
        String(formData.get("groupName") ?? "").trim() ||
        parent?.name ||
        "General Lab";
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
        formData.get("additionalDocsText") ?? formData.get("additionalDocs"),
    );

    await db.insert(labProjectItems).values({
        id,
        cardId,
        lastCardName: parent?.name ?? undefined,
        projectNumber: intOrDefault(formData, "projectNumber", 1),
        title,
        labType: strOrUndef(formData, "labType"),
        groupName,
        track,
        summary,
        skills: parseLines(formData.get("skills")),
        docUrl: strOrUndef(formData, "docUrl"),
        additionalDocs,
        repoUrl: strOrUndef(formData, "repoUrl"),
        externalUrl: strOrUndef(formData, "externalUrl"),
        url: strOrUndef(formData, "url"),
        featured: formData.get("featured") === "on",
        lifecycleState: "live",
        position: 0,
        published,
        createdAt: now,
        updatedAt: now,
    });

    revalidateLabViews();
    return { ok: true, message: `Added "${title}".`, nonce: nextNonce() };
}

export async function updateLabItem(
    itemId: string,
    _prev: LabActionResult | null,
    formData: FormData,
): Promise<LabActionResult> {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
        return {
            ok: false,
            message: "Lab project title is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const [existing] = await db
        .select()
        .from(labProjectItems)
        .where(eq(labProjectItems.id, itemId));

    const groupName =
        String(formData.get("groupName") ?? "").trim() ||
        existing?.groupName ||
        "General Lab";
    const summary =
        String(formData.get("summary") ?? "").trim() ||
        existing?.summary ||
        title;

    const published = formData.get("published") === "on";
    const track = parseTrack(formData.get("track"), parseTrack(existing?.track, "both"));
    const additionalDocs = parseLines(
        formData.get("additionalDocsText") ?? formData.get("additionalDocs"),
    );

    await db
        .update(labProjectItems)
        .set({
            projectNumber: intOrDefault(
                formData,
                "projectNumber",
                existing?.projectNumber ?? 1,
            ),
            title,
            labType: strOrUndef(formData, "labType"),
            groupName,
            track,
            summary,
            skills: parseLines(formData.get("skills")),
            docUrl: strOrUndef(formData, "docUrl"),
            additionalDocs,
            repoUrl: strOrUndef(formData, "repoUrl"),
            externalUrl: strOrUndef(formData, "externalUrl"),
            url: strOrUndef(formData, "url"),
            featured: formData.get("featured") === "on",
            published,
            updatedAt: new Date(),
        })
        .where(eq(labProjectItems.id, itemId));

    revalidateLabViews();
    return { ok: true, message: "Lab project updated.", nonce: nextNonce() };
}

export async function setLabItemState(
    itemId: string,
    nextState: "live" | "archive" | "deleted",
): Promise<void> {
    const db = getDb();
    await db
        .update(labProjectItems)
        .set({
            lifecycleState: nextState,
            deletedAt: nextState === "deleted" ? new Date() : undefined,
            published: nextState === "live",
            updatedAt: new Date(),
        })
        .where(eq(labProjectItems.id, itemId));

    revalidateLabViews();
}

export async function moveLabItemToCard(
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
        .update(labProjectItems)
        .set({
            cardId: targetCardId,
            lastCardName: targetCard?.name ?? undefined,
            ...(restoreToLive
                ? { lifecycleState: "live", deletedAt: undefined, published: true }
                : {}),
            updatedAt: new Date(),
        })
        .where(eq(labProjectItems.id, itemId));

    revalidateLabViews();
}

export async function permanentlyDeleteLabItem(itemId: string): Promise<void> {
    const db = getDb();
    await db.delete(labProjectItems).where(eq(labProjectItems.id, itemId));
    revalidateLabViews();
}