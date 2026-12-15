// Database structure for the portfolio.
//
// Content tables share bookkeeping + lifecycle columns:
//   lifecycleState - 'live' | 'archive' | 'deleted'
//   deletedAt      - timestamp when moved to trash (for 30-day retention)
//   position       - sort order on public pages (lowest first)
//   published      - false keeps an item hidden from public view
//   createdAt / updatedAt
//
// Admin tables are never read by public pages.

import { sql } from "drizzle-orm";
import {
    bigint,
    bigserial,
    boolean,
    index,
    integer,
    pgTable,
    text,
    timestamp,
    uuid,
} from "drizzle-orm/pg-core";

const textArray = (name: string) =>
    text(name)
        .array()
        .notNull()
        .default(sql`'{}'::text[]`);

const bookkeeping = {
    lifecycleState: text("lifecycle_state").notNull().default("live"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    position: integer("position").notNull().default(0),
    published: boolean("published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

/* ----------------------------- Public content ---------------------------- */

/** One row only (id = 1): profile, links, sections and CV/avatar URLs. */
export const profile = pgTable("profile", {
    id: integer("id").primaryKey().default(1),
    name: text("name").notNull(),
    shortName: text("short_name").notNull(),
    headline: text("headline").notNull(),
    intro: text("intro").notNull(),
    about: textArray("about"),
    avatarUrl: text("avatar_url"),
    cvDocUrl: text("cv_doc_url"),
    email: text("email").notNull(),
    linkedin: text("linkedin").notNull(),
    github: text("github").notNull(),
    brandGithub: text("brand_github").notNull(),
    socialLinks: textArray("social_links"),
    brandLinks: textArray("brand_links"),
    focusAreas: textArray("focus_areas"),
    softwareTitle: text("software_title").notNull(),
    softwareLead: text("software_lead").notNull(),
    softwareProof: textArray("software_proof"),
    softwareCta: text("software_cta").notNull(),
    securityTitle: text("security_title").notNull(),
    securityLead: text("security_lead").notNull(),
    securityProof: textArray("security_proof"),
    securityCta: text("security_cta").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    aboutBadge: text("about_badge"),
    aboutHeadline: text("about_headline"),
    portraitRole: text("portrait_role"),
    brandBadge: text("brand_badge"),
    brandTitle: text("brand_title"),
    brandHeading: text("brand_heading"),
    brandMission: text("brand_mission"),
    brandPillars: textArray("brand_pillars"),
    brandLogoUrl: text("brand_logo_url"),
});

/** Direct project list (no parent card). */
export const projects = pgTable("projects", {
    id: text("id").primaryKey(),
    slug: text("slug").unique(),
    title: text("title").notNull(),
    tier: text("tier").notNull().default("featured"), // 'featured' | 'early'
    track: text("track").notNull().default("software"), // 'software' | 'cybersecurity' | 'both'
    status: text("status").notNull().default("Completed"),
    period: text("period"),
    tagline: text("tagline"),
    stack: textArray("stack"),
    description: text("description").notNull(),
    highlights: textArray("highlights"),
    liveUrl: text("live_url"),
    repoUrl: text("repo_url"),
    docUrl: text("doc_url"),
    additionalDocs: textArray("additional_docs"),
    externalUrl: text("external_url"),
    featured: boolean("featured").notNull().default(false),
    ...bookkeeping,
});

/** Parent/group cards for experience, credentials, recognition, research, and lab_projects. */
export const parentCards = pgTable(
    "parent_cards",
    {
        id: text("id").primaryKey(),
        domain: text("domain").notNull(), // 'experience' | 'credentials' | 'recognition' | 'research' | 'lab_projects'
        slug: text("slug").notNull(),
        name: text("name").notNull(),
        track: text("track").notNull().default("both"),
        category: text("category"),
        context: text("context"),
        region: text("region"),
        description: text("description").notNull().default(""),
        tags: textArray("tags"),
        docUrl: text("doc_url"),
        url: text("url"),
        featuredSoftware: boolean("featured_software").notNull().default(false),
        featuredCyber: boolean("featured_cyber").notNull().default(false),
        featured: boolean("featured").notNull().default(false),
        ...bookkeeping,
    },
    (t) => [index("parent_cards_domain_state_idx").on(t.domain, t.lifecycleState)],
);

/** Experience roles nested under parent_cards (domain = 'experience'). */
export const experienceItems = pgTable(
    "experience_items",
    {
        id: text("id").primaryKey(),
        cardId: text("card_id").references(() => parentCards.id, { onDelete: "set null" }),
        lastCardName: text("last_card_name"),
        role: text("role").notNull(),
        employmentType: text("employment_type"),
        track: text("track").notNull().default("both"),
        startDate: text("start_date"),
        endDate: text("end_date"),
        isCurrent: boolean("is_current").notNull().default(false),
        period: text("period").notNull().default(""),
        status: text("status"),
        summary: text("summary"),
        responsibilities: textArray("responsibilities"),
        linkedProjectId: text("linked_project_id").references(() => projects.id, {
            onDelete: "set null",
        }),
        docUrl: text("doc_url"),
        additionalDocs: textArray("additional_docs"),
        externalUrl: text("external_url"),
        url: text("url"),
        featured: boolean("featured").notNull().default(false),
        ...bookkeeping,
    },
    (t) => [index("experience_items_card_idx").on(t.cardId, t.lifecycleState)],
);

/** Credentials nested under parent_cards (domain = 'credentials'). */
export const credentialItems = pgTable(
    "credential_items",
    {
        id: text("id").primaryKey(),
        cardId: text("card_id").references(() => parentCards.id, { onDelete: "set null" }),
        lastCardName: text("last_card_name"),
        title: text("title").notNull(),
        issuer: text("issuer").notNull(),
        track: text("track").notNull().default("both"),
        credentialType: text("credential_type"),
        issueDate: text("issue_date"),
        expiryDate: text("expiry_date"),
        credentialId: text("credential_id"),
        description: text("description"),
        imageUrl: text("image_url"),
        verifyUrl: text("verify_url"),
        docUrl: text("doc_url"),
        additionalDocs: textArray("additional_docs"),
        url: text("url"),
        pages: textArray("pages"),
        featured: boolean("featured").notNull().default(false),
        ...bookkeeping,
    },
    (t) => [index("credential_items_card_idx").on(t.cardId, t.lifecycleState)],
);

/** Recognition items nested under parent_cards (domain = 'recognition'). */
export const recognitionItems = pgTable(
    "recognition_items",
    {
        id: text("id").primaryKey(),
        cardId: text("card_id").references(() => parentCards.id, { onDelete: "set null" }),
        lastCardName: text("last_card_name"),
        title: text("title").notNull(),
        issuer: text("issuer"),
        track: text("track").notNull().default("both"),
        year: text("year"),
        recognitionType: text("recognition_type"),
        description: text("description"),
        imageUrl: text("image_url"),
        url: text("url"),
        docUrl: text("doc_url"),
        additionalDocs: textArray("additional_docs"),
        externalUrl: text("external_url"),
        featured: boolean("featured").notNull().default(false),
        ...bookkeeping,
    },
    (t) => [index("recognition_items_card_idx").on(t.cardId, t.lifecycleState)],
);

/** Research items nested under parent_cards (domain = 'research'). */
export const researchItems = pgTable(
    "research_items",
    {
        id: text("id").primaryKey(),
        cardId: text("card_id").references(() => parentCards.id, { onDelete: "set null" }),
        lastCardName: text("last_card_name"),
        title: text("title").notNull(),
        context: text("context").notNull(),
        track: text("track").notNull().default("both"),
        year: text("year"),
        tag: text("tag"),
        summary: text("summary").notNull(),
        docUrl: text("doc_url"),
        additionalDocs: textArray("additional_docs"),
        externalUrl: text("external_url"),
        url: text("url"),
        pages: textArray("pages"),
        featured: boolean("featured").notNull().default(false),
        ...bookkeeping,
    },
    (t) => [index("research_items_card_idx").on(t.cardId, t.lifecycleState)],
);

/** Lab projects nested under parent_cards (domain = 'lab_projects'), grouped by groupName. */
export const labProjectItems = pgTable(
    "lab_project_items",
    {
        id: text("id").primaryKey(),
        cardId: text("card_id").references(() => parentCards.id, { onDelete: "set null" }),
        lastCardName: text("last_card_name"),
        projectNumber: integer("project_number").notNull().default(1),
        title: text("title").notNull(),
        labType: text("lab_type"),
        track: text("track").notNull().default("cybersecurity"),
        groupName: text("group_name").notNull(),
        summary: text("summary").notNull(),
        skills: textArray("skills"),
        docUrl: text("doc_url"),
        additionalDocs: textArray("additional_docs"),
        repoUrl: text("repo_url"),
        externalUrl: text("external_url"),
        url: text("url"),
        featured: boolean("featured").notNull().default(false),
        ...bookkeeping,
    },
    (t) => [
        index("lab_project_items_card_group_idx").on(
            t.cardId,
            t.groupName,
            t.lifecycleState,
        ),
    ],
);

/** Cross-entity links for forward/backward references ("Linked Items" / "Referenced In"). */
export const itemLinks = pgTable(
    "item_links",
    {
        id: bigserial("id", { mode: "number" }).primaryKey(),
        sourceDomain: text("source_domain").notNull(),
        sourceId: text("source_id").notNull(),
        targetDomain: text("target_domain").notNull(),
        targetId: text("target_id").notNull(),
        relationLabel: text("relation_label"),
        createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index("item_links_source_idx").on(t.sourceDomain, t.sourceId),
        index("item_links_target_idx").on(t.targetDomain, t.targetId),
    ],
);

/* ------------------------------ Admin and audit --------------------------- */
export const adminUsers = pgTable("admin_users", {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    totpSecretEnc: text("totp_secret_enc"),
    totpEnabled: boolean("totp_enabled").notNull().default(false),
    totpLastStep: bigint("totp_last_step", { mode: "number" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

export const adminSessions = pgTable(
    "admin_sessions",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        userId: uuid("user_id")
            .notNull()
            .references(() => adminUsers.id, { onDelete: "cascade" }),
        tokenHash: text("token_hash").notNull().unique(),
        mfaVerified: boolean("mfa_verified").notNull().default(false),
        createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
        expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
        ip: text("ip"),
        userAgent: text("user_agent"),
    },
    (t) => [index("admin_sessions_user_idx").on(t.userId)],
);

export const authThrottle = pgTable("auth_throttle", {
    key: text("key").primaryKey(),
    failures: integer("failures").notNull().default(0),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull().defaultNow(),
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
});

export const auditLog = pgTable(
    "audit_log",
    {
        id: bigserial("id", { mode: "number" }).primaryKey(),
        at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
        actor: text("actor").notNull(),
        action: text("action").notNull(),
        target: text("target"),
        detail: text("detail"),
        ip: text("ip"),
    },
    (t) => [index("audit_log_at_idx").on(t.at)],
);