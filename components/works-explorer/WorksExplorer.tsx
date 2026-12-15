"use client";

import { useMemo, useState } from "react";
import type { LabProject, ParentCard } from "@/content/types";
import { CardItemsModal } from "./CardItemsModal";
import {
    CredentialsTab,
    RecognitionTab,
} from "./CredentialsAndRecognitionTabs";
import { ExperienceTab, ResearchTab } from "./ExperienceAndResearchTabs";
import { LabsTab } from "./LabsTab";
import { ParentCardsGrid } from "./ParentCardsGrid";
import { ProjectsTab } from "./ProjectsTab";
import {
    EXPERIENCE_PAGE_SIZE,
    matchesTrackFilter,
    normalizeText,
    PARENT_CARD_PAGE_SIZE,
    PROJECT_PAGE_SIZE,
    sortFeaturedFirst,
    STANDARD_ITEM_PAGE_SIZE,
    type LinkPill,
    type TrackFilter,
    type WorkTab,
    type WorksExplorerProps,
} from "./types";

const LAB_GROUP_INITIAL = 3;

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
                                  links = [],
                              }: WorksExplorerProps) {
    const [activeTab, setActiveTab] = useState<WorkTab>("projects");
    const [track, setTrack] = useState<TrackFilter>("all");
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [showParentCards, setShowParentCards] = useState(true);
    const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
    const [expandedLabGroups, setExpandedLabGroups] = useState<Record<string, boolean>>({});
    const [activeModalCard, setActiveModalCard] = useState<ParentCard<unknown> | null>(null);
    const [expandedModalItemIds, setExpandedModalItemIds] = useState<Record<string, boolean>>({});

    const q = query.trim().toLowerCase();

    const toggleExpanded = (id: string) => {
        setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const toggleLabGroup = (groupName: string) => {
        setExpandedLabGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
    };

    const toggleModalItem = (itemKey: string) => {
        setExpandedModalItemIds((prev) => ({ ...prev, [itemKey]: !prev[itemKey] }));
    };

    const openCardModal = (card: ParentCard<unknown>) => {
        setExpandedModalItemIds({});
        setActiveModalCard(card);
    };

    const filterCardForTrack = (card: ParentCard<unknown>): ParentCard<unknown> | null => {
        const cardItems = Array.isArray(card.items) ? card.items : [];
        if (track === "all") return { ...card, items: cardItems };

        const cardTrack = (card as { track?: string | null }).track;
        const matchingItems = cardItems.filter((item) => {
            const itemObj = item as { track?: string | null; pages?: string[] };
            const effectiveTrack = itemObj.track ?? cardTrack;
            return matchesTrackFilter(track, effectiveTrack, itemObj.pages, "both");
        });

        if (matchingItems.length > 0) {
            return { ...card, items: matchingItems };
        }

        if (cardItems.length === 0) {
            if (cardTrack) {
                return matchesTrackFilter(track, cardTrack, undefined, "both")
                    ? { ...card, items: [] }
                    : null;
            }
            if (track === "software") {
                return card.featuredSoftware || card.featured ? { ...card, items: [] } : null;
            }
            if (track === "cybersecurity") {
                return card.featuredCyber || card.featured ? { ...card, items: [] } : null;
            }
            return card.featured ? { ...card, items: [] } : null;
        }

        return null;
    };

    const titleByDomainAndId = useMemo(() => {
        const map = new Map<string, string>();
        for (const p of projects) map.set(`projects:${p.id}`, p.title);
        for (const l of labs) map.set(`lab_projects:${l.id}`, `Project ${l.number}: ${l.title}`);
        for (const e of experience) {
            map.set(`experience:${e.id}`, e.org ? `${e.role} (${e.org})` : e.role);
        }
        for (const r of research) map.set(`research:${r.id}`, r.title);
        for (const c of credentials) map.set(`credentials:${c.id}`, c.name);
        for (const rec of recognition) map.set(`recognition:${rec.id}`, rec.title);
        return map;
    }, [projects, labs, experience, research, credentials, recognition]);

    const getForwardLinks = (
        domain: string,
        id: string,
        fallbackProjectId?: string,
    ): LinkPill[] => {
        const resolved: LinkPill[] = [];
        const seen = new Set<string>();

        for (const link of links) {
            if (link.sourceDomain === domain && link.sourceId === id) {
                const targetKey = `${link.targetDomain}:${link.targetId}`;
                if (seen.has(targetKey)) continue;
                seen.add(targetKey);
                resolved.push({
                    key: `fwd-${link.id}-${targetKey}`,
                    label: titleByDomainAndId.get(targetKey) ?? link.targetId,
                    relation: link.relationLabel,
                });
            }
        }

        if (fallbackProjectId) {
            const fallbackKey = `projects:${fallbackProjectId}`;
            if (!seen.has(fallbackKey)) {
                seen.add(fallbackKey);
                resolved.push({
                    key: `fallback-${fallbackKey}`,
                    label: titleByDomainAndId.get(fallbackKey) ?? fallbackProjectId,
                    relation: "project",
                });
            }
        }

        return resolved;
    };

    const getReferencedIn = (domain: string, id: string): LinkPill[] => {
        const resolved: LinkPill[] = [];
        const seen = new Set<string>();

        for (const link of links) {
            if (link.targetDomain === domain && link.targetId === id) {
                const sourceKey = `${link.sourceDomain}:${link.sourceId}`;
                if (seen.has(sourceKey)) continue;
                seen.add(sourceKey);
                resolved.push({
                    key: `rev-${link.id}-${sourceKey}`,
                    label: titleByDomainAndId.get(sourceKey) ?? link.sourceId,
                });
            }
        }

        return resolved;
    };

    const filteredProjects = useMemo(() => {
        return sortFeaturedFirst(
            projects.filter((p) => {
                if (!matchesTrackFilter(track, p.track)) return false;
                if (!q) return true;
                return (
                    normalizeText(p.title).includes(q) ||
                    normalizeText(p.tagline).includes(q) ||
                    normalizeText(p.description).includes(q) ||
                    p.stack.some((s) => normalizeText(s).includes(q)) ||
                    p.highlights.some((h) => normalizeText(h).includes(q))
                );
            }),
        );
    }, [projects, track, q]);

    const filteredLabs = useMemo(() => {
        return sortFeaturedFirst(
            labs.filter((l) => {
                const labTrack = (l as { track?: string | null }).track ?? "cybersecurity";
                if (!matchesTrackFilter(track, labTrack, ["security"])) return false;
                if (!q) return true;
                return (
                    normalizeText(l.title).includes(q) ||
                    normalizeText(l.group).includes(q) ||
                    normalizeText(l.summary).includes(q) ||
                    l.tags.some((t) => normalizeText(t).includes(q))
                );
            }),
        );
    }, [labs, track, q]);

    const filteredExperience = useMemo(() => {
        return sortFeaturedFirst(
            experience.filter((e) => {
                if (
                    !matchesTrackFilter(
                        track,
                        e.track,
                        e.page === "security" ? ["security"] : ["software"],
                    )
                ) {
                    return false;
                }
                if (!q) return true;
                return (
                    normalizeText(e.role).includes(q) ||
                    normalizeText(e.org).includes(q) ||
                    normalizeText(e.summary).includes(q) ||
                    e.bullets.some((b) => normalizeText(b).includes(q))
                );
            }),
        );
    }, [experience, track, q]);

    const filteredResearch = useMemo(() => {
        return sortFeaturedFirst(
            research.filter((r) => {
                const resTrack = (r as { track?: string | null }).track;
                if (!matchesTrackFilter(track, resTrack, r.pages)) return false;
                if (!q) return true;
                return (
                    normalizeText(r.title).includes(q) ||
                    normalizeText(r.context).includes(q) ||
                    normalizeText(r.summary).includes(q)
                );
            }),
        );
    }, [research, track, q]);

    const filteredCredentials = useMemo(() => {
        return sortFeaturedFirst(
            credentials.filter((c) => {
                const credTrack = (c as { track?: string | null }).track;
                if (!matchesTrackFilter(track, credTrack)) return false;
                if (!q) return true;
                return (
                    normalizeText(c.name).includes(q) ||
                    normalizeText(c.issuer).includes(q) ||
                    normalizeText(c.detail).includes(q)
                );
            }),
        );
    }, [credentials, track, q]);

    const filteredRecognition = useMemo(() => {
        return sortFeaturedFirst(
            recognition.filter((r) => {
                const recTrack = (r as { track?: string | null }).track;
                if (!matchesTrackFilter(track, recTrack)) return false;
                if (!q) return true;
                return (
                    normalizeText(r.title).includes(q) ||
                    normalizeText(r.issuer).includes(q) ||
                    normalizeText(r.detail).includes(q)
                );
            }),
        );
    }, [recognition, track, q]);

    const filterCardList = (list: ParentCard<unknown>[]): ParentCard<unknown>[] => {
        const result: ParentCard<unknown>[] = [];
        for (const c of list) {
            const trackFiltered = filterCardForTrack(c);
            if (!trackFiltered) continue;
            if (q) {
                const cardMatchesQuery =
                    normalizeText(trackFiltered.name).includes(q) ||
                    normalizeText(trackFiltered.context).includes(q) ||
                    normalizeText(trackFiltered.category).includes(q) ||
                    normalizeText(trackFiltered.description).includes(q) ||
                    trackFiltered.tags.some((tag) => normalizeText(tag).includes(q)) ||
                    trackFiltered.items.some((item) =>
                        JSON.stringify(item).toLowerCase().includes(q),
                    );
                if (!cardMatchesQuery) continue;
            }
            result.push(trackFiltered);
        }
        return sortFeaturedFirst(result);
    };

    const filteredCardSets = useMemo(
        () => ({
            labs: filterCardList(labProjectCards),
            experience: filterCardList(experienceCards),
            research: filterCardList(researchCards),
            credentials: filterCardList(credentialCards),
            recognition: filterCardList(recognitionCards),
        }),
        [
            labProjectCards,
            experienceCards,
            researchCards,
            credentialCards,
            recognitionCards,
            track,
            q,
        ],
    );

    const activeCardsForTab = useMemo(() => {
        switch (activeTab) {
            case "experience":
                return filteredCardSets.experience;
            case "labs":
                return filteredCardSets.labs;
            case "research":
                return filteredCardSets.research;
            case "credentials":
                return filteredCardSets.credentials;
            case "recognition":
                return filteredCardSets.recognition;
            default:
                return [];
        }
    }, [activeTab, filteredCardSets]);

    const isCardMode = activeTab !== "projects" && showParentCards;

    const pageSize = useMemo(() => {
        if (activeTab === "projects") return PROJECT_PAGE_SIZE;
        if (isCardMode) return PARENT_CARD_PAGE_SIZE;
        if (activeTab === "experience") return EXPERIENCE_PAGE_SIZE;
        return STANDARD_ITEM_PAGE_SIZE;
    }, [activeTab, isCardMode]);

    const tabs: Array<{ id: WorkTab; label: string; count: number }> = [
        { id: "projects", label: "Projects", count: filteredProjects.length },
        {
            id: "labs",
            label: "Lab Projects",
            count: showParentCards ? filteredCardSets.labs.length : filteredLabs.length,
        },
        {
            id: "experience",
            label: "Experience",
            count: showParentCards
                ? filteredCardSets.experience.length
                : filteredExperience.length,
        },
        {
            id: "research",
            label: "Research",
            count: showParentCards ? filteredCardSets.research.length : filteredResearch.length,
        },
        {
            id: "credentials",
            label: "Certificates",
            count: showParentCards
                ? filteredCardSets.credentials.length
                : filteredCredentials.length,
        },
        {
            id: "recognition",
            label: "Recognition",
            count: showParentCards
                ? filteredCardSets.recognition.length
                : filteredRecognition.length,
        },
    ];

    const activeCountByTab: Record<WorkTab, number> = {
        projects: filteredProjects.length,
        labs: showParentCards ? filteredCardSets.labs.length : filteredLabs.length,
        experience: showParentCards
            ? filteredCardSets.experience.length
            : filteredExperience.length,
        research: showParentCards ? filteredCardSets.research.length : filteredResearch.length,
        credentials: showParentCards
            ? filteredCardSets.credentials.length
            : filteredCredentials.length,
        recognition: showParentCards
            ? filteredCardSets.recognition.length
            : filteredRecognition.length,
    };

    const totalItems = activeCountByTab[activeTab];
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * pageSize;
    const endIdx = startIdx + pageSize;

    const labGroups = useMemo(() => {
        const map = new Map<string, LabProject[]>();
        for (const lab of filteredLabs.slice(startIdx, endIdx)) {
            const group = lab.group || "General Labs";
            const existing = map.get(group) ?? [];
            existing.push(lab);
            map.set(group, existing);
        }
        return Array.from(map.entries());
    }, [filteredLabs, startIdx, endIdx]);

    const selectTab = (next: WorkTab) => {
        setActiveTab(next);
        setPage(1);
        setExpandedIds({});
    };

    const selectTrack = (next: TrackFilter) => {
        setTrack(next);
        setPage(1);
        setExpandedIds({});
    };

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
                            { id: "both", label: "Both" },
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
                            onClick={() => {
                                setShowParentCards((v) => !v);
                                setPage(1);
                            }}
                            className="shrink-0 rounded-xl border border-line bg-paper px-3.5 py-2 font-display text-xs font-semibold text-ink transition-colors hover:border-violet/50"
                        >
                            {showParentCards ? "All Items View" : "Parent Cards View"}
                        </button>
                    ) : null}
                </div>
            </div>

            {/* Category Tabs — single horizontal row on mobile with visible scroll */}
            <div className="border-b border-line pb-4">
                <div
                    role="tablist"
                    aria-label="Works categories"
                    className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-2.5 [scrollbar-color:rgba(139,92,246,0.55)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-violet/50 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-surface"
                >
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => selectTab(tab.id)}
                                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-4 py-2 font-display text-sm font-semibold transition-colors ${
                                    isActive
                                        ? "bg-violet text-white"
                                        : "border border-line bg-surface text-muted hover:text-ink"
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                                        isActive ? "bg-white/20 text-white" : "bg-paper text-ink"
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>
                <p className="mt-1.5 text-[11px] text-muted sm:hidden">
                    Swipe or scroll horizontally to see all categories →
                </p>
            </div>

            {/* Pagination Summary */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
                <p>
                    Showing <strong className="text-ink">{totalItems}</strong>{" "}
                    {isCardMode
                        ? totalItems === 1
                            ? "parent card"
                            : "parent cards"
                        : totalItems === 1
                            ? "item"
                            : "items"}{" "}
                    - Page <strong className="text-ink">{safePage}</strong> of{" "}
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

            {/* Active Tab Content */}
            <div key={`${activeTab}-${track}-${showParentCards ? "cards" : "items"}-${safePage}`}>
                {isCardMode ? (
                    <ParentCardsGrid
                        cards={activeCardsForTab}
                        startIdx={startIdx}
                        endIdx={endIdx}
                        onOpenCard={openCardModal}
                    />
                ) : null}

                {!isCardMode && activeTab === "projects" ? (
                    <ProjectsTab
                        projects={filteredProjects.slice(startIdx, endIdx)}
                        expandedIds={expandedIds}
                        onToggleExpanded={toggleExpanded}
                        getReferencedIn={getReferencedIn}
                    />
                ) : null}

                {!isCardMode && activeTab === "labs" ? (
                    <LabsTab
                        labGroups={labGroups}
                        expandedLabGroups={expandedLabGroups}
                        onToggleLabGroup={toggleLabGroup}
                        initialPerGroup={LAB_GROUP_INITIAL}
                    />
                ) : null}

                {!isCardMode && activeTab === "experience" ? (
                    <ExperienceTab
                        experience={filteredExperience.slice(startIdx, endIdx)}
                        expandedIds={expandedIds}
                        onToggleExpanded={toggleExpanded}
                        getForwardLinks={getForwardLinks}
                        getReferencedIn={getReferencedIn}
                    />
                ) : null}

                {!isCardMode && activeTab === "research" ? (
                    <ResearchTab
                        research={filteredResearch.slice(startIdx, endIdx)}
                        getForwardLinks={getForwardLinks}
                        getReferencedIn={getReferencedIn}
                    />
                ) : null}

                {!isCardMode && activeTab === "credentials" ? (
                    <CredentialsTab
                        credentials={filteredCredentials.slice(startIdx, endIdx)}
                        getReferencedIn={getReferencedIn}
                    />
                ) : null}

                {!isCardMode && activeTab === "recognition" ? (
                    <RecognitionTab
                        recognition={filteredRecognition.slice(startIdx, endIdx)}
                        getReferencedIn={getReferencedIn}
                    />
                ) : null}
            </div>

            {totalPages > 1 ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
                    <span>
                        Page <strong className="text-ink">{safePage}</strong> of{" "}
                        <strong className="text-ink">{totalPages}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink disabled:opacity-40"
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            className="rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            ) : null}

            <CardItemsModal
                card={activeModalCard}
                expandedIds={expandedModalItemIds}
                onToggleItem={toggleModalItem}
                onClose={() => setActiveModalCard(null)}
            />
        </div>
    );
}