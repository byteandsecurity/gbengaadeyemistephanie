"use client";

import { useMemo, useState } from "react";
import type {
    Credential,
    Experience,
    LabProject,
    ParentCard,
    Project,
    Recognition,
    Research,
} from "@/content/types";

type TrackFilter = "all" | "software" | "cybersecurity";
type WorkTab =
    | "projects"
    | "labs"
    | "experience"
    | "research"
    | "credentials"
    | "recognition";

interface WorksExplorerProps {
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
}

const PAGE_SIZE = 6;
const LAB_GROUP_INITIAL = 3;

function normalizeText(value?: string | null): string {
    return (value ?? "").toLowerCase();
}
function getCardItemLabel(item: unknown, idx: number): string {
    if (!item || typeof item !== "object") return `Item ${idx + 1}`;
    if ("title" in item && typeof item.title === "string" && item.title) return item.title;
    if ("role" in item && typeof item.role === "string" && item.role) return item.role;
    if ("name" in item && typeof item.name === "string" && item.name) return item.name;
    return `Item ${idx + 1}`;
}

function getCardItemId(item: unknown, idx: number): string {
    if (item && typeof item === "object" && "id" in item && typeof item.id === "string") {
        return item.id;
    }
    return String(idx);
}

export function WorksExplorer({
                                  projects,
                                  labs,
                                  experience,
                                  research,
                                  credentials,
                                  recognition,
                                  experienceCards,
                                  labProjectCards,
                                  researchCards,
                                  credentialCards,
                                  recognitionCards,
                              }: WorksExplorerProps) {
    const [activeTab, setActiveTab] = useState<WorkTab>("projects");
    const [track, setTrack] = useState<TrackFilter>("all");
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [showParentCards, setShowParentCards] = useState(false);
    const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
    const [expandedLabGroups, setExpandedLabGroups] = useState<Record<string, boolean>>({});

    const q = query.trim().toLowerCase();

    const toggleExpanded = (id: string) => {
        setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const toggleLabGroup = (groupName: string) => {
        setExpandedLabGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
    };

    const matchesTrack = (itemTrack?: string, pages?: string[]) => {
        if (track === "all") return true;
        if (track === "software") {
            if (itemTrack === "software" || itemTrack === "both") return true;
            if (pages?.includes("software")) return true;
            return false;
        }
        // cybersecurity
        if (itemTrack === "cybersecurity" || itemTrack === "both") return true;
        if (pages?.includes("security")) return true;
        return false;
    };

    const filteredProjects = useMemo(() => {
        return projects
            .filter((p) => {
                if (track === "software" && p.track === "cybersecurity") return false;
                if (track === "cybersecurity" && p.track === "software") return false;
                if (!q) return true;
                return (
                    normalizeText(p.title).includes(q) ||
                    normalizeText(p.tagline).includes(q) ||
                    normalizeText(p.description).includes(q) ||
                    p.stack.some((s) => normalizeText(s).includes(q)) ||
                    p.highlights.some((h) => normalizeText(h).includes(q))
                );
            })
            .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }, [projects, track, q]);

    const filteredLabs = useMemo(() => {
        return labs
            .filter((l) => {
                if (track === "software") return false;
                if (!q) return true;
                return (
                    normalizeText(l.title).includes(q) ||
                    normalizeText(l.group).includes(q) ||
                    normalizeText(l.summary).includes(q) ||
                    l.tags.some((t) => normalizeText(t).includes(q))
                );
            })
            .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }, [labs, track, q]);

    const filteredExperience = useMemo(() => {
        return experience
            .filter((e) => {
                if (!matchesTrack(e.track, e.page === "security" ? ["security"] : ["software"])) {
                    return false;
                }
                if (!q) return true;
                return (
                    normalizeText(e.role).includes(q) ||
                    normalizeText(e.org).includes(q) ||
                    normalizeText(e.summary).includes(q) ||
                    e.bullets.some((b) => normalizeText(b).includes(q))
                );
            })
            .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }, [experience, track, q]);

    const filteredResearch = useMemo(() => {
        return research
            .filter((r) => {
                if (!matchesTrack(undefined, r.pages)) return false;
                if (!q) return true;
                return (
                    normalizeText(r.title).includes(q) ||
                    normalizeText(r.context).includes(q) ||
                    normalizeText(r.summary).includes(q)
                );
            })
            .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }, [research, track, q]);

    const filteredCredentials = useMemo(() => {
        return credentials
            .filter((c) => {
                if (track === "software") return false;
                if (!q) return true;
                return (
                    normalizeText(c.name).includes(q) ||
                    normalizeText(c.issuer).includes(q) ||
                    normalizeText(c.detail).includes(q)
                );
            })
            .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }, [credentials, track, q]);

    const filteredRecognition = useMemo(() => {
        return recognition
            .filter((r) => {
                if (!q) return true;
                return (
                    normalizeText(r.title).includes(q) ||
                    normalizeText(r.issuer).includes(q) ||
                    normalizeText(r.detail).includes(q)
                );
            })
            .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }, [recognition, q]);

    const tabs: Array<{ id: WorkTab; label: string; count: number }> = [
        { id: "projects", label: "Projects", count: filteredProjects.length },
        { id: "labs", label: "Lab Projects", count: filteredLabs.length },
        { id: "experience", label: "Experience", count: filteredExperience.length },
        { id: "research", label: "Research", count: filteredResearch.length },
        { id: "credentials", label: "Certificates", count: filteredCredentials.length },
        { id: "recognition", label: "Recognition", count: filteredRecognition.length },
    ];

    const activeCountByTab: Record<WorkTab, number> = {
        projects: filteredProjects.length,
        labs: filteredLabs.length,
        experience: filteredExperience.length,
        research: filteredResearch.length,
        credentials: filteredCredentials.length,
        recognition: filteredRecognition.length,
    };

    const totalItems = activeCountByTab[activeTab];
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * PAGE_SIZE;
    const endIdx = startIdx + PAGE_SIZE;

    const selectTab = (next: WorkTab) => {
        setActiveTab(next);
        setPage(1);
    };

    const selectTrack = (next: TrackFilter) => {
        setTrack(next);
        setPage(1);
    };

    const labGroups = useMemo(() => {
        const map = new Map<string, LabProject[]>();
        for (const lab of filteredLabs) {
            const group = lab.group || "General Labs";
            const existing = map.get(group) ?? [];
            existing.push(lab);
            map.set(group, existing);
        }
        return Array.from(map.entries());
    }, [filteredLabs]);

    const activeCardsForTab = useMemo(() => {
        switch (activeTab) {
            case "experience":
                return experienceCards;
            case "labs":
                return labProjectCards;
            case "research":
                return researchCards;
            case "credentials":
                return credentialCards;
            case "recognition":
                return recognitionCards;
            default:
                return [];
        }
    }, [
        activeTab,
        experienceCards,
        labProjectCards,
        researchCards,
        credentialCards,
        recognitionCards,
    ]);

    return (
        <div className="mt-10 space-y-8">
            {/* Filter Controls */}
            <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                    {(
                        [
                            { id: "all", label: "All" },
                            { id: "software", label: "Software" },
                            { id: "cybersecurity", label: "Cybersecurity" },
                        ] as const
                    ).map((item) => {
                        const active = track === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => selectTrack(item.id)}
                                className={`rounded-xl px-3.5 py-2 font-display text-xs font-semibold transition-colors sm:text-sm ${
                                    active
                                        ? "bg-ink text-paper"
                                        : "border border-line bg-paper text-muted hover:text-ink"
                                }`}
                            >
                                {item.label}
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center lg:max-w-md">
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search titles, stacks, tags, or orgs..."
                        aria-label="Search works"
                        className="w-full rounded-xl border border-line bg-paper px-4 py-2 text-sm text-ink placeholder:text-muted focus:border-violet focus:outline-none"
                    />
                    {activeTab !== "projects" ? (
                        <button
                            type="button"
                            onClick={() => setShowParentCards((v) => !v)}
                            className="shrink-0 rounded-xl border border-line bg-paper px-3.5 py-2 font-display text-xs font-semibold text-ink transition-colors hover:border-violet/50"
                        >
                            {showParentCards ? "Item View" : "Parent Card View"}
                        </button>
                    ) : null}
                </div>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-line pb-4">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => selectTab(tab.id)}
                            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-display text-sm font-semibold transition-colors ${
                                isActive
                                    ? "bg-violet text-white"
                                    : "border border-line bg-surface text-muted hover:text-ink"
                            }`}
                        >
                            <span>{tab.label}</span>
                            <span
                                className={`rounded-full px-2 py-0.5 text-xs ${
                                    isActive ? "bg-white/20 text-white" : "bg-paper text-ink"
                                }`}
                            >
                {tab.count}
              </span>
                        </button>
                    );
                })}
            </div>

            {/* Pagination Summary */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
                <p>
                    Showing <strong className="text-ink">{totalItems}</strong>{" "}
                    {totalItems === 1 ? "item" : "items"} • Page{" "}
                    <strong className="text-ink">{safePage}</strong> of{" "}
                    <strong className="text-ink">{totalPages}</strong>
                </p>
                {totalPages > 1 ? (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink disabled:opacity-40"
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                ) : null}
            </div>

            {/* Optional Parent Card Grouping View */}
            {showParentCards && activeTab !== "projects" ? (
                <div className="space-y-4">
                    {activeCardsForTab.length === 0 ? (
                        <div className="rounded-2xl border border-line bg-surface p-8 text-center text-muted">
                            No parent cards available for this tab.
                        </div>
                    ) : (
                        activeCardsForTab.map((card) => {
                            const isOpen = Boolean(expandedIds[`card:${card.id}`]);
                            return (
                                <div
                                    key={card.id}
                                    className="rounded-2xl border border-line bg-surface p-6"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                                {card.context || card.category || card.domain} • {card.items.length}{" "}
                                                {card.items.length === 1 ? "item" : "items"}
                                            </p>
                                            <h3 className="mt-1 font-display text-xl font-bold text-ink">
                                                {card.name}
                                            </h3>
                                            {card.description ? (
                                                <p className="mt-1 text-sm text-muted">{card.description}</p>
                                            ) : null}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => toggleExpanded(`card:${card.id}`)}
                                            className="rounded-xl border border-line bg-paper px-3.5 py-2 text-xs font-semibold text-ink hover:border-violet/50"
                                        >
                                            {isOpen ? "Hide items" : "Show items"}
                                        </button>
                                    </div>

                                    {isOpen ? (
                                        <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-ink/90">
                                            {card.items.map((raw, idx) => (
                                                <li
                                                    key={getCardItemId(raw, idx)}
                                                    className="rounded-xl border border-line bg-paper px-4 py-2.5"
                                                >
                                                    {getCardItemLabel(raw, idx)}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : null}
                                </div>
                            );
                        })
                    )}
                </div>
            ) : null}

            {/* Tab 1: Projects */}
            {activeTab === "projects" ? (
                filteredProjects.length === 0 ? (
                    <div className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">
                        No projects match your current filter.
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                        {filteredProjects.slice(startIdx, endIdx).map((project) => {
                            const isSecurity = project.track === "cybersecurity";
                            const isExpanded = Boolean(expandedIds[project.id]);
                            const actionLinks = [
                                project.liveUrl ? { label: "Live site", href: project.liveUrl } : null,
                                project.repoUrl ? { label: "GitHub", href: project.repoUrl } : null,
                                project.docUrl ? { label: "Document / PDF", href: project.docUrl } : null,
                                project.externalUrl ? { label: "External link", href: project.externalUrl } : null,
                            ].filter((x): x is { label: string; href: string } => Boolean(x));

                            return (
                                <article
                                    key={project.id}
                                    className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-violet/40"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold uppercase tracking-wider ${
                              isSecurity
                                  ? "bg-violet-soft text-violet-deep dark:text-violet-light"
                                  : "bg-emerald-soft text-emerald-deep dark:text-emerald-light"
                          }`}
                      >
                        {project.track || "software"} • {project.status}
                      </span>
                                            {project.featured ? (
                                                <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-semibold text-ink">
                          Featured
                        </span>
                                            ) : null}
                                        </div>

                                        <h2 className="mt-4 font-display text-2xl font-bold text-ink">
                                            {project.title}
                                        </h2>
                                        {project.tagline ? (
                                            <p className="mt-1 text-sm font-medium text-muted">{project.tagline}</p>
                                        ) : null}
                                        <p className="mt-3 text-sm leading-relaxed text-ink/90 sm:text-base">
                                            {project.description}
                                        </p>

                                        {project.stack.length > 0 ? (
                                            <div className="mt-4 flex flex-wrap gap-1.5">
                                                {project.stack.map((tech) => (
                                                    <span
                                                        key={tech}
                                                        className="rounded-md border border-line bg-paper px-2.5 py-0.5 text-xs text-muted"
                                                    >
                            {tech}
                          </span>
                                                ))}
                                            </div>
                                        ) : null}

                                        {isExpanded && project.highlights.length > 0 ? (
                                            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-ink/90">
                                                {project.highlights.map((item) => (
                                                    <li key={item}>{item}</li>
                                                ))}
                                            </ul>
                                        ) : null}
                                    </div>

                                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                                        {project.highlights.length > 0 ? (
                                            <button
                                                type="button"
                                                onClick={() => toggleExpanded(project.id)}
                                                className="text-xs font-semibold text-ink underline underline-offset-4 hover:text-violet"
                                            >
                                                {isExpanded ? "Hide highlights" : "View highlights"}
                                            </button>
                                        ) : (
                                            <span className="text-xs text-muted">{project.period || ""}</span>
                                        )}

                                        <div className="flex flex-wrap gap-4">
                                            {actionLinks.map((link) => (
                                                <a
                                                    key={`${project.id}-${link.label}`}
                                                    href={link.href}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-xs font-semibold text-violet-deep underline underline-offset-4 hover:opacity-80 dark:text-violet-light"
                                                >
                                                    {link.label}
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )
            ) : null}

            {/* Tab 2: Lab Projects */}
            {activeTab === "labs" ? (
                labGroups.length === 0 ? (
                    <div className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">
                        No lab projects match your filter.
                    </div>
                ) : (
                    <div className="space-y-8">
                        {labGroups.map(([groupName, groupLabs]) => {
                            const showAllInGroup = Boolean(expandedLabGroups[groupName]);
                            const visibleLabs = showAllInGroup
                                ? groupLabs
                                : groupLabs.slice(0, LAB_GROUP_INITIAL);

                            return (
                                <div
                                    key={groupName}
                                    className="rounded-2xl border border-line bg-surface p-6"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h2 className="font-display text-xl font-bold text-ink">
                                            {groupName}
                                        </h2>
                                        <span className="rounded-full bg-violet-soft px-3 py-1 text-xs font-semibold text-violet-deep dark:text-violet-light">
                      {groupLabs.length} {groupLabs.length === 1 ? "lab" : "labs"}
                    </span>
                                    </div>

                                    <ul className="mt-4 divide-y divide-line border-t border-line">
                                        {visibleLabs.map((lab) => {
                                            const docLink = lab.docUrl || lab.repoUrl || lab.externalUrl || lab.url;
                                            return (
                                                <li key={lab.id} className="py-4">
                                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                        <p className="font-display text-base font-bold text-ink">
                                                            Project {lab.number}: {lab.title}
                                                        </p>
                                                        {docLink ? (
                                                            <a
                                                                href={docLink}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-xs font-semibold text-violet-deep underline underline-offset-4 dark:text-violet-light"
                                                            >
                                                                {lab.docUrl ? "View document / PDF" : "Open resource"}
                                                            </a>
                                                        ) : null}
                                                    </div>
                                                    <p className="mt-1 text-sm text-muted">{lab.summary}</p>
                                                </li>
                                            );
                                        })}
                                    </ul>

                                    {groupLabs.length > LAB_GROUP_INITIAL ? (
                                        <div className="mt-4">
                                            <button
                                                type="button"
                                                onClick={() => toggleLabGroup(groupName)}
                                                className="text-xs font-semibold text-violet-deep underline underline-offset-4 dark:text-violet-light"
                                            >
                                                {showAllInGroup
                                                    ? "Show fewer labs"
                                                    : `View all ${groupLabs.length} labs in ${groupName}`}
                                            </button>
                                        </div>
                                    ) : null}
                                </div>
                            );
                        })}
                    </div>
                )
            ) : null}

            {/* Tab 3: Experience */}
            {activeTab === "experience" ? (
                <div className="space-y-4">
                    {filteredExperience.slice(startIdx, endIdx).map((job) => {
                        const docLink = job.docUrl || job.externalUrl || job.url;
                        return (
                            <article
                                key={job.id}
                                className="rounded-2xl border border-line bg-surface p-6"
                            >
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <div>
                                        <h2 className="font-display text-xl font-bold text-ink">{job.role}</h2>
                                        <p className="text-sm font-medium text-muted">
                                            {job.org} {job.period ? `• ${job.period}` : ""}
                                        </p>
                                    </div>
                                    <span className="rounded-md border border-line bg-paper px-2.5 py-1 text-xs font-semibold uppercase text-muted">
                    {job.track || job.page}
                  </span>
                                </div>
                                {job.summary ? (
                                    <p className="mt-3 text-sm text-ink/90">{job.summary}</p>
                                ) : null}
                                {job.bullets.length > 0 ? (
                                    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink/90">
                                        {job.bullets.map((b) => (
                                            <li key={b}>{b}</li>
                                        ))}
                                    </ul>
                                ) : null}
                                {docLink ? (
                                    <p className="mt-3">
                                        <a
                                            href={docLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-semibold text-violet-deep underline underline-offset-4 dark:text-violet-light"
                                        >
                                            {job.docUrl ? "View documentation" : "Open link"}
                                        </a>
                                    </p>
                                ) : null}
                            </article>
                        );
                    })}
                </div>
            ) : null}

            {/* Tab 4: Research */}
            {activeTab === "research" ? (
                <div className="space-y-4">
                    {filteredResearch.slice(startIdx, endIdx).map((paper) => {
                        const docLink = paper.docUrl || paper.externalUrl || paper.url;
                        return (
                            <article
                                key={paper.id}
                                className="rounded-2xl border border-line bg-surface p-6"
                            >
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                    {paper.context} {paper.year ? `• ${paper.year}` : ""}
                                </p>
                                <h2 className="mt-1 font-display text-xl font-bold text-ink">
                                    {paper.title}
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-ink/90">{paper.summary}</p>
                                {docLink ? (
                                    <p className="mt-3">
                                        <a
                                            href={docLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-semibold text-violet-deep underline underline-offset-4 dark:text-violet-light"
                                        >
                                            {paper.docUrl ? "View / Download PDF" : "Open link"}
                                        </a>
                                    </p>
                                ) : null}
                            </article>
                        );
                    })}
                </div>
            ) : null}

            {/* Tab 5: Certificates */}
            {activeTab === "credentials" ? (
                <div className="grid gap-4 md:grid-cols-2">
                    {filteredCredentials.slice(startIdx, endIdx).map((cred) => {
                        const link = cred.docUrl || cred.verifyUrl || cred.url;
                        return (
                            <article
                                key={cred.id}
                                className="rounded-2xl border border-line bg-surface p-6"
                            >
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                    {cred.issuer}
                                </p>
                                <h2 className="mt-1 font-display text-lg font-bold text-ink">{cred.name}</h2>
                                {cred.detail ? (
                                    <p className="mt-2 text-sm text-ink/90">{cred.detail}</p>
                                ) : null}
                                {link ? (
                                    <p className="mt-3">
                                        <a
                                            href={link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-semibold text-violet-deep underline underline-offset-4 dark:text-violet-light"
                                        >
                                            {cred.docUrl ? "View certificate PDF" : "Verify credential"}
                                        </a>
                                    </p>
                                ) : null}
                            </article>
                        );
                    })}
                </div>
            ) : null}

            {/* Tab 6: Recognition */}
            {activeTab === "recognition" ? (
                <div className="grid gap-4 md:grid-cols-2">
                    {filteredRecognition.slice(startIdx, endIdx).map((rec) => {
                        const link = rec.docUrl || rec.url || rec.externalUrl;
                        return (
                            <article
                                key={rec.id}
                                className="rounded-2xl border border-line bg-surface p-6"
                            >
                                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                    {[rec.issuer, rec.year].filter(Boolean).join(" • ") || "Honour"}
                                </p>
                                <h2 className="mt-1 font-display text-lg font-bold text-ink">{rec.title}</h2>
                                <p className="mt-2 text-sm text-ink/90">{rec.detail}</p>
                                {link ? (
                                    <p className="mt-3">
                                        <a
                                            href={link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-semibold text-violet-deep underline underline-offset-4 dark:text-violet-light"
                                        >
                                            {rec.docUrl ? "View document" : "View details"}
                                        </a>
                                    </p>
                                ) : null}
                            </article>
                        );
                    })}
                </div>
            ) : null}
        </div>
    );
}