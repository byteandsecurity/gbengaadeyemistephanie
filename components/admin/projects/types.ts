export type ProjectTier = "featured" | "early";
export type ProjectTrack = "software" | "cybersecurity" | "both";

export interface ProjectRecord {
    id: string;
    slug: string | null;
    title: string;
    tier: string;
    track: string;
    status: string;
    period: string | null;
    tagline: string | null;
    stack: string[];
    description: string;
    highlights: string[];
    liveUrl: string | null;
    repoUrl: string | null;
    docUrl: string | null;
    additionalDocs?: string[] | null;
    externalUrl: string | null;
    featured: boolean;
    lifecycleState: string;
    deletedAt: Date | string | null;
    position: number;
    published: boolean;
    createdAt: Date | string;
    updatedAt: Date | string;
}

export type MainTab = "live" | "archive" | "delete";
export type TrackFilter = "all" | ProjectTrack;
export type SortOrder = "oldest" | "newest" | "edited";

export const inputClass =
    "mt-1 w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-sky-300 focus:outline-none";

export const labelClass =
    "block font-display text-xs font-semibold uppercase tracking-wider text-muted";

export function toTime(value: Date | string | null | undefined): number {
    if (!value) return 0;
    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
}