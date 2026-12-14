export type ExperienceTrack = "none" | "both" | "software" | "cybersecurity";

export interface ExperienceCardRecord {
    id: string;
    name: string;
    slug: string;
    track?: ExperienceTrack | string | null;
    category: string | null;
    context: string | null;
    region: string | null;
    description: string;
    tags: string[];
    docUrl: string | null;
    url: string | null;
    featured: boolean;
    lifecycleState: string;
    deletedAt: Date | string | null;
    position: number;
    published: boolean;
    createdAt: Date | string;
    updatedAt: Date | string;
}

export interface ExperienceItemRecord {
    id: string;
    cardId: string | null;
    lastCardName: string | null;
    role: string;
    employmentType: string | null;
    track: ExperienceTrack | string;
    startDate: string | null;
    endDate: string | null;
    isCurrent: boolean;
    period: string;
    status: string | null;
    summary: string | null;
    responsibilities: string[];
    linkedProjectId: string | null;
    docUrl: string | null;
    additionalDocs?: string[] | null;
    externalUrl: string | null;
    url: string | null;
    featured: boolean;
    lifecycleState: string;
    deletedAt: Date | string | null;
    position: number;
    published: boolean;
    createdAt: Date | string;
    updatedAt: Date | string;
}

export interface ProjectOption {
    id: string;
    title: string;
}

export type MainTab = "live" | "archive" | "delete";
export type DeleteSubTab = "cards" | "items";
export type SearchScope = "general" | "specific";
export type SortOrder = "oldest" | "newest" | "edited";

export const inputClass =
    "mt-1 w-full rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-amber-300 focus:outline-none";

export const labelClass =
    "block font-display text-xs font-semibold uppercase tracking-wider text-muted";

export function toTime(value: Date | string | null | undefined): number {
    if (!value) return 0;
    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
}

export interface LinkedOption {
    id: string;
    title: string;
}

export type ExperienceLinksMap = Record<
    string,
    {
        projectIds: string[];
        researchIds: string[];
    }
>;