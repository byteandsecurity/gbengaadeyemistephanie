import { getDb } from "@/db";
import { projects } from "@/db/schema";
import portfolioData from "@/content/portfolio.json";

type RawProject = {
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
};

function mapStatus(status: RawProject["status"]): "Completed" | "In progress" | "Pre-launch" {
    if (status === "in-progress") return "In progress";
    if (status === "planned") return "Pre-launch";
    return "Completed";
}

export async function seedWorks() {
    const items = portfolioData as RawProject[];

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const mappedStatus = mapStatus(item.status);

        await getDb()
            .insert(projects)
            .values({
                id: item.slug,
                slug: item.slug,
                title: item.title,
                tier: item.tier,
                track: item.track,
                status: mappedStatus,
                period: null,
                tagline: item.tagline,
                stack: item.stack,
                description: item.summary,
                highlights: item.highlights,
                liveUrl: item.liveUrl,
                repoUrl: item.repoUrl,
                docUrl: item.docUrl,
                position: i,
                published: true,
                updatedAt: new Date(),
            })
            .onConflictDoUpdate({
                target: projects.id,
                set: {
                    slug: item.slug,
                    title: item.title,
                    tier: item.tier,
                    track: item.track,
                    status: mappedStatus,
                    tagline: item.tagline,
                    stack: item.stack,
                    description: item.summary,
                    highlights: item.highlights,
                    liveUrl: item.liveUrl,
                    repoUrl: item.repoUrl,
                    docUrl: item.docUrl,
                    position: i,
                    published: true,
                    updatedAt: new Date(),
                },
            });
    }

    return items.length;
}