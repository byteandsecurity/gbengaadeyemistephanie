"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { projects } from "@/db/schema";

export interface ProjectActionResult {
    ok: boolean;
    message: string;
    nonce: number;
}

function nextNonce(): number {
    return Date.now() + Math.floor(Math.random() * 1000);
}

function slugify(value: string): string {
    const base = value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    return base || `project-${Date.now()}`;
}

function parseLines(raw: FormDataEntryValue | null): string[] {
    if (typeof raw !== "string") return [];
    return raw
        .split(/\r?\n|,/)
        .map((t) => t.trim())
        .filter(Boolean);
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

function revalidateProjectViews() {
    revalidatePath("/admin");
    revalidatePath("/admin/projects");
    revalidatePath("/admin/c/projects");
    revalidatePath("/projects");
    revalidatePath("/works");
}

export async function listProjects() {
    const db = getDb();
    return db.select().from(projects);
}

export async function createProject(
    targetState: "live" | "archive",
    _prev: ProjectActionResult | null,
    formData: FormData,
): Promise<ProjectActionResult> {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
        return {
            ok: false,
            message: "Project title is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const now = new Date();
    const id = crypto.randomUUID();
    const customSlug = strOrUndef(formData, "slug");
    const tierRaw = String(formData.get("tier") ?? "featured").trim();
    const tier = tierRaw === "early" ? "early" : "featured";

    const trackRaw = String(formData.get("track") ?? "software").trim();
    const track =
        trackRaw === "cybersecurity" || trackRaw === "both" ? trackRaw : "software";

    const description =
        String(formData.get("description") ?? "").trim() ||
        String(formData.get("tagline") ?? "").trim() ||
        title;

    await db.insert(projects).values({
        id,
        slug: customSlug ? slugify(customSlug) : `${slugify(title)}-${id.slice(0, 6)}`,
        title,
        tier,
        track,
        status: strOrUndef(formData, "status") ?? "Completed",
        period: strOrUndef(formData, "period"),
        tagline: strOrUndef(formData, "tagline"),
        stack: parseLines(formData.get("stack")),
        description,
        highlights: parseLines(formData.get("highlights")),
        liveUrl: strOrUndef(formData, "liveUrl"),
        repoUrl: strOrUndef(formData, "repoUrl"),
        docUrl: strOrUndef(formData, "docUrl"),
        additionalDocs: parseDocUrls(formData),
        externalUrl: strOrUndef(formData, "externalUrl"),
        featured: formData.get("featured") === "on",
        lifecycleState: targetState,
        position: 0,
        published: targetState === "live",
        createdAt: now,
        updatedAt: now,
    });

    revalidateProjectViews();
    return {
        ok: true,
        message: `Created "${title}" in ${targetState}.`,
        nonce: nextNonce(),
    };
}

export async function updateProject(
    projectId: string,
    _prev: ProjectActionResult | null,
    formData: FormData,
): Promise<ProjectActionResult> {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) {
        return {
            ok: false,
            message: "Project title is required.",
            nonce: nextNonce(),
        };
    }

    const db = getDb();
    const [existing] = await db
        .select()
        .from(projects)
        .where(eq(projects.id, projectId));

    const tierRaw = String(formData.get("tier") ?? existing?.tier ?? "featured").trim();
    const tier = tierRaw === "early" ? "early" : "featured";

    const trackRaw = String(formData.get("track") ?? existing?.track ?? "software").trim();
    const track =
        trackRaw === "cybersecurity" || trackRaw === "both" ? trackRaw : "software";

    const description =
        String(formData.get("description") ?? "").trim() ||
        existing?.description ||
        title;

    await db
        .update(projects)
        .set({
            slug: strOrUndef(formData, "slug") ?? existing?.slug ?? undefined,
            title,
            tier,
            track,
            status: strOrUndef(formData, "status") ?? existing?.status ?? "Completed",
            period: strOrUndef(formData, "period"),
            tagline: strOrUndef(formData, "tagline"),
            stack: parseLines(formData.get("stack")),
            description,
            highlights: parseLines(formData.get("highlights")),
            liveUrl: strOrUndef(formData, "liveUrl"),
            repoUrl: strOrUndef(formData, "repoUrl"),
            docUrl: strOrUndef(formData, "docUrl"),
            additionalDocs: parseDocUrls(formData),
            externalUrl: strOrUndef(formData, "externalUrl"),
            featured: formData.get("featured") === "on",
            updatedAt: new Date(),
        })
        .where(eq(projects.id, projectId));

    revalidateProjectViews();
    return { ok: true, message: "Project updated.", nonce: nextNonce() };
}

export async function setProjectState(
    projectId: string,
    nextState: "live" | "archive" | "deleted",
): Promise<void> {
    const db = getDb();
    await db
        .update(projects)
        .set({
            lifecycleState: nextState,
            deletedAt: nextState === "deleted" ? new Date() : undefined,
            published: nextState === "live",
            updatedAt: new Date(),
        })
        .where(eq(projects.id, projectId));

    revalidateProjectViews();
}

export async function permanentlyDeleteProject(projectId: string): Promise<void> {
    const db = getDb();
    await db.delete(projects).where(eq(projects.id, projectId));
    revalidateProjectViews();
}