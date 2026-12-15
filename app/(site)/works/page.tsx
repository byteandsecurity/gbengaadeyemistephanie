import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout";
import { WorksExplorer } from "@/components/works-explorer/WorksExplorer";
import type {
    Credential,
    Experience,
    LabProject,
    ParentCard,
    Project,
    Recognition,
    Research,
    Track,
} from "@/content/types";
import {
    getCredentials,
    getExperience,
    getGroupedCardsWithItems,
    getLabs,
    getProjects,
    getRecognition,
    getResearch,
} from "@/lib/content";

export const dynamic = "force-dynamic";

type WorksTrack = "software" | "cybersecurity" | "both" | "none";

type CardInput<T> = Omit<ParentCard<T>, "track" | "items"> & {
    track?: WorksTrack | Track | string | null;
    items?: Array<T & { track?: WorksTrack | Track | string | null }>;
};

export const metadata: Metadata = {
    title: "Works & Portfolio Archive",
    description:
        "Browse software engineering projects, cybersecurity lab reports, experience, research summaries, and credentials.",
};

function normalizeTrack(value: unknown, fallback: WorksTrack = "both"): WorksTrack {
    if (typeof value !== "string") return fallback;
    const cleaned = value.trim().toLowerCase();
    if (
        cleaned === "software" ||
        cleaned === "cybersecurity" ||
        cleaned === "both" ||
        cleaned === "none"
    ) {
        return cleaned;
    }
    if (cleaned === "security" || cleaned === "cyber") return "cybersecurity";
    return fallback;
}

function normalizeParentCard<T>(
    card: CardInput<T>,
    defaultTrack: WorksTrack,
): ParentCard<T> {
    const cardTrack = normalizeTrack(card.track, defaultTrack);

    return {
        ...card,
        track: cardTrack as Track,
        items: (card.items ?? []).map((item) => ({
            ...item,
            track: normalizeTrack(item.track, cardTrack),
        })) as T[],
    };
}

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

    const normalizedProjects = projects.map((p) => ({
        ...p,
        track: normalizeTrack(p.track, "software"),
    })) as unknown as Project[];

    const normalizedExperience = experience.map((e) => ({
        ...e,
        track: normalizeTrack(e.track, e.page === "security" ? "cybersecurity" : "software"),
    })) as unknown as Experience[];

    const experienceCards = (grouped.experienceCards ?? []).map((c) =>
        normalizeParentCard<Experience>(c as unknown as CardInput<Experience>, "both"),
    );

    const labProjectCards = (grouped.labProjectCards ?? []).map((c) =>
        normalizeParentCard<LabProject>(c as unknown as CardInput<LabProject>, "cybersecurity"),
    );

    const researchCards = (grouped.researchCards ?? []).map((c) =>
        normalizeParentCard<Research>(c as unknown as CardInput<Research>, "both"),
    );

    const credentialCards = (grouped.credentialCards ?? []).map((c) =>
        normalizeParentCard<Credential>(c as unknown as CardInput<Credential>, "both"),
    );

    const recognitionCards = (grouped.recognitionCards ?? []).map((c) =>
        normalizeParentCard<Recognition>(c as unknown as CardInput<Recognition>, "both"),
    );

    const itemLinks =
        "links" in grouped && Array.isArray(grouped.links) ? grouped.links : [];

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
                    projects={normalizedProjects}
                    labs={labs}
                    experience={normalizedExperience}
                    research={research}
                    credentials={credentials as unknown as Credential[]}
                    recognition={recognition as unknown as Recognition[]}
                    experienceCards={experienceCards}
                    labProjectCards={labProjectCards}
                    researchCards={researchCards}
                    credentialCards={credentialCards}
                    recognitionCards={recognitionCards}
                    links={itemLinks}
                />
            </Container>
        </div>
    );
}