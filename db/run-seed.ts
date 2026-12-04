import { config } from "dotenv";
config({ path: ".env.local" });

import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import portfolioData from "../content/portfolio.json";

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

async function main() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        throw new Error("DATABASE_URL is not set in .env.local");
    }

    const pool = new Pool({ connectionString });
    const db = drizzle(pool, { schema });
    const items = portfolioData as RawProject[];

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const mappedStatus = mapStatus(item.status);

        await db
            .insert(schema.projects)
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
                target: schema.projects.id,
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

    console.log(`Seeded/updated ${items.length} projects into the database.`);
    await pool.end();
}

main().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});