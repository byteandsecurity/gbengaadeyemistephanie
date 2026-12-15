"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { credentialItems, parentCards } from "@/db/schema";

export interface CredentialActionResult {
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
    return base || `credential-${Date.now()}`;
}

function parseLinesOrComma(raw: FormDataEntryValue | null): string[] {
    if (typeof raw !== "string") return [];
    return raw
        .split(/\r?\n|,/)
        .map((t) => t.trim())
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
            cleaned === "software" ||
            cleaned === "cybersecurity" ||
            cleaned === "both"
        ) {
            return cleaned;
        }
    }
    return fallback;
}

function strOrUndef(fd: FormData, key: string): string | undefined {
    const val = fd.get(key);
    if (typeof val !== "string") return undefined;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : undefined;
}

function strOrNull(fd: FormData, key: string): string | null {
    const val = fd.get(key);
    if (typeof val !== "string") return null;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
}

function revalidateCredentialViews() {
    revalidatePath("/admin");
    revalidatePath("/admin/credentials");
    revalidatePath("/admin/c/credentials");
    revalidatePath("/software");
    revalidatePath("/cybersecurity");
    revalidatePath("/works");
}

export async function listCredentialsData() {
    const db = getDb();
    const [cards, items] = await Promise.all([
        db
            .select()
            .from(parentCards)
            .where(eq(parentCards.domain, "credentials")),
        db.select().from(credentialItems),
    ]);

    return { cards, items };
}

export async function createCredentialCard(
    targetState: "live" | "archive",
    _prev: CredentialActionResult | null,
    formData: FormData,
): Promise<CredentialActionResult> {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
        return {
            ok: false,
            message: "Issuer / Card name is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const now = new Date();
    const id = crypto.randomUUID();
    const track = parseTrack(formData.get("track"), "both");

    await db.insert(parentCards).values({
        id,
        domain: "credentials",
        name,
        slug: `${slugify(name)}-${id.slice(0, 6)}`,
        track,
        category: strOrNull(formData, "category"),
        context: strOrNull(formData, "context"),
        region: strOrNull(formData, "region"),
        description: String(formData.get("description") ?? "").trim(),
        tags: parseLinesOrComma(formData.get("tags")),
        docUrl: null,
        url: strOrNull(formData, "url"),
        featured: formData.get("featured") === "on",
        lifecycleState: targetState,
        deletedAt: null,
        position: 0,
        published: targetState === "live",
        createdAt: now,
        updatedAt: now,
    });

    revalidateCredentialViews();
    return {
        ok: true,
        message: `Created "${name}" in ${targetState} (track: ${track}).`,
        nonce: nextNonce(),
    };
}

export async function updateCredentialCard(
    cardId: string,
    _prev: CredentialActionResult | null,
    formData: FormData,
): Promise<CredentialActionResult> {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
        return {
            ok: false,
            message: "Card name is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const track = parseTrack(formData.get("track"), "both");

    await db
        .update(parentCards)
        .set({
            name,
            track,
            category: strOrNull(formData, "category"),
            context: strOrNull(formData, "context"),
            region: strOrNull(formData, "region"),
            description: String(formData.get("description") ?? "").trim(),
            tags: parseLinesOrComma(formData.get("tags")),
            url: strOrNull(formData, "url"),
            featured: formData.get("featured") === "on",
            updatedAt: new Date(),
        })
        .where(eq(parentCards.id, cardId));

    revalidateCredentialViews();
    return {
        ok: true,
        message: `Credential card updated (track: ${track}).`,
        nonce: nextNonce(),
    };
}

export async function setCredentialCardState(
    cardId: string,
    nextState: "live" | "archive" | "deleted",
): Promise<void> {
    const db = getDb();
    await db
        .update(parentCards)
        .set({
            lifecycleState: nextState,
            deletedAt: nextState === "deleted" ? new Date() : null,
            published: nextState === "live",
            updatedAt: new Date(),
        })
        .where(eq(parentCards.id, cardId));

    revalidateCredentialViews();
}

export async function permanentlyDeleteCredentialCard(
    cardId: string,
): Promise<void> {
    const db = getDb();
    await db.delete(parentCards).where(eq(parentCards.id, cardId));
    revalidateCredentialViews();
}

export async function createCredentialItem(
    cardId: string,
    _prev: CredentialActionResult | null,
    formData: FormData,
): Promise<CredentialActionResult> {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
        return {
            ok: false,
            message: "Credential title is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const [parent] = await db
        .select()
        .from(parentCards)
        .where(eq(parentCards.id, cardId));

    const now = new Date();
    const id = crypto.randomUUID();
    const published = formData.get("published") === "on";
    const parentTrack = parseTrack(parent?.track, "both");
    const track = parseTrack(formData.get("track"), parentTrack);
    const additionalDocs = parseLinesOrComma(
        formData.get("additionalDocsText") ?? formData.get("additionalDocs"),
    );

    await db.insert(credentialItems).values({
        id,
        cardId,
        lastCardName: parent?.name ?? null,
        title,
        issuer: strOrNull(formData, "issuer") ?? parent?.name ?? strOrUndef(formData, "issuer") ?? "",
        track,
        issueDate: strOrNull(formData, "issueDate"),
        expiryDate: strOrNull(formData, "expiryDate"),
        credentialId: strOrNull(formData, "credentialId"),
        credentialType: strOrNull(formData, "credentialType"),
        description: strOrNull(formData, "description"),
        imageUrl: strOrNull(formData, "imageUrl"),
        docUrl: strOrNull(formData, "docUrl"),
        additionalDocs,
        verifyUrl: strOrNull(formData, "verifyUrl"),
        url: strOrNull(formData, "url"),
        featured: formData.get("featured") === "on",
        lifecycleState: "live",
        deletedAt: null,
        position: 0,
        published,
        createdAt: now,
        updatedAt: now,
    });

    revalidateCredentialViews();
    return {
        ok: true,
        message: `Added "${title}" (track: ${track}).`,
        nonce: nextNonce(),
    };
}

export async function updateCredentialItem(
    itemId: string,
    _prev: CredentialActionResult | null,
    formData: FormData,
): Promise<CredentialActionResult> {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
        return {
            ok: false,
            message: "Credential title is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const published = formData.get("published") === "on";
    const track = parseTrack(formData.get("track"), "both");
    const additionalDocs = parseLinesOrComma(
        formData.get("additionalDocsText") ?? formData.get("additionalDocs"),
    );

    await db
        .update(credentialItems)
        .set({
            title,
            issuer: strOrUndef(formData, "issuer") ?? "",
            track,
            issueDate: strOrNull(formData, "issueDate"),
            expiryDate: strOrNull(formData, "expiryDate"),
            credentialId: strOrNull(formData, "credentialId"),
            credentialType: strOrNull(formData, "credentialType"),
            description: strOrNull(formData, "description"),
            imageUrl: strOrNull(formData, "imageUrl"),
            docUrl: strOrNull(formData, "docUrl"),
            additionalDocs,
            verifyUrl: strOrNull(formData, "verifyUrl"),
            url: strOrNull(formData, "url"),
            featured: formData.get("featured") === "on",
            published,
            updatedAt: new Date(),
        })
        .where(eq(credentialItems.id, itemId));

    revalidateCredentialViews();
    return {
        ok: true,
        message: `Credential updated (track: ${track}).`,
        nonce: nextNonce(),
    };
}

export async function setCredentialItemState(
    itemId: string,
    nextState: "live" | "archive" | "deleted",
): Promise<void> {
    const db = getDb();
    await db
        .update(credentialItems)
        .set({
            lifecycleState: nextState,
            deletedAt: nextState === "deleted" ? new Date() : null,
            published: nextState === "live",
            updatedAt: new Date(),
        })
        .where(eq(credentialItems.id, itemId));

    revalidateCredentialViews();
}

export async function moveCredentialItemToCard(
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
        .update(credentialItems)
        .set({
            cardId: targetCardId,
            lastCardName: targetCard?.name ?? null,
            ...(restoreToLive
                ? { lifecycleState: "live", deletedAt: null, published: true }
                : {}),
            updatedAt: new Date(),
        })
        .where(eq(credentialItems.id, itemId));

    revalidateCredentialViews();
}

export async function permanentlyDeleteCredentialItem(
    itemId: string,
): Promise<void> {
    const db = getDb();
    await db.delete(credentialItems).where(eq(credentialItems.id, itemId));
    revalidateCredentialViews();
}