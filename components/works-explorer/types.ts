import type {
    Credential,
    Experience,
    ItemLink,
    LabProject,
    ParentCard,
    Project,
    Recognition,
    Research,
} from "@/content/types";

export type TrackFilter = "all" | "software" | "cybersecurity" | "both";
export type NormalizedTrack = "software" | "cybersecurity" | "both" | "none";

export type WorkTab =
    | "projects"
    | "labs"
    | "experience"
    | "research"
    | "credentials"
    | "recognition";

export interface LinkPill {
    key: string;
    label: string;
    relation?: string;
}

export interface WorksExplorerProps {
    projects: Project[];
    labs: LabProject[];
    experience: Experience[];
    research: Research[];
    credentials: Credential[];
    recognition: Recognition[];
    experienceCards: ParentCard<Experience>[];
    labProjectCards: ParentCard<LabProject>[];
    researchCards: ParentCard<Research>[];
    credentialCards: ParentCard<Credential>[];
    recognitionCards: ParentCard<Recognition>[];
    links?: ItemLink[];
}

export const PARENT_CARD_PAGE_SIZE = 15;
export const PROJECT_PAGE_SIZE = 10;
export const EXPERIENCE_PAGE_SIZE = 10;
export const STANDARD_ITEM_PAGE_SIZE = 8;

export function normalizeText(value?: string | null): string {
    return (value ?? "").toLowerCase();
}

export function normalizeTrackValue(
    value?: string | null,
    fallback: NormalizedTrack = "both",
): NormalizedTrack {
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

/**
 * - "all": matches everything (including "none", "both", "software", "cybersecurity")
 * - "both": matches only items explicitly marked "both"
 * - "software": matches "software" and "both" (never "none")
 * - "cybersecurity": matches "cybersecurity" and "both" (never "none")
 */
export function matchesTrackFilter(
    selectedTrack: TrackFilter,
    itemTrack?: string | null,
    pages?: string[],
    fallback: NormalizedTrack = "both",
): boolean {
    if (selectedTrack === "all") return true;

    let t = normalizeTrackValue(itemTrack, fallback);
    if (!itemTrack && pages && pages.length > 0) {
        const hasSoft = pages.includes("software");
        const hasSec = pages.includes("security") || pages.includes("cybersecurity");
        if (hasSoft && hasSec) t = "both";
        else if (hasSec) t = "cybersecurity";
        else if (hasSoft) t = "software";
    }

    if (t === "none") return false;
    if (selectedTrack === "both") return t === "both";
    if (selectedTrack === "software") return t === "software" || t === "both";
    return t === "cybersecurity" || t === "both";
}

export function getCardItemId(item: unknown, idx: number): string {
    if (item && typeof item === "object" && "id" in item && typeof item.id === "string") {
        return item.id;
    }
    return String(idx);
}

export function getCardItemTitle(item: unknown, idx: number): string {
    if (!item || typeof item !== "object") return `Item ${idx + 1}`;
    if ("title" in item && typeof item.title === "string" && item.title) return item.title;
    if ("role" in item && typeof item.role === "string" && item.role) return item.role;
    if ("name" in item && typeof item.name === "string" && item.name) return item.name;
    return `Item ${idx + 1}`;
}

export function getCardItemSubtitle(item: unknown): string {
    if (!item || typeof item !== "object") return "";
    const parts: string[] = [];
    if ("org" in item && typeof item.org === "string" && item.org) parts.push(item.org);
    if ("issuer" in item && typeof item.issuer === "string" && item.issuer) parts.push(item.issuer);
    if ("context" in item && typeof item.context === "string" && item.context) parts.push(item.context);
    if ("group" in item && typeof item.group === "string" && item.group) parts.push(item.group);
    if ("period" in item && typeof item.period === "string" && item.period) parts.push(item.period);
    if ("year" in item && typeof item.year === "string" && item.year) parts.push(item.year);
    return parts.join(" • ");
}

export function getCardItemSummary(item: unknown): string {
    if (!item || typeof item !== "object") return "";
    if ("summary" in item && typeof item.summary === "string" && item.summary) return item.summary;
    if ("detail" in item && typeof item.detail === "string" && item.detail) return item.detail;
    if ("description" in item && typeof item.description === "string" && item.description) {
        return item.description;
    }
    return "";
}

export function getCardItemBullets(item: unknown): string[] {
    if (!item || typeof item !== "object") return [];
    if ("bullets" in item && Array.isArray(item.bullets)) {
        return item.bullets.filter((b): b is string => typeof b === "string" && b.length > 0);
    }
    if ("highlights" in item && Array.isArray(item.highlights)) {
        return item.highlights.filter((h): h is string => typeof h === "string" && h.length > 0);
    }
    return [];
}

export function getCardItemImage(item: unknown): string | null {
    if (!item || typeof item !== "object") return null;
    const record = item as Record<string, unknown>;
    for (const key of [
        "imageUrl",
        "image_url",
        "coverUrl",
        "cover_url",
        "thumbnailUrl",
        "thumbnail_url",
        "image",
    ]) {
        const val = record[key];
        if (typeof val === "string" && val.trim().length > 0) {
            return val.trim();
        }
    }
    return null;
}

export function getCardItemLinks(item: unknown): Array<{ label: string; href: string }> {
    if (!item || typeof item !== "object") return [];
    const out: Array<{ label: string; href: string }> = [];
    const seenHrefs = new Set<string>();

    const pushIfUrl = (label: string, keys: string[]) => {
        const record = item as Record<string, unknown>;
        for (const key of keys) {
            const val = record[key];
            if (typeof val === "string" && val.trim().length > 0) {
                const href = val.trim();
                if (!seenHrefs.has(href)) {
                    seenHrefs.add(href);
                    out.push({ label, href });
                }
                return;
            }
        }
    };

    pushIfUrl("Verify", ["verifyUrl", "verify_url"]);
    pushIfUrl("Live site", ["liveUrl", "live_url"]);
    pushIfUrl("GitHub", ["repoUrl", "repo_url"]);
    pushIfUrl("Document / PDF", ["docUrl", "doc_url"]);
    pushIfUrl("Image", ["imageUrl", "image_url"]);
    pushIfUrl("External link", ["externalUrl", "external_url"]);
    pushIfUrl("Link", ["url"]);

    const extra =
        (item as Record<string, unknown>).additionalDocs ??
        (item as Record<string, unknown>).additional_docs;
    if (Array.isArray(extra)) {
        extra.forEach((doc, idx) => {
            if (typeof doc === "string" && doc.trim().length > 0) {
                const href = doc.trim();
                if (!seenHrefs.has(href)) {
                    seenHrefs.add(href);
                    out.push({ label: `Additional doc ${idx + 1}`, href });
                }
            }
        });
    }
    return out;
}

export function sortFeaturedFirst<T extends { featured?: boolean }>(items: T[]): T[] {
    return [...items].sort(
        (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
    );
}