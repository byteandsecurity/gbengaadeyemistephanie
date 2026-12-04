// Single place the public pages read content from.
//
// With DATABASE_URL set, content comes from Postgres and only items marked
// published = true AND lifecycle_state = 'live' are returned.
// Featured items/cards sort first, followed by position and creation order.

import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getDb, hasDatabase } from "@/db";
import * as t from "@/db/schema";
import {
  credentials as staticCredentials,
  profile as staticProfile,
  recognition as staticRecognition,
} from "@/content/profile";
import {
  experience as staticExperience,
  securityExperience as staticSecurityExperience,
} from "@/content/experience";
import { projects as staticProjects, research as staticResearch } from "@/content/projects";
import { labs as staticLabs, stages as staticStages } from "@/content/security";
import type {
  CardDomain,
  Credential,
  Experience,
  ItemLink,
  LabProject,
  ParentCard,
  Profile,
  Project,
  Recognition,
  Research,
  Stage,
  Status,
  Track,
} from "@/content/types";

const orEmpty = <T,>(v: T | null | undefined): T | undefined => (v == null ? undefined : v);

export async function getProfile(): Promise<Profile> {
  if (!hasDatabase()) return staticProfile;
  const [row] = await getDb().select().from(t.profile).where(eq(t.profile.id, 1));
  if (!row) return staticProfile;
  return {
    name: row.name,
    shortName: row.shortName,
    headline: row.headline,
    intro: row.intro,
    about: row.about,
    avatarUrl: orEmpty(row.avatarUrl),
    cvDocUrl: orEmpty(row.cvDocUrl),
    email: row.email,
    linkedin: row.linkedin,
    github: row.github,
    brandGithub: row.brandGithub,
    socialLinks: row.socialLinks,
    brandLinks: row.brandLinks,
    focusAreas: row.focusAreas,
    panels: {
      software: {
        title: row.softwareTitle,
        lead: row.softwareLead,
        proof: row.softwareProof,
        cta: row.softwareCta,
      },
      security: {
        title: row.securityTitle,
        lead: row.securityLead,
        proof: row.securityProof,
        cta: row.securityCta,
      },
    },
  };
}

export async function getParentCards(domain?: CardDomain) {
  if (!hasDatabase()) return [];
  const conditions = [
    eq(t.parentCards.published, true),
    eq(t.parentCards.lifecycleState, "live"),
  ];
  if (domain) conditions.push(eq(t.parentCards.domain, domain));

  return getDb()
      .select()
      .from(t.parentCards)
      .where(and(...conditions))
      .orderBy(
          desc(t.parentCards.featured),
          asc(t.parentCards.position),
          asc(t.parentCards.createdAt),
      );
}

export async function getCredentials(page?: "home" | "security"): Promise<Credential[]> {
  if (!hasDatabase()) {
    return page
        ? staticCredentials.filter((c) => c.pages.includes(page))
        : staticCredentials;
  }
  const rows = await getDb()
      .select()
      .from(t.credentialItems)
      .where(
          and(
              eq(t.credentialItems.published, true),
              eq(t.credentialItems.lifecycleState, "live"),
          ),
      )
      .orderBy(
          desc(t.credentialItems.featured),
          asc(t.credentialItems.position),
          asc(t.credentialItems.createdAt),
      );

  const mapped: Credential[] = rows.map((r) => ({
    id: r.id,
    cardId: orEmpty(r.cardId),
    name: r.title,
    issuer: r.issuer,
    detail: r.description ?? "",
    credentialType: orEmpty(r.credentialType),
    issueDate: orEmpty(r.issueDate),
    expiryDate: orEmpty(r.expiryDate),
    credentialId: orEmpty(r.credentialId),
    imageUrl: orEmpty(r.imageUrl),
    verifyUrl: orEmpty(r.verifyUrl),
    docUrl: orEmpty(r.docUrl),
    url: orEmpty(r.url),
    featured: r.featured,
    pages: (r.pages?.length ? r.pages : ["home", "security"]) as Credential["pages"],
  }));

  return page ? mapped.filter((c) => c.pages.includes(page)) : mapped;
}

export async function getRecognition(): Promise<Recognition[]> {
  if (!hasDatabase()) return staticRecognition;
  const rows = await getDb()
      .select()
      .from(t.recognitionItems)
      .where(
          and(
              eq(t.recognitionItems.published, true),
              eq(t.recognitionItems.lifecycleState, "live"),
          ),
      )
      .orderBy(
          desc(t.recognitionItems.featured),
          asc(t.recognitionItems.position),
          asc(t.recognitionItems.createdAt),
      );

  return rows.map((r) => ({
    id: r.id,
    cardId: orEmpty(r.cardId),
    title: r.title,
    issuer: orEmpty(r.issuer),
    year: orEmpty(r.year),
    recognitionType: orEmpty(r.recognitionType),
    detail: r.description ?? "",
    imageUrl: orEmpty(r.imageUrl),
    url: orEmpty(r.url),
    docUrl: orEmpty(r.docUrl),
    externalUrl: orEmpty(r.externalUrl),
    featured: r.featured,
  }));
}

export async function getExperience(page?: "software" | "security"): Promise<Experience[]> {
  if (!hasDatabase()) {
    if (!page) return [...staticExperience, ...staticSecurityExperience];
    return page === "software" ? staticExperience : staticSecurityExperience;
  }

  const rows = await getDb()
      .select()
      .from(t.experienceItems)
      .where(
          and(
              eq(t.experienceItems.published, true),
              eq(t.experienceItems.lifecycleState, "live"),
          ),
      )
      .orderBy(
          desc(t.experienceItems.featured),
          asc(t.experienceItems.position),
          asc(t.experienceItems.createdAt),
      );

  const mapped: Experience[] = rows.map((r) => {
    const resolvedPage: "software" | "security" =
        r.track === "cybersecurity" ? "security" : "software";
    return {
      id: r.id,
      cardId: orEmpty(r.cardId),
      role: r.role,
      org: r.lastCardName ?? "",
      employmentType: orEmpty(r.employmentType),
      track: r.track as Track,
      place: orEmpty(r.summary),
      startDate: orEmpty(r.startDate),
      endDate: orEmpty(r.endDate),
      isCurrent: r.isCurrent,
      period: r.period,
      status: orEmpty(r.status) as Status | undefined,
      summary: orEmpty(r.summary),
      bullets: r.responsibilities,
      linkedProjectId: orEmpty(r.linkedProjectId),
      docUrl: orEmpty(r.docUrl),
      externalUrl: orEmpty(r.externalUrl),
      url: orEmpty(r.url),
      featured: r.featured,
      page: resolvedPage,
    };
  });

  if (!page) return mapped;
  return mapped.filter(
      (e) =>
          e.track === "both" ||
          (page === "security" && e.track === "cybersecurity") ||
          (page === "software" && e.track === "software"),
  );
}

export async function getProjects(): Promise<Project[]> {
  if (!hasDatabase()) return staticProjects;
  const rows = await getDb()
      .select()
      .from(t.projects)
      .where(
          and(
              eq(t.projects.published, true),
              eq(t.projects.lifecycleState, "live"),
          ),
      )
      .orderBy(
          desc(t.projects.featured),
          asc(t.projects.position),
          asc(t.projects.createdAt),
      );

  return rows.map((r) => ({
    id: r.id,
    slug: orEmpty(r.slug),
    title: r.title,
    tier: (r.tier as Project["tier"]) ?? "featured",
    track: (r.track as Track) ?? "software",
    status: r.status as Status,
    period: orEmpty(r.period),
    tagline: orEmpty(r.tagline),
    stack: r.stack,
    description: r.description,
    highlights: r.highlights,
    liveUrl: orEmpty(r.liveUrl),
    repoUrl: orEmpty(r.repoUrl),
    docUrl: orEmpty(r.docUrl),
    externalUrl: orEmpty(r.externalUrl),
    featured: r.featured,
  }));
}

export async function getResearch(page?: "software" | "security"): Promise<Research[]> {
  if (!hasDatabase()) {
    return page
        ? staticResearch.filter((r) => r.pages.includes(page))
        : staticResearch;
  }
  const rows = await getDb()
      .select()
      .from(t.researchItems)
      .where(
          and(
              eq(t.researchItems.published, true),
              eq(t.researchItems.lifecycleState, "live"),
          ),
      )
      .orderBy(
          desc(t.researchItems.featured),
          asc(t.researchItems.position),
          asc(t.researchItems.createdAt),
      );

  const mapped: Research[] = rows.map((r) => ({
    id: r.id,
    cardId: orEmpty(r.cardId),
    title: r.title,
    context: r.context,
    year: orEmpty(r.year),
    tag: orEmpty(r.tag),
    summary: r.summary,
    docUrl: orEmpty(r.docUrl),
    externalUrl: orEmpty(r.externalUrl),
    url: orEmpty(r.url),
    featured: r.featured,
    pages: (r.pages?.length ? r.pages : ["software", "security"]) as Research["pages"],
  }));

  return page ? mapped.filter((r) => r.pages.includes(page)) : mapped;
}

export async function getStages(): Promise<Stage[]> {
  if (!hasDatabase()) return staticStages;
  const rows = await getDb()
      .select()
      .from(t.experienceItems)
      .where(
          and(
              eq(t.experienceItems.published, true),
              eq(t.experienceItems.lifecycleState, "live"),
              eq(t.experienceItems.cardId, "experience:ubuntu-bridge-initiative"),
          ),
      )
      .orderBy(asc(t.experienceItems.position));

  if (rows.length === 0) return staticStages;
  return rows.map((r, idx) => ({
    id: r.id,
    stage: idx + 1,
    title: r.role.replace(/^Stage \d+:\s*/i, ""),
    score: r.period.startsWith("Score:") ? r.period.replace(/^Score:\s*/i, "") : undefined,
    detail: r.summary ?? r.responsibilities[0] ?? "",
  }));
}

export async function getLabs(): Promise<LabProject[]> {
  if (!hasDatabase()) return staticLabs;
  const rows = await getDb()
      .select()
      .from(t.labProjectItems)
      .where(
          and(
              eq(t.labProjectItems.published, true),
              eq(t.labProjectItems.lifecycleState, "live"),
          ),
      )
      .orderBy(
          desc(t.labProjectItems.featured),
          asc(t.labProjectItems.position),
          asc(t.labProjectItems.projectNumber),
      );

  return rows.map((r) => ({
    id: r.id,
    cardId: orEmpty(r.cardId),
    number: r.projectNumber,
    title: r.title,
    labType: orEmpty(r.labType),
    group: r.groupName,
    summary: r.summary,
    tags: r.skills,
    docUrl: orEmpty(r.docUrl),
    repoUrl: orEmpty(r.repoUrl),
    externalUrl: orEmpty(r.externalUrl),
    url: orEmpty(r.url),
    featured: r.featured,
  }));
}

/** Grouped Parent Cards + nested items for Works, Software, and Cybersecurity pages. */
export async function getGroupedCardsWithItems() {
  const [cards, exp, creds, recs, res, labs, links] = await Promise.all([
    getParentCards(),
    getExperience(),
    getCredentials(),
    getRecognition(),
    getResearch(),
    getLabs(),
    hasDatabase() ? getDb().select().from(t.itemLinks) : Promise.resolve([]),
  ]);

  const groupByDomain = <T extends { cardId?: string }>(
      domain: CardDomain,
      items: T[],
  ): ParentCard<T>[] =>
      cards
          .filter((c) => c.domain === domain)
          .map((c) => ({
            id: c.id,
            domain,
            slug: c.slug,
            name: c.name,
            category: orEmpty(c.category),
            context: orEmpty(c.context),
            region: orEmpty(c.region),
            description: c.description,
            tags: c.tags,
            docUrl: orEmpty(c.docUrl),
            url: orEmpty(c.url),
            featuredSoftware: c.featuredSoftware,
            featuredCyber: c.featuredCyber,
            featured: c.featured,
            lifecycleState: c.lifecycleState as ParentCard["lifecycleState"],
            position: c.position,
            items: items.filter((item) => item.cardId === c.id),
          }));

  return {
    experienceCards: groupByDomain("experience", exp),
    credentialCards: groupByDomain("credentials", creds),
    recognitionCards: groupByDomain("recognition", recs),
    researchCards: groupByDomain("research", res),
    labProjectCards: groupByDomain("lab_projects", labs),
    links: links.map(
        (l): ItemLink => ({
          id: l.id,
          sourceDomain: l.sourceDomain,
          sourceId: l.sourceId,
          targetDomain: l.targetDomain,
          targetId: l.targetId,
          relationLabel: orEmpty(l.relationLabel),
        }),
    ),
  };
}