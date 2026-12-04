import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import portfolioData from "@/content/portfolio.json";
import type { Project, ProjectTier, ProjectTrack, Status } from "@/content/types";

function normalizeStatus(status: string): Status {
    const lower = status.toLowerCase();
    if (lower === "in progress" || lower === "in-progress") return "In progress";
    if (lower === "pre-launch" || lower === "planned") return "Pre-launch";
    return "Completed";
}

function normalizeTier(tier?: string | null): ProjectTier {
    return tier === "early" ? "early" : "featured";
}

function normalizeTrack(track?: string | null): ProjectTrack {
    if (track === "cybersecurity" || track === "both") return track;
    return "software";
}

export async function getWorksProjects(): Promise<Project[]> {
    try {
        const rows = await getDb()
            .select()
            .from(projects)
            .where(eq(projects.published, true))
            .orderBy(asc(projects.position), asc(projects.title));

        if (rows.length > 0) {
            return rows.map((row) => ({
                id: row.id,
                slug: row.slug,
                title: row.title,
                tier: normalizeTier(row.tier),

                track: normalizeTrack(row.track),
                status: normalizeStatus(row.status),
                period: row.period ?? undefined,
                tagline: row.tagline ?? undefined,
                stack: row.stack,
                description: row.description,
                highlights: row.highlights,
                liveUrl: row.liveUrl,
                repoUrl: row.repoUrl,
                docUrl: row.docUrl,
            }));
        }
    } catch {
        // Fallback to portfolio.json when DB table is not yet migrated/seeded
    }

    return (portfolioData as Array<{
        slug: string;
        title: string;
        tier: "featured" | "early";
        track: "software" | "cybersecurity" | "both";
        status: "completed" | "in-progress" | "planned";
        tagline: string;
        summary: string;
        highlights: string[];
        stack: string[];
        liveUrl: string | null;
        repoUrl: string | null;
        docUrl: string | null;
    }>).map((item) => ({
        id: item.slug,
        slug: item.slug,
        title: item.title,
        tier: item.tier,
        track: item.track,
        status: normalizeStatus(item.status),
        tagline: item.tagline,
        stack: item.stack,
        description: item.summary,
        highlights: item.highlights,
        liveUrl: item.liveUrl,
        repoUrl: item.repoUrl,
        docUrl: item.docUrl,
    }));
}