"use server";

import { revalidatePath } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/db";
import {
    experienceItems,
    itemLinks,
    parentCards,
    projects,
    researchItems,
} from "@/db/schema";

export interface ExperienceActionResult {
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
    return base || `experience-${Date.now()}`;
}

function parseLines(raw: FormDataEntryValue | null): string[] {
    if (typeof raw !== "string") return [];
    return raw
        .split(/\r?\n|,/)
        .map((t) => t.trim())
        .filter(Boolean);
}

function parseMultiIds(fd: FormData, key: string): string[] {
    const values = fd.getAll(key);
    const ids: string[] = [];
    for (const val of values) {
        if (typeof val !== "string") continue;
        for (const part of val.split(/\r?\n|,/)) {
            const cleaned = part.trim();
            if (cleaned && !ids.includes(cleaned)) {
                ids.push(cleaned);
            }
        }
    }
    return ids;
}

function parseDocUrls(fd: FormData): string[] {
    const rawValues = [
        ...fd.getAll("additionalDocs"),
        ...fd.getAll("additionalDocsText"),
    ];
    const docs: string[] = [];
    for (const val of rawValues) {
        if (typeof val !== "string") continue;
        for (const line of val.split(/\r?\n|,/)) {
            const trimmed = line.trim();
            if (trimmed && !docs.includes(trimmed)) {
                docs.push(trimmed);
            }
        }
    }
    return docs;
}

function strOrUndef(fd: FormData, key: string): string | undefined {
    const val = fd.get(key);
    if (typeof val !== "string") return undefined;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : undefined;
}

function parseTrack(
    raw: FormDataEntryValue | null | undefined,
    fallback: TrackValue = "both",
): TrackValue {
    if (typeof raw !== "string") return fallback;
    const cleaned = raw.trim().toLowerCase();
    if (
        cleaned === "none" ||
        cleaned === "both" ||
        cleaned === "software" ||
        cleaned === "cybersecurity"
    ) {
        return cleaned;
    }
    return fallback;
}

function computePeriod(
    fd: FormData,
    startDate: string | undefined,
    endDate: string | undefined,
    isCurrent: boolean,
): string | undefined {
    const explicit = strOrUndef(fd, "period");
    if (explicit) return explicit;
    if (startDate) {
        return `${startDate} – ${isCurrent ? "Present" : endDate ?? ""}`.trim();
    }
    return undefined;
}

async function syncExperienceLinks(
    db: ReturnType<typeof getDb>,
    experienceId: string,
    projectIds: string[],
    researchIds: string[],
) {
    await db
        .delete(itemLinks)
        .where(
            and(
                eq(itemLinks.sourceDomain, "experience"),
                eq(itemLinks.sourceId, experienceId),
            ),
        );

    const rows: Array<{
        sourceDomain: string;
        sourceId: string;
        targetDomain: string;
        targetId: string;
        relationLabel: string;
    }> = [];

    for (const projectId of projectIds) {
        rows.push({
            sourceDomain: "experience",
            sourceId: experienceId,
            targetDomain: "project",
            targetId: projectId,
            relationLabel: "project",
        });
    }

    for (const researchId of researchIds) {
        rows.push({
            sourceDomain: "experience",
            sourceId: experienceId,
            targetDomain: "research",
            targetId: researchId,
            relationLabel: "research",
        });
    }

    if (rows.length > 0) {
        await db.insert(itemLinks).values(rows);
    }
}

function revalidateExperienceViews() {
    revalidatePath("/admin");
    revalidatePath("/admin/experience");
    revalidatePath("/admin/c/experience");
    revalidatePath("/experience");
    revalidatePath("/software");
    revalidatePath("/cybersecurity");
    revalidatePath("/about");
    revalidatePath("/works");
}

export async function listExperienceData() {
    const db = getDb();

    // Batch 1: core experience + options
    const [cards, items, projectOptions, researchEntries, researchCards] =
        await Promise.all([
            db
                .select()
                .from(parentCards)
                .where(eq(parentCards.domain, "experience")),
            db.select().from(experienceItems),
            db
                .select({
                    id: projects.id,
                    title: projects.title,
                })
                .from(projects)
                .where(ne(projects.lifecycleState, "deleted")),
            db
                .select({
                    id: researchItems.id,
                    title: researchItems.title,
                    year: researchItems.year,
                })
                .from(researchItems)
                .where(ne(researchItems.lifecycleState, "deleted")),
            db
                .select({
                    id: parentCards.id,
                    name: parentCards.name,
                })
                .from(parentCards)
                .where(
                    and(
                        eq(parentCards.domain, "research"),
                        ne(parentCards.lifecycleState, "deleted"),
                    ),
                ),
        ]);

    // Batch 2: multi-links table
    let links: Array<{
        sourceId: string;
        targetDomain: string;
        targetId: string;
    }> = [];

    try {
        links = await db
            .select({
                sourceId: itemLinks.sourceId,
                targetDomain: itemLinks.targetDomain,
                targetId: itemLinks.targetId,
            })
            .from(itemLinks)
            .where(eq(itemLinks.sourceDomain, "experience"));
    } catch (err) {
        console.warn("Could not load experience item_links:", err);
    }

    const researchOptions = [
        ...researchEntries.map((r) => ({
            id: r.id,
            title: r.year ? `${r.title} (${r.year})` : r.title,
        })),
        ...researchCards.map((c) => ({
            id: c.id,
            title: `[Group] ${c.name}`,
        })),
    ];

    const linksByExperienceId: Record<
        string,
        { projectIds: string[]; researchIds: string[] }
    > = {};

    for (const link of links) {
        if (!linksByExperienceId[link.sourceId]) {
            linksByExperienceId[link.sourceId] = {
                projectIds: [],
                researchIds: [],
            };
        }
        if (
            link.targetDomain === "project" &&
            !linksByExperienceId[link.sourceId].projectIds.includes(link.targetId)
        ) {
            linksByExperienceId[link.sourceId].projectIds.push(link.targetId);
        }
        if (
            link.targetDomain === "research" &&
            !linksByExperienceId[link.sourceId].researchIds.includes(link.targetId)
        ) {
            linksByExperienceId[link.sourceId].researchIds.push(link.targetId);
        }
    }

    for (const item of items) {
        if (item.linkedProjectId) {
            if (!linksByExperienceId[item.id]) {
                linksByExperienceId[item.id] = {
                    projectIds: [],
                    researchIds: [],
                };
            }
            if (!linksByExperienceId[item.id].projectIds.includes(item.linkedProjectId)) {
                linksByExperienceId[item.id].projectIds.unshift(item.linkedProjectId);
            }
        }
    }

    return {
        cards,
        items,
        projectOptions,
        researchOptions,
        linksByExperienceId,
    };
}

export async function createExperienceCard(
    targetState: "live" | "archive",
    _prev: ExperienceActionResult | null,
    formData: FormData,
): Promise<ExperienceActionResult> {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
        return {
            ok: false,
            message: "Experience card / organization name is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const now = new Date();
    const id = crypto.randomUUID();
    const track = parseTrack(formData.get("track"), "both");

    await db.insert(parentCards).values({
        id,
        domain: "experience",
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

    revalidateExperienceViews();
    return {
        ok: true,
        message: `Created "${name}" in ${targetState}.`,
        nonce: nextNonce(),
    };
}

export async function updateExperienceCard(
    cardId: string,
    _prev: ExperienceActionResult | null,
    formData: FormData,
): Promise<ExperienceActionResult> {
    const name = String(formData.get("name") ?? "").trim();
    if (!name) {
        return { ok: false, message: "Card name is required.", nonce: nextNonce() };
    }

    const db = getDb();
    const [existing] = await db
        .select()
        .from(parentCards)
        .where(eq(parentCards.id, cardId));

    const track = parseTrack(
        formData.get("track"),
        parseTrack(existing?.track, "both"),
    );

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

    revalidateExperienceViews();
    return { ok: true, message: "Experience card updated.", nonce: nextNonce() };
}

export async function setExperienceCardState(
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

    revalidateExperienceViews();
}

export async function permanentlyDeleteExperienceCard(
    cardId: string,
): Promise<void> {
    const db = getDb();
    await db.delete(parentCards).where(eq(parentCards.id, cardId));
    revalidateExperienceViews();
}

export async function createExperienceItem(
    cardId: string,
    _prev: ExperienceActionResult | null,
    formData: FormData,
): Promise<ExperienceActionResult> {
    const role = String(formData.get("role") ?? "").trim();
    if (!role) {
        return {
            ok: false,
            message: "Role title is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const [parent] = await db
        .select()
        .from(parentCards)
        .where(eq(parentCards.id, cardId));

    const startDate = strOrUndef(formData, "startDate");
    const endDate = strOrUndef(formData, "endDate");
    const isCurrent = formData.get("isCurrent") === "on";
    const period = computePeriod(formData, startDate, endDate, isCurrent) ?? "";

    const projectIds = parseMultiIds(formData, "linkedProjectIds");
    const fallbackProject = strOrUndef(formData, "linkedProjectId");
    if (fallbackProject && !projectIds.includes(fallbackProject)) {
        projectIds.unshift(fallbackProject);
    }
    const researchIds = parseMultiIds(formData, "linkedResearchIds");

    const now = new Date();
    const id = crypto.randomUUID();
    const published = formData.get("published") === "on";
    const parentTrack = parseTrack(parent?.track, "both");
    const track = parseTrack(formData.get("track"), parentTrack);

    await db.insert(experienceItems).values({
        id,
        cardId,
        lastCardName: parent?.name ?? undefined,
        role,
        employmentType: strOrUndef(formData, "employmentType"),
        track,
        startDate,
        endDate,
        isCurrent,
        period,
        status: strOrUndef(formData, "status"),
        summary: strOrUndef(formData, "summary"),
        responsibilities: parseLines(formData.get("responsibilities")),
        linkedProjectId: projectIds[0] ?? undefined,
        docUrl: strOrUndef(formData, "docUrl"),
        additionalDocs: parseDocUrls(formData),
        externalUrl: strOrUndef(formData, "externalUrl"),
        url: strOrUndef(formData, "url"),
        featured: formData.get("featured") === "on",
        lifecycleState: "live",
        position: 0,
        published,
        createdAt: now,
        updatedAt: now,
    });

    await syncExperienceLinks(db, id, projectIds, researchIds);

    revalidateExperienceViews();
    return { ok: true, message: `Added "${role}".`, nonce: nextNonce() };
}

export async function updateExperienceItem(
    itemId: string,
    _prev: ExperienceActionResult | null,
    formData: FormData,
): Promise<ExperienceActionResult> {
    const role = String(formData.get("role") ?? "").trim();
    if (!role) {
        return {
            ok: false,
            message: "Role title is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const [existing] = await db
        .select()
        .from(experienceItems)
        .where(eq(experienceItems.id, itemId));

    const startDate = strOrUndef(formData, "startDate");
    const endDate = strOrUndef(formData, "endDate");
    const isCurrent = formData.get("isCurrent") === "on";
    const period = computePeriod(formData, startDate, endDate, isCurrent);

    const projectIds = parseMultiIds(formData, "linkedProjectIds");
    const fallbackProject = strOrUndef(formData, "linkedProjectId");
    if (fallbackProject && !projectIds.includes(fallbackProject)) {
        projectIds.unshift(fallbackProject);
    }
    const researchIds = parseMultiIds(formData, "linkedResearchIds");

    const published = formData.get("published") === "on";
    const track = parseTrack(
        formData.get("track"),
        parseTrack(existing?.track, "both"),
    );

    await db
        .update(experienceItems)
        .set({
            role,
            employmentType: strOrUndef(formData, "employmentType"),
            track,
            startDate,
            endDate,
            isCurrent,
            ...(period !== undefined ? { period } : {}),
            status: strOrUndef(formData, "status"),
            summary: strOrUndef(formData, "summary"),
            responsibilities: parseLines(formData.get("responsibilities")),
            linkedProjectId: projectIds[0] ?? null,
            docUrl: strOrUndef(formData, "docUrl"),
            additionalDocs: parseDocUrls(formData),
            externalUrl: strOrUndef(formData, "externalUrl"),
            url: strOrUndef(formData, "url"),
            featured: formData.get("featured") === "on",
            published,
            updatedAt: new Date(),
        })
        .where(eq(experienceItems.id, itemId));

    await syncExperienceLinks(db, itemId, projectIds, researchIds);

    revalidateExperienceViews();
    return { ok: true, message: "Experience role updated.", nonce: nextNonce() };
}

export async function setExperienceItemState(
    itemId: string,
    nextState: "live" | "archive" | "deleted",
): Promise<void> {
    const db = getDb();
    await db
        .update(experienceItems)
        .set({
            lifecycleState: nextState,
            deletedAt: nextState === "deleted" ? new Date() : undefined,
            published: nextState === "live",
            updatedAt: new Date(),
        })
        .where(eq(experienceItems.id, itemId));

    revalidateExperienceViews();
}

export async function moveExperienceItemToCard(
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
        .update(experienceItems)
        .set({
            cardId: targetCardId,
            lastCardName: targetCard?.name ?? undefined,
            ...(restoreToLive
                ? { lifecycleState: "live", deletedAt: undefined, published: true }
                : {}),
            updatedAt: new Date(),
        })
        .where(eq(experienceItems.id, itemId));

    revalidateExperienceViews();
}

export async function permanentlyDeleteExperienceItem(
    itemId: string,
): Promise<void> {
    const db = getDb();
    await db.delete(experienceItems).where(eq(experienceItems.id, itemId));
    revalidateExperienceViews();
}