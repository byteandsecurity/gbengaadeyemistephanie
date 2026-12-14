"use client";

import { useActionState, useMemo, useState } from "react";
import {
    createExperienceItem,
    setExperienceCardState,
    setExperienceItemState,
    updateExperienceCard,
    type ExperienceActionResult,
} from "@/app/admin/experience/actions";
import { StatusBanner } from "@/components/admin/StatusBanner";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import { EditExperienceItemForm } from "./EditExperienceItemForm";
import { LinkedItemsPicker } from "./LinkedItemsPicker";
import {
    inputClass,
    labelClass,
    type ExperienceCardRecord,
    type ExperienceItemRecord,
    type ExperienceLinksMap,
    type LinkedOption,
} from "./types";

interface ExperienceCardDrawerProps {
    card: ExperienceCardRecord;
    cardItems: ExperienceItemRecord[];
    availableCards: ExperienceCardRecord[];
    projectOptions: LinkedOption[];
    researchOptions?: LinkedOption[];
    linksByExperienceId?: ExperienceLinksMap;
    onClose: () => void;
}

type ExpandedLinksSection = {
    itemId: string;
    section: "projects" | "research";
} | null;

export function ExperienceCardDrawer({
                                         card,
                                         cardItems,
                                         availableCards,
                                         projectOptions,
                                         researchOptions = [],
                                         linksByExperienceId = {},
                                         onClose,
                                     }: ExperienceCardDrawerProps) {
    const [state, formAction, isPending] = useActionState<
        ExperienceActionResult | null,
        FormData
    >(updateExperienceCard.bind(null, card.id), null);

    const [itemState, itemFormAction, isCreatingItem] = useActionState<
        ExperienceActionResult | null,
        FormData
    >(createExperienceItem.bind(null, card.id), null);

    const [editingItemId, setEditingItemId] = useState<string | null>(null);
    const [expandedLinks, setExpandedLinks] = useState<ExpandedLinksSection>(null);

    const projectTitleById = useMemo(
        () => new Map(projectOptions.map((opt) => [opt.id, opt.title])),
        [projectOptions],
    );

    const researchTitleById = useMemo(
        () => new Map(researchOptions.map((opt) => [opt.id, opt.title])),
        [researchOptions],
    );

    function toggleLinksSection(itemId: string, section: "projects" | "research") {
        setExpandedLinks((prev) =>
            prev?.itemId === itemId && prev?.section === section
                ? null
                : { itemId, section },
        );
    }

    return (
        <div className="space-y-6 rounded-2xl border border-amber-400/40 bg-surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
          <span className="inline-flex rounded-full bg-amber-500/15 px-2.5 py-0.5 font-display text-xs font-semibold text-amber-300">
            Card Details &bull; {card.lifecycleState}
          </span>
                    <h2 className="mt-1.5 text-2xl font-bold text-ink">{card.name}</h2>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-line bg-paper px-3.5 py-2 font-display text-xs font-semibold text-ink hover:border-amber-300"
                >
                    &larr; Back to Cards
                </button>
            </div>

            {/* Edit Parent Card */}
            <form
                action={formAction}
                className="space-y-4 rounded-xl border border-line bg-paper/60 p-4 sm:p-5"
            >
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-amber-300">
                    Edit Experience Card
                </h3>

                {state ? (
                    <StatusBanner
                        message={state.message}
                        nonce={state.nonce}
                        variant={state.ok ? "success" : "error"}
                    />
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelClass}>Card Name *</label>
                        <input
                            name="name"
                            type="text"
                            required
                            defaultValue={card.name}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Track</label>
                        <select
                            key={`exp-card-track-${card.id}-${card.track ?? "both"}`}
                            name="track"
                            defaultValue={card.track ?? "both"}
                            className={inputClass}
                        >
                            <option value="none">None (General Track)</option>
                            <option value="both">Both (Software &amp; Cybersecurity)</option>
                            <option value="software">Software</option>
                            <option value="cybersecurity">Cybersecurity</option>
                        </select>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                        <label className={labelClass}>Context</label>
                        <input
                            name="context"
                            type="text"
                            defaultValue={card.context ?? ""}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Category</label>
                        <input
                            name="category"
                            type="text"
                            defaultValue={card.category ?? ""}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Region / Location</label>
                        <input
                            name="region"
                            type="text"
                            defaultValue={card.region ?? ""}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                        name="description"
                        rows={3}
                        defaultValue={card.description}
                        className={inputClass}
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className={labelClass}>Link URL</label>
                        <input
                            name="url"
                            type="url"
                            defaultValue={card.url ?? ""}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Tags (one per line)</label>
                        <textarea
                            name="tags"
                            rows={2}
                            defaultValue={card.tags.join("\n")}
                            className={inputClass}
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <label className="inline-flex items-center gap-2 text-sm text-ink">
                        <input
                            name="featured"
                            type="checkbox"
                            defaultChecked={card.featured}
                            className="h-4 w-4 rounded border-line accent-amber-400"
                        />
                        <span>Featured</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="submit"
                            disabled={isPending}
                            className="rounded-xl bg-amber-400 px-4 py-2 font-display text-xs font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-60"
                        >
                            {isPending ? "Saving..." : "Save Card"}
                        </button>
                        {card.lifecycleState !== "deleted" ? (
                            <button
                                type="button"
                                onClick={async () => {
                                    await setExperienceCardState(card.id, "deleted");
                                    onClose();
                                }}
                                className="rounded-xl border border-danger/40 bg-danger-soft px-3.5 py-2 font-display text-xs font-semibold text-danger hover:bg-danger hover:text-white"
                            >
                                Move Card to Trash
                            </button>
                        ) : null}
                    </div>
                </div>
            </form>

            {/* Nested Experience Roles */}
            <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-ink">
                    Roles in {card.name} ({cardItems.length})
                </h3>

                {cardItems.length === 0 ? (
                    <p className="rounded-xl border border-line bg-paper/50 px-4 py-5 text-sm text-muted">
                        No roles inside this card yet. Add one below.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {cardItems.map((item) => {
                            const isEditing = editingItemId === item.id;
                            const itemLinks = linksByExperienceId[item.id];
                            const resolvedProjectIds =
                                itemLinks?.projectIds ??
                                (item.linkedProjectId ? [item.linkedProjectId] : []);
                            const resolvedResearchIds = itemLinks?.researchIds ?? [];

                            const showProjectsPanel =
                                !isEditing &&
                                expandedLinks?.itemId === item.id &&
                                expandedLinks?.section === "projects";
                            const showResearchPanel =
                                !isEditing &&
                                expandedLinks?.itemId === item.id &&
                                expandedLinks?.section === "research";

                            return (
                                <div
                                    key={item.id}
                                    className="space-y-3 rounded-xl border border-line bg-paper/70 p-4"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h4 className="font-display text-base font-bold text-ink">
                                                    {item.role}
                                                </h4>
                                                <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-display text-[11px] font-semibold text-muted">
                          {item.lifecycleState}
                        </span>
                                                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-display text-[11px] font-medium text-amber-300">
                          {item.track}
                        </span>
                                                {item.period ? (
                                                    <span className="text-xs text-muted">{item.period}</span>
                                                ) : null}
                                            </div>

                                            {item.summary ? (
                                                <p className="line-clamp-2 text-sm text-muted">
                                                    {item.summary}
                                                </p>
                                            ) : null}

                                            {/* Compact Counts (only shown when Edit is closed) */}
                                            {!isEditing &&
                                            (resolvedProjectIds.length > 0 ||
                                                resolvedResearchIds.length > 0) ? (
                                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                                    {resolvedProjectIds.length > 0 ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                toggleLinksSection(item.id, "projects")
                                                            }
                                                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-display text-[11px] font-semibold transition ${
                                                                showProjectsPanel
                                                                    ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                                                                    : "border-line bg-surface text-ink hover:border-amber-400/40"
                                                            }`}
                                                        >
                                                            <span>Projects ({resolvedProjectIds.length})</span>
                                                            <span className="text-[10px] text-muted">
                                {showProjectsPanel ? "▲" : "▼"}
                              </span>
                                                        </button>
                                                    ) : null}

                                                    {resolvedResearchIds.length > 0 ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                toggleLinksSection(item.id, "research")
                                                            }
                                                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-display text-[11px] font-semibold transition ${
                                                                showResearchPanel
                                                                    ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                                                                    : "border-line bg-surface text-ink hover:border-amber-400/40"
                                                            }`}
                                                        >
                                                            <span>Research ({resolvedResearchIds.length})</span>
                                                            <span className="text-[10px] text-muted">
                                {showResearchPanel ? "▲" : "▼"}
                              </span>
                                                        </button>
                                                    ) : null}
                                                </div>
                                            ) : null}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (!isEditing && expandedLinks?.itemId === item.id) {
                                                        setExpandedLinks(null);
                                                    }
                                                    setEditingItemId(isEditing ? null : item.id);
                                                }}
                                                className="rounded-lg border border-line bg-surface px-3 py-1.5 font-display text-xs font-medium text-ink hover:border-amber-300"
                                            >
                                                {isEditing ? "Cancel" : "Edit"}
                                            </button>
                                            {item.lifecycleState !== "deleted" ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setExperienceItemState(item.id, "deleted")}
                                                    className="rounded-lg border border-danger/35 bg-danger-soft px-3 py-1.5 font-display text-xs font-medium text-danger hover:bg-danger hover:text-white"
                                                >
                                                    Delete
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setExperienceItemState(item.id, "live")}
                                                    className="rounded-lg border border-emerald/35 bg-emerald-soft px-3 py-1.5 font-display text-xs font-medium text-emerald-light"
                                                >
                                                    Restore
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Expanded Linked Projects Card (only when Edit is closed) */}
                                    {showProjectsPanel ? (
                                        <div className="rounded-xl border border-line bg-surface/90 p-3">
                                            <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="font-display text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          Linked Projects ({resolvedProjectIds.length})
                        </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setExpandedLinks(null)}
                                                    className="font-display text-[11px] text-muted hover:text-ink"
                                                >
                                                    Close
                                                </button>
                                            </div>
                                            <ul className="divide-y divide-line/60 text-xs text-ink">
                                                {resolvedProjectIds.map((pid) => (
                                                    <li key={`proj-${pid}`} className="py-1.5">
                                                        {projectTitleById.get(pid) ?? pid}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ) : null}

                                    {/* Expanded Linked Research Card (only when Edit is closed) */}
                                    {showResearchPanel ? (
                                        <div className="rounded-xl border border-line bg-surface/90 p-3">
                                            <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="font-display text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          Linked Research ({resolvedResearchIds.length})
                        </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setExpandedLinks(null)}
                                                    className="font-display text-[11px] text-muted hover:text-ink"
                                                >
                                                    Close
                                                </button>
                                            </div>
                                            <ul className="divide-y divide-line/60 text-xs text-ink">
                                                {resolvedResearchIds.map((rid) => (
                                                    <li key={`res-${rid}`} className="py-1.5">
                                                        {researchTitleById.get(rid) ?? rid}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ) : null}

                                    {isEditing ? (
                                        <EditExperienceItemForm
                                            item={item}
                                            availableCards={availableCards}
                                            projectOptions={projectOptions}
                                            researchOptions={researchOptions}
                                            initialProjectIds={resolvedProjectIds}
                                            initialResearchIds={resolvedResearchIds}
                                            onClose={() => setEditingItemId(null)}
                                        />
                                    ) : null}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Create New Experience Role */}
                <form
                    action={itemFormAction}
                    className="space-y-4 rounded-xl border border-line bg-paper/60 p-4 sm:p-5"
                >
                    <h4 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-light">
                        Add Experience Role
                    </h4>

                    {itemState ? (
                        <StatusBanner
                            message={itemState.message}
                            nonce={itemState.nonce}
                            variant={itemState.ok ? "success" : "error"}
                        />
                    ) : null}

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Role Title *</label>
                            <input
                                name="role"
                                type="text"
                                required
                                placeholder="e.g., Full-Stack Engineer"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Employment Type</label>
                            <input
                                name="employmentType"
                                type="text"
                                placeholder="Full-time, Internship..."
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-4">
                        <div>
                            <label className={labelClass}>Track</label>
                            <select
                                key={`new-exp-track-${card.id}-${card.track ?? "both"}`}
                                name="track"
                                defaultValue={card.track ?? "both"}
                                className={inputClass}
                            >
                                <option value="none">None (General Track)</option>
                                <option value="both">Both (Software &amp; Cybersecurity)</option>
                                <option value="software">Software</option>
                                <option value="cybersecurity">Cybersecurity</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Start Date</label>
                            <input
                                name="startDate"
                                type="text"
                                placeholder="2025-01"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>End Date</label>
                            <input
                                name="endDate"
                                type="text"
                                placeholder="2026-06"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Period Label</label>
                            <input
                                name="period"
                                type="text"
                                placeholder="Jan 2025 – Present"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Status</label>
                        <input
                            name="status"
                            type="text"
                            placeholder="Active, Completed..."
                            className={inputClass}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <LinkedItemsPicker
                            key={`new-exp-proj-${itemState?.nonce ?? 0}`}
                            label="Linked Projects"
                            fieldName="linkedProjectIds"
                            options={projectOptions}
                            emptyText="No projects available to link."
                        />
                        <LinkedItemsPicker
                            key={`new-exp-res-${itemState?.nonce ?? 0}`}
                            label="Linked Research"
                            fieldName="linkedResearchIds"
                            options={researchOptions}
                            emptyText="No research items available to link."
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Summary</label>
                        <textarea
                            name="summary"
                            rows={2}
                            placeholder="Role summary and impact..."
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Responsibilities (one per line)</label>
                        <textarea
                            name="responsibilities"
                            rows={2}
                            placeholder={"Architected server actions\nHardened auth & RBAC"}
                            className={inputClass}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                            <label htmlFor={`new-exp-doc-${card.id}`} className={labelClass}>
                                Document URL
                            </label>
                            <input
                                id={`new-exp-doc-${card.id}`}
                                name="docUrl"
                                type="url"
                                placeholder="https://utfs.io/..."
                                className={inputClass}
                            />
                            <UploadThingButton
                                endpoint="documentUploader"
                                targetInputId={`new-exp-doc-${card.id}`}
                                label="Upload document"
                            />
                        </div>
                        <div>
                            <label className={labelClass}>External URL</label>
                            <input
                                name="externalUrl"
                                type="url"
                                placeholder="https://..."
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Link URL</label>
                            <input
                                name="url"
                                type="url"
                                placeholder="https://..."
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Additional Documents (one URL per line)</label>
                        <textarea
                            name="additionalDocsText"
                            rows={2}
                            placeholder={"https://utfs.io/...\nhttps://..."}
                            className={inputClass}
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-5 text-sm text-ink">
                            <label className="inline-flex items-center gap-2">
                                <input
                                    name="isCurrent"
                                    type="checkbox"
                                    className="h-4 w-4 rounded border-line accent-amber-400"
                                />
                                <span>Current role</span>
                            </label>
                            <label className="inline-flex items-center gap-2">
                                <input
                                    name="published"
                                    type="checkbox"
                                    defaultChecked={card.lifecycleState === "live"}
                                    className="h-4 w-4 rounded border-line accent-amber-400"
                                />
                                <span>Published</span>
                            </label>
                            <label className="inline-flex items-center gap-2">
                                <input
                                    name="featured"
                                    type="checkbox"
                                    className="h-4 w-4 rounded border-line accent-amber-400"
                                />
                                <span>Featured</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={isCreatingItem}
                            className="w-full rounded-xl bg-emerald px-4 py-2 font-display text-xs font-semibold text-zinc-950 hover:bg-emerald-light disabled:opacity-60 sm:w-auto"
                        >
                            {isCreatingItem ? "Adding..." : "Add Role"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}