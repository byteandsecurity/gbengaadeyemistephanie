import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout";
import { WorksExplorer } from "@/components/works-explorer";
import {
    getCredentials,
    getExperience,
    getGroupedCardsWithItems,
    getLabs,
    getProjects,
    getRecognition,
    getResearch,
} from "@/lib/content";

export const metadata: Metadata = {
    title: "Works & Portfolio Archive",
    description:
        "Browse software engineering projects, cybersecurity lab reports, experience, research summaries, and credentials.",
};

export default async function WorksPage() {
    const [projects, labs, experience, research, credentials, recognition, grouped] =
        await Promise.all([
            getProjects(),
            getLabs(),
            getExperience(),
            getResearch(),
            getCredentials(),
            getRecognition(),
            getGroupedCardsWithItems(),
        ]);

    return (
        <div className="bg-paper py-12 text-ink transition-colors duration-300 sm:py-20">
            <Container>
                <div className="mb-8">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
                    >
                        <span>← Back to Home</span>
                    </Link>
                </div>

                <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-emerald-deep dark:text-emerald-light">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald" />
                        <span>Live Database Archive</span>
                    </div>

                    <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                        Engineering &amp; GRC Works
                    </h1>
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                        Explore projects, hands-on security labs, experience, research summaries, and credentials backed by Neon PostgreSQL.
                    </p>
                </div>

                <WorksExplorer
                    projects={projects}
                    labs={labs}
                    experience={experience}
                    research={research}
                    credentials={credentials}
                    recognition={recognition}
                    experienceCards={grouped.experienceCards}
                    labProjectCards={grouped.labProjectCards}
                    researchCards={grouped.researchCards}
                    credentialCards={grouped.credentialCards}
                    recognitionCards={grouped.recognitionCards}
                />
            </Container>
        </div>
    );
}