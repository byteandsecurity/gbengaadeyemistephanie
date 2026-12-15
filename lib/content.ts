// Single place the public pages read content from.
//
// With DATABASE_URL set, content comes from Postgres and only items marked
// published = true AND lifecycle_state = 'live' are returned.
// Featured items/cards sort first, followed by position and creation order.

import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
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

export type ContentTrack = Track | "none";
export type WithTrack<T> = T & { track?: ContentTrack };
export type WithTrackCard<T> = ParentCard<T> & {
  items: Array<WithTrack<T>>;
};

const orEmpty = <T,>(v: T | null | undefined): T | undefined => (v == null ? undefined : v);

const toTrack = (v: unknown): Track | undefined =>
    v === "software" || v === "cybersecurity" || v === "both" ? v : undefined;

function sortFeaturedFirst<T extends { featured?: boolean }>(items: T[]): T[] {
  return [...items].sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
  );
}

export type ProfileWithAbout = Profile & {
  aboutBadge?: string;
  aboutHeadline?: string;
  portraitRole?: string;
  brandBadge?: string;
  brandTitle?: string;
  brandHeading?: string;
  brandMission?: string;
  brandPillars?: string[];
  brandLogoUrl?: string;
};

export async function getProfile(): Promise<ProfileWithAbout> {
  if (!hasDatabase()) return staticProfile;
  try {
    const [row] = await getDb().select().from(t.profile).where(eq(t.profile.id, 1));
    if (!row) return staticProfile;
    return {
      name: row.name,
      shortName: row.shortName,
      headline: row.headline,
      intro: row.intro,
      about: row.about,
      aboutBadge: orEmpty(row.aboutBadge),
      aboutHeadline: orEmpty(row.aboutHeadline),
      portraitRole: orEmpty(row.portraitRole),
      avatarUrl: orEmpty(row.avatarUrl),
      cvDocUrl: orEmpty(row.cvDocUrl),
      email: row.email,
      linkedin: row.linkedin,
      github: row.github,
      brandGithub: row.brandGithub,
      brandBadge: orEmpty(row.brandBadge),
      brandTitle: orEmpty(row.brandTitle),
      brandHeading: orEmpty(row.brandHeading),
      brandMission: orEmpty(row.brandMission),
      brandPillars: row.brandPillars,
      brandLogoUrl: orEmpty(row.brandLogoUrl),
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
  } catch (err) {
    console.error("[getProfile] Database query failed, falling back to staticProfile:", err);
    return staticProfile;
  }
}

export async function getParentCards(
    domain?: CardDomain,
    options?: { featuredOnly?: boolean; track?: "software" | "security" },
): Promise<Array<WithTrack<typeof t.parentCards.$inferSelect>>> {
  if (!hasDatabase()) return [];
  const conditions = [
    eq(t.parentCards.published, true),
    eq(t.parentCards.lifecycleState, "live"),
  ];
  if (domain) conditions.push(eq(t.parentCards.domain, domain));
  if (options?.featuredOnly) conditions.push(eq(t.parentCards.featured, true));
  if (options?.track === "software") conditions.push(eq(t.parentCards.featuredSoftware, true));
  if (options?.track === "security") conditions.push(eq(t.parentCards.featuredCyber, true));

  const rows = await getDb()
      .select()
      .from(t.parentCards)
      .where(and(...conditions))
      .orderBy(
          desc(t.parentCards.featured),
          asc(t.parentCards.position),
          asc(t.parentCards.createdAt),
      );

  return sortFeaturedFirst(rows) as Array<WithTrack<typeof t.parentCards.$inferSelect>>;
}

export async function getCredentials(
    page?: "home" | "security",
    options?: { featuredOnly?: boolean },
): Promise<Array<WithTrack<Credential>>> {
  if (!hasDatabase()) {
    let list = page
        ? staticCredentials.filter((c) => c.pages.includes(page))
        : staticCredentials;
    if (options?.featuredOnly) list = list.filter((c) => Boolean(c.featured));
    return sortFeaturedFirst(list);
  }

  const conditions = [
    eq(t.credentialItems.published, true),
    eq(t.credentialItems.lifecycleState, "live"),
  ];
  if (options?.featuredOnly) conditions.push(eq(t.credentialItems.featured, true));

  const rows = await getDb()
      .select()
      .from(t.credentialItems)
      .where(and(...conditions))
      .orderBy(
          desc(t.credentialItems.featured),
          asc(t.credentialItems.position),
          asc(t.credentialItems.createdAt),
      );

  const mapped: Array<WithTrack<Credential>> = rows.map((r) => ({
    id: r.id,
    cardId: orEmpty(r.cardId),
    track: orEmpty(r.track) as ContentTrack | undefined,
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

  const filtered = page ? mapped.filter((c) => c.pages.includes(page)) : mapped;
  return sortFeaturedFirst(filtered);
}

export async function getRecognition(
    options?: { featuredOnly?: boolean },
): Promise<Array<WithTrack<Recognition>>> {
  if (!hasDatabase()) {
    const list = options?.featuredOnly
        ? staticRecognition.filter((r) => Boolean(r.featured))
        : staticRecognition;
    return sortFeaturedFirst(list);
  }

  const conditions = [
    eq(t.recognitionItems.published, true),
    eq(t.recognitionItems.lifecycleState, "live"),
  ];
  if (options?.featuredOnly) conditions.push(eq(t.recognitionItems.featured, true));

  const rows = await getDb()
      .select()
      .from(t.recognitionItems)
      .where(and(...conditions))
      .orderBy(
          desc(t.recognitionItems.featured),
          asc(t.recognitionItems.position),
          asc(t.recognitionItems.createdAt),
      );

  const mapped: Array<WithTrack<Recognition>> = rows.map((r) => ({
    id: r.id,
    cardId: orEmpty(r.cardId),
    track: orEmpty(r.track) as ContentTrack | undefined,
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

  return sortFeaturedFirst(mapped);
}

export async function getExperience(page?: "software" | "security"): Promise<Experience[]> {
  if (!hasDatabase()) {
    const list = !page
        ? [...staticExperience, ...staticSecurityExperience]
        : page === "software"
            ? staticExperience
            : staticSecurityExperience;
    return sortFeaturedFirst(list);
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

  if (!page) return sortFeaturedFirst(mapped);
  return sortFeaturedFirst(
      mapped.filter(
          (e) =>
              e.track === "both" ||
              (page === "security" && e.track === "cybersecurity") ||
              (page === "software" && e.track === "software"),
      ),
  );
}

export async function getProjects(options?: {
  track?: "software" | "security";
  featuredOnly?: boolean;
}): Promise<Project[]> {
  let list: Project[];

  if (!hasDatabase()) {
    list = staticProjects;
  } else {
    const conditions = [
      eq(t.projects.published, true),
      eq(t.projects.lifecycleState, "live"),
    ];
    if (options?.featuredOnly) conditions.push(eq(t.projects.featured, true));

    const rows = await getDb()
        .select()
        .from(t.projects)
        .where(and(...conditions))
        .orderBy(
            desc(t.projects.featured),
            asc(t.projects.position),
            asc(t.projects.createdAt),
        );

    list = rows.map((r) => ({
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

  if (options?.featuredOnly) {
    list = list.filter((p) => Boolean(p.featured));
  }

  if (options?.track) {
    const targetTrack = options.track === "security" ? "cybersecurity" : "software";
    list = list.filter((p) => p.track === "both" || p.track === targetTrack);
  }

  return sortFeaturedFirst(list);
}

export async function getResearch(
    page?: "software" | "security",
    options?: { featuredOnly?: boolean },
): Promise<Research[]> {
  if (!hasDatabase()) {
    let list = page
        ? staticResearch.filter((r) => r.pages.includes(page))
        : staticResearch;
    if (options?.featuredOnly) list = list.filter((r) => Boolean(r.featured));
    return sortFeaturedFirst(list);
  }

  const conditions = [
    eq(t.researchItems.published, true),
    eq(t.researchItems.lifecycleState, "live"),
  ];
  if (options?.featuredOnly) conditions.push(eq(t.researchItems.featured, true));

  const rows = await getDb()
      .select()
      .from(t.researchItems)
      .where(and(...conditions))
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

  const filtered = page ? mapped.filter((r) => r.pages.includes(page)) : mapped;
  return sortFeaturedFirst(filtered);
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
  if (!hasDatabase()) return sortFeaturedFirst(staticLabs);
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

  const mapped = rows.map((r) => ({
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

  return sortFeaturedFirst(mapped);
}

export async function getItemLinks(): Promise<ItemLink[]> {
  if (!hasDatabase()) return [];
  const rows = await getDb().select().from(t.itemLinks);
  return rows.map(
      (l): ItemLink => ({
        id: l.id,
        sourceDomain: l.sourceDomain,
        sourceId: l.sourceId,
        targetDomain: l.targetDomain,
        targetId: l.targetId,
        relationLabel: orEmpty(l.relationLabel),
      }),
  );
}

/** Grouped Parent Cards + nested items + item_links for Works, Software, and Cybersecurity pages. */
export async function getGroupedCardsWithItems() {
  const [cards, exp, credentialsList, recs, res, labsList, links] = await Promise.all([
    getParentCards(),
    getExperience(),
    getCredentials(),
    getRecognition(),
    getResearch(),
    getLabs(),
    getItemLinks(),
  ]);

  const groupByDomain = <T extends { cardId?: string; featured?: boolean }>(
      domain: CardDomain,
      items: T[],
  ): WithTrackCard<T>[] =>
      sortFeaturedFirst(cards.filter((c) => c.domain === domain)).map((c) => ({
        id: c.id,
        domain,
        slug: c.slug,
        track: toTrack(c.track),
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
        items: sortFeaturedFirst(items.filter((item) => item.cardId === c.id)) as Array<
            WithTrack<T>
        >,
      }));

  return {
    experienceCards: groupByDomain("experience", exp),
    credentialCards: groupByDomain("credentials", credentialsList),
    recognitionCards: groupByDomain("recognition", recs),
    researchCards: groupByDomain("research", res),
    labProjectCards: groupByDomain("lab_projects", labsList),
    links,
  };
}