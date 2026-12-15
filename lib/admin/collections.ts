import "server-only";
import type { PgTable } from "drizzle-orm/pg-core";
import * as t from "@/db/schema";
import { bookkeepingFields, type Field } from "./fields";

export interface Collection {
  slug: string;
  label: string;
  singular: string;
  /** Where visitors see these items */
  appearsOn: string;
  table: PgTable;
  titleField: string;
  subtitleField?: string;
  fields: Field[];
}

const STATUSES = ["Completed", "In progress", "Pre-launch"];
const TRACKS = ["software", "cybersecurity", "both"];

export const profileFields: Field[] = [
  { name: "name", label: "Full name", type: "text", required: true },
  { name: "shortName", label: "Short name", type: "text", required: true, help: "Shown in the header and browser tab." },
  { name: "headline", label: "Headline", type: "text", required: true, max: 160 },
  { name: "intro", label: "Intro sentence", type: "textarea", required: true, rows: 3 },
  { name: "about", label: "About paragraphs", type: "paragraphs", required: true, rows: 12, help: "Separate paragraphs with a blank line." },
  { name: "avatarUrl", label: "Profile image URL", type: "url", help: "UploadThing or hosted image URL." },
  { name: "cvDocUrl", label: "CV / Resume document URL", type: "url", help: "UploadThing or hosted PDF/document URL." },
  { name: "focusAreas", label: "Where I work", type: "lines", required: true, rows: 6, help: "One per line." },
  { name: "email", label: "Contact email", type: "text", required: true },
  { name: "linkedin", label: "LinkedIn link", type: "url", required: true },
  { name: "github", label: "GitHub link", type: "url", required: true },
  { name: "brandGithub", label: "Brand GitHub link", type: "url" },
  { name: "socialLinks", label: "Additional social links", type: "lines", rows: 4, help: "One URL per line." },
  { name: "brandLinks", label: "Brand links", type: "lines", rows: 4, help: "One URL per line." },
  { name: "softwareTitle", label: "Software panel: title", type: "text", required: true },
  { name: "softwareLead", label: "Software panel: lead", type: "textarea", required: true, rows: 3 },
  { name: "softwareProof", label: "Software panel: proof points", type: "lines", required: true, rows: 4, help: "One per line." },
  { name: "softwareCta", label: "Software panel: button text", type: "text", required: true },
  { name: "securityTitle", label: "Security panel: title", type: "text", required: true },
  { name: "securityLead", label: "Security panel: lead", type: "textarea", required: true, rows: 3 },
  { name: "securityProof", label: "Security panel: proof points", type: "lines", required: true, rows: 4, help: "One per line." },
  { name: "securityCta", label: "Security panel: button text", type: "text", required: true },
  { name: "aboutBadge", label: "About hero badge", type: "text" },
  { name: "aboutHeadline", label: "About hero headline", type: "text", max: 180 },
  { name: "portraitRole", label: "Portrait caption role", type: "text" },
  { name: "brandBadge", label: "Brand framework badge", type: "text" },
  { name: "brandTitle", label: "Brand section title", type: "text" },
  { name: "brandHeading", label: "Brand section heading", type: "text" },
  { name: "brandMission", label: "Brand mission statement", type: "textarea", rows: 2 },
  {
    name: "brandPillars",
    label: "Brand pillars (Title :: Description, one per line)",
    type: "lines",
    rows: 6,
  },
];

export const collections: Collection[] = [
  {
    slug: "experience",
    label: "Experience",
    singular: "role",
    appearsOn: "Software page, Cybersecurity page, or Works page",
    table: t.experienceItems,
    titleField: "role",
    subtitleField: "lastCardName",
    fields: [
      { name: "cardId", label: "Parent organization card ID", type: "text", help: "For example: experience:ubi" },
      { name: "lastCardName", label: "Organization name", type: "text", required: true },
      { name: "track", label: "Shows on track", type: "select", options: TRACKS, required: true, help: "software, cybersecurity, or both." },
      { name: "role", label: "Role", type: "text", required: true },
      { name: "employmentType", label: "Employment type", type: "text", help: "Internship, Full-time, Part-time, Freelance" },
      { name: "period", label: "Period", type: "text", required: true, help: "For example: Mar 2025 to Dec 2025" },
      { name: "status", label: "Status", type: "select", options: STATUSES },
      { name: "summary", label: "Summary / Place", type: "textarea", rows: 3 },
      { name: "responsibilities", label: "Bullet points / Responsibilities", type: "lines", rows: 8, help: "One per line." },
      { name: "docUrl", label: "Document / Report URL", type: "url", help: "UploadThing or hosted PDF/document URL." },
      { name: "externalUrl", label: "External link", type: "url" },
      ...bookkeepingFields,
    ],
  },
  {
    slug: "projects",
    label: "Software & Security Projects",
    singular: "project",
    appearsOn: "Software page, Cybersecurity page, and Works page",
    table: t.projects,
    titleField: "title",
    subtitleField: "status",
    fields: [
      { name: "slug", label: "Slug", type: "text" },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "tagline", label: "Short tagline", type: "text", max: 200 },
      { name: "track", label: "Track", type: "select", options: TRACKS, required: true },
      { name: "status", label: "Status", type: "select", options: STATUSES, required: true },
      { name: "period", label: "Period or context", type: "text" },
      { name: "stack", label: "Stack", type: "commas", help: "Separate with commas." },
      { name: "description", label: "Description", type: "textarea", required: true, rows: 5 },
      { name: "highlights", label: "Highlights", type: "lines", rows: 6, help: "One per line." },
      { name: "liveUrl", label: "Live demo URL", type: "url" },
      { name: "repoUrl", label: "Repository URL", type: "url" },
      { name: "docUrl", label: "Document / Case study URL", type: "url", help: "UploadThing or hosted PDF/document URL." },
      { name: "externalUrl", label: "External URL", type: "url" },
      ...bookkeepingFields,
    ],
  },
  {
    slug: "research",
    label: "Research Summaries",
    singular: "summary",
    appearsOn: "Software, Cybersecurity, and Works pages",
    table: t.researchItems,
    titleField: "title",
    subtitleField: "context",
    fields: [
      { name: "cardId", label: "Parent context card ID", type: "text" },
      { name: "lastCardName", label: "Context card name", type: "text" },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "context", label: "Context", type: "text", required: true, help: "For example: ChamsMobile, 2023" },
      { name: "year", label: "Year", type: "text" },
      { name: "tag", label: "Tag", type: "text" },
      { name: "summary", label: "Summary", type: "textarea", required: true, rows: 6 },
      { name: "docUrl", label: "Research document URL", type: "url", help: "UploadThing or hosted PDF/document URL." },
      { name: "externalUrl", label: "External link", type: "url" },
      { name: "pages", label: "Shows on", type: "checkboxes", options: ["software", "security"], required: true },
      ...bookkeepingFields,
    ],
  },
  {
    slug: "labs",
    label: "Lab Projects",
    singular: "lab project",
    appearsOn: "Cybersecurity page and Works page",
    table: t.labProjectItems,
    titleField: "title",
    subtitleField: "groupName",
    fields: [
      { name: "cardId", label: "Parent context card ID", type: "text", help: "For example: lab_projects:google-cybersecurity" },
      { name: "lastCardName", label: "Context name", type: "text" },
      { name: "projectNumber", label: "Project number", type: "number", required: true },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "labType", label: "Lab type", type: "text" },
      {
        name: "groupName",
        label: "Group",
        type: "select",
        required: true,
        options: [
          "Governance, risk and compliance",
          "Network and incident analysis",
          "Detection and response",
          "Tooling and professional practice",
        ],
      },
      { name: "summary", label: "Summary", type: "textarea", required: true, rows: 4 },
      { name: "skills", label: "Skills / Tags", type: "commas", help: "Separate with commas." },
      { name: "docUrl", label: "Lab write-up / PDF URL", type: "url", help: "UploadThing or hosted PDF/document URL." },
      { name: "repoUrl", label: "Repository URL", type: "url" },
      { name: "externalUrl", label: "External URL", type: "url" },
      ...bookkeepingFields,
    ],
  },
  {
    slug: "credentials",
    label: "Certifications and Memberships",
    singular: "credential",
    appearsOn: "Landing page, Cybersecurity page, and Works page",
    table: t.credentialItems,
    titleField: "title",
    subtitleField: "issuer",
    fields: [
      { name: "cardId", label: "Parent issuer card ID", type: "text" },
      { name: "lastCardName", label: "Issuer card name", type: "text" },
      { name: "title", label: "Name", type: "text", required: true },
      { name: "issuer", label: "Issuer", type: "text", required: true },
      { name: "credentialType", label: "Type", type: "text" },
      { name: "issueDate", label: "Issue date", type: "text" },
      { name: "expiryDate", label: "Expiry date", type: "text" },
      { name: "credentialId", label: "Credential ID", type: "text" },
      { name: "description", label: "Detail / Description", type: "textarea", rows: 3 },
      { name: "imageUrl", label: "Badge / Certificate image URL", type: "url" },
      { name: "verifyUrl", label: "Verification URL", type: "url" },
      { name: "docUrl", label: "Certificate PDF / document URL", type: "url", help: "UploadThing or hosted PDF/document URL." },
      { name: "pages", label: "Shows on", type: "checkboxes", options: ["home", "security"], required: true, help: "home = Landing page, security = Cybersecurity page." },
      ...bookkeepingFields,
    ],
  },
  {
    slug: "recognition",
    label: "Honours & Recognition",
    singular: "recognition",
    appearsOn: "Landing page, Cybersecurity page, and Works page",
    table: t.recognitionItems,
    titleField: "title",
    subtitleField: "issuer",
    fields: [
      { name: "cardId", label: "Parent organization card ID", type: "text" },
      { name: "lastCardName", label: "Organization card name", type: "text" },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "issuer", label: "Issuer / Organization", type: "text" },
      { name: "year", label: "Year", type: "text" },
      { name: "recognitionType", label: "Type", type: "text" },
      { name: "description", label: "Detail / Description", type: "textarea", required: true, rows: 3 },
      { name: "imageUrl", label: "Image URL", type: "url" },
      { name: "url", label: "Link URL", type: "url" },
      { name: "docUrl", label: "Document URL", type: "url", help: "UploadThing or hosted PDF/document URL." },
      ...bookkeepingFields,
    ],
  },
];

export function findCollection(slug: string): Collection | undefined {
  return collections.find((c) => c.slug === slug);
}