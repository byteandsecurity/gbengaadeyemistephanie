// Content model for the portfolio.
// Supports both legacy flat getters (while pages are refactored) and the new
// Parent Card + Child Item structure with lifecycle states, featured flags, and URLs.

export type Status = "Completed" | "In progress" | "Pre-launch";
export type LifecycleState = "live" | "archive" | "deleted";
export type Track = "software" | "cybersecurity" | "both";
export type CardDomain =
    | "experience"
    | "credentials"
    | "recognition"
    | "research"
    | "lab_projects";

export interface Profile {
  name: string;
  shortName: string;
  headline: string;
  intro: string;
  about: string[];
  avatarUrl?: string;
  cvDocUrl?: string;
  email: string;
  linkedin: string;
  github: string;
  brandGithub?: string;
  socialLinks?: string[];
  brandLinks?: string[];
  focusAreas: string[];
  panels: {
    software: Panel;
    security: Panel;
  };
}

export interface Panel {
  title: string;
  lead: string;
  proof: string[];
  cta: string;
}

export interface ParentCard<TItem = unknown> {
  id: string;
  domain: CardDomain;
  slug: string;
  name: string;
  track?: Track;
  category?: string;
  context?: string;
  region?: string;
  description: string;
  tags: string[];
  docUrl?: string;
  url?: string;
  featuredSoftware: boolean;
  featuredCyber: boolean;
  featured: boolean;
  lifecycleState: LifecycleState;
  position: number;
  items: TItem[];
}

export interface Credential {
  id: string;
  cardId?: string;
  name: string;
  issuer: string;
  detail: string;
  credentialType?: string;
  issueDate?: string;
  expiryDate?: string;
  credentialId?: string;
  imageUrl?: string;
  verifyUrl?: string;
  docUrl?: string;
  additionalDocs?: string[];
  url?: string;
  featured?: boolean;
  /** Where the entry appears: the landing page and/or the security page */
  pages: Array<"home" | "security">;
}

export interface Recognition {
  id: string;
  cardId?: string;
  title: string;
  issuer?: string;
  year?: string;
  recognitionType?: string;
  detail: string;
  imageUrl?: string;
  url?: string;
  docUrl?: string;
  additionalDocs?: string[];
  externalUrl?: string;
  featured?: boolean;
}

export interface Experience {
  id: string;
  cardId?: string;
  role: string;
  org: string;
  employmentType?: string;
  track?: Track;
  place?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  period: string;
  status?: Status;
  summary?: string;
  bullets: string[];
  linkedProjectId?: string;
  docUrl?: string;
  additionalDocs?: string[];
  externalUrl?: string;
  url?: string;
  featured?: boolean;
  page: "software" | "security";
}

export interface Project {
  id: string;
  slug?: string;
  title: string;
  tier?: "featured" | "early";
  track?: Track;
  status: Status;
  period?: string;
  tagline?: string;
  stack: string[];
  description: string;
  highlights: string[];
  liveUrl?: string;
  repoUrl?: string;
  docUrl?: string;
  additionalDocs?: string[];
  externalUrl?: string;
  featured?: boolean;
}

export interface Research {
  id: string;
  cardId?: string;
  title: string;
  context: string;
  year?: string;
  tag?: string;
  summary: string;
  docUrl?: string;
  additionalDocs?: string[];
  externalUrl?: string;
  url?: string;
  featured?: boolean;
  pages: Array<"software" | "security">;
}

export interface Stage {
  id: string;
  stage: number;
  title: string;
  score?: string;
  detail: string;
}

export interface LabProject {
  id: string;
  cardId?: string;
  number: number;
  title: string;
  labType?: string;
  group:
      | "Governance, risk and compliance"
      | "Network and incident analysis"
      | "Detection and response"
      | "Tooling and professional practice"
      | string;
  summary: string;
  tags: string[];
  docUrl?: string;
  additionalDocs?: string[];
  repoUrl?: string;
  externalUrl?: string;
  url?: string;
  featured?: boolean;
}

export interface ItemLink {
  id: number;
  sourceDomain: string;
  sourceId: string;
  targetDomain: string;
  targetId: string;
  relationLabel?: string;
}