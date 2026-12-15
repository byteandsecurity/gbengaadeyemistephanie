import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/layout";
import { MobileHeroToggle } from "@/components/MobileHeroToggle";
import {
    CompactProjectsList,
    ExpandableParentCards,
} from "@/components/TrackPreviewSections";
import { getGroupedCardsWithItems, getProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Software engineering",
    description:
        "Front-end and mobile work in React, Next.js and React Native: production interfaces, resilient state, and security built in from screen one.",
};

const stack = [
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "React Native",
    "Expo",
    "Tailwind CSS",
    "NativeWind",
    "Appwrite",
    "Zustand",
    "Redux",
    "Sentry",
    "Python",
    "Figma",
    "Git",
    "Jira",
];

function HeroSoftwareVisual() {
    return (
        <div className="flex flex-col items-center text-center lg:items-end lg:text-right">
            <div className="relative flex h-28 w-28 items-center justify-center sm:h-52 sm:w-52">
                <div className="pointer-events-none absolute inset-0 rounded-full border border-white/15 bg-white/5" />
                <div className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-white/25 sm:inset-4" />

                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="relative h-14 w-14 animate-float-slow text-white drop-shadow-[0_12px_28px_rgba(0,0,0,0.35)] sm:h-28 sm:w-28"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                    <line x1="14" y1="4" x2="10" y2="20" className="opacity-75" />
                </svg>
            </div>

            <p className="mt-2.5 font-display text-[11px] font-semibold uppercase tracking-widest text-white/80 sm:mt-4 sm:text-xs">
                Software Engineering Track
            </p>
            <p className="mt-0.5 font-display text-sm font-bold text-white sm:mt-1 sm:text-lg">
                Web, Mobile &amp; Systems
            </p>
            <p className="mt-1 hidden max-w-xs text-sm leading-relaxed text-white/80 sm:block">
                Production interfaces, resilient state, and security built in from screen one.
            </p>
        </div>
    );
}

export default async function SoftwarePage() {
    const [featuredProjects, grouped] = await Promise.all([
        getProjects({ track: "software", featuredOnly: true }),
        getGroupedCardsWithItems(),
    ]);

    const softwareExperienceCards = grouped.experienceCards.filter(
        (c) => c.featuredSoftware || c.featured,
    );
    const softwareCredentialCards = grouped.credentialCards.filter(
        (c) => c.featuredSoftware || c.featured,
    );
    const softwareResearchCards = grouped.researchCards.filter(
        (c) => c.featuredSoftware || c.featured,
    );
    const softwareRecognitionCards = grouped.recognitionCards.filter(
        (c) => c.featuredSoftware || c.featured,
    );

    const hasRow1 =
        softwareExperienceCards.length > 0 || softwareCredentialCards.length > 0;
    const hasRow3 =
        softwareResearchCards.length > 0 || softwareRecognitionCards.length > 0;

    return (
        <div className="bg-paper text-ink transition-colors duration-300">
            <div className="border-b border-line bg-surface">
                <Container className="py-3">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted">
                        <Link
                            href="/"
                            className="font-display font-medium text-ink transition-colors hover:text-emerald-deep dark:hover:text-emerald-light"
                        >
                            Home
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span>Software Engineering</span>
                    </nav>
                </Container>
            </div>

            <PageHero
                tone="cobalt"
                title="Interfaces that hold up in real use."
                lead="Responsive web and cross-platform mobile work in React, Next.js and React Native, with security considered from the first screen."
                items={[]}
                itemsLabel=""
                visual={<HeroSoftwareVisual />}
            />

            <div className="border-b border-sky-500/20 bg-gradient-to-r from-sky-950 via-blue-950 to-indigo-950 text-white">
                <Container className="py-3.5 sm:py-6">
                    <MobileHeroToggle
                        label="Tools I work with"
                        items={stack}
                    />
                </Container>
            </div>

            {hasRow1 ? (
                <Section title="Experience & Certifications">
                    <div className="grid items-start gap-8 lg:grid-cols-[7fr_3fr]">
                        {softwareExperienceCards.length > 0 ? (
                            <div>
                                <h3 className="mb-3 font-display text-base font-bold text-ink">
                                    Experience
                                </h3>
                                <ExpandableParentCards
                                    cards={softwareExperienceCards}
                                    worksTab="experience"
                                    accent="emerald"
                                />
                            </div>
                        ) : null}

                        {softwareCredentialCards.length > 0 ? (
                            <div>
                                <h3 className="mb-3 font-display text-base font-bold text-ink">
                                    Certifications
                                </h3>
                                <ExpandableParentCards
                                    cards={softwareCredentialCards}
                                    worksTab="certificates"
                                    accent="emerald"
                                    paginateSingle
                                />
                            </div>
                        ) : null}
                    </div>
                </Section>
            ) : null}

            {featuredProjects.length > 0 ? (
                <Section title="Projects">
                    <CompactProjectsList projects={featuredProjects} accent="emerald" />
                </Section>
            ) : null}

            {hasRow3 ? (
                <Section id="research" title="Research & Recognition">
                    <div className="grid items-start gap-8 lg:grid-cols-[7fr_3fr]">
                        {softwareResearchCards.length > 0 ? (
                            <div>
                                <h3 className="mb-3 font-display text-base font-bold text-ink">Research</h3>
                                <ExpandableParentCards
                                    cards={softwareResearchCards}
                                    worksTab="research"
                                    accent="emerald"
                                />
                            </div>
                        ) : null}

                        {softwareRecognitionCards.length > 0 ? (
                            <div>
                                <h3 className="mb-3 font-display text-base font-bold text-ink">
                                    Recognition
                                </h3>
                                <ExpandableParentCards
                                    cards={softwareRecognitionCards}
                                    worksTab="recognition"
                                    accent="emerald"
                                    paginateSingle
                                />
                            </div>
                        ) : null}
                    </div>
                </Section>
            ) : null}

            <Container className="pb-8">
                <p className="text-sm text-muted">
                    Want to browse live deployments, architecture briefs, and demo walkthroughs? Visit the{" "}
                    <Link href="/works" className="font-semibold text-emerald-deep dark:text-emerald-light">
                        Works gallery
                    </Link>
                    .
                </p>
            </Container>
        </div>
    );
}
