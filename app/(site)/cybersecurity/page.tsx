import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/layout";
import { MobileHeroToggle } from "@/components/MobileHeroToggle";
import {
    CompactProjectsList,
    ExpandableParentCards,
} from "@/components/TrackPreviewSections";
import { getCredentials, getGroupedCardsWithItems, getProjects } from "@/lib/content";

export const metadata: Metadata = {
    title: "Cybersecurity and GRC",
    description:
        "Risk posture, incident evidence, and practical compliance documentation across security operations and GRC.",
};

function HeroSecurityVisual() {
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
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                </svg>
            </div>

            <p className="mt-2.5 font-display text-[11px] font-semibold uppercase tracking-widest text-white/80 sm:mt-4 sm:text-xs">
                Cybersecurity &amp; GRC Track
            </p>
            <p className="mt-0.5 font-display text-sm font-bold text-white sm:mt-1 sm:text-lg">
                Controls, Audits &amp; Defense
            </p>
            <p className="mt-1 hidden max-w-xs text-sm leading-relaxed text-white/80 sm:block">
                Risk posture, incident evidence, and practical compliance documentation.
            </p>
        </div>
    );
}

export default async function CybersecurityPage() {
    const [credentials, featuredProjects, grouped] = await Promise.all([
        getCredentials("security", { featuredOnly: true }),
        getProjects({ track: "security", featuredOnly: true }),
        getGroupedCardsWithItems(),
    ]);

    const cyberExperienceCards = grouped.experienceCards.filter(
        (c) => c.featuredCyber || c.featured,
    );
    const cyberCredentialCards = grouped.credentialCards.filter(
        (c) => c.featuredCyber || c.featured,
    );
    const cyberRecognitionCards = grouped.recognitionCards.filter(
        (c) => c.featuredCyber || c.featured,
    );
    const cyberLabCards = grouped.labProjectCards.filter(
        (c) => c.featuredCyber || c.featured,
    );
    const cyberResearchCards = grouped.researchCards.filter(
        (c) => c.featuredCyber || c.featured,
    );

    const hasRow1 = cyberExperienceCards.length > 0 || cyberCredentialCards.length > 0;
    const hasRow3 = cyberResearchCards.length > 0 || cyberRecognitionCards.length > 0;

    return (
        <div className="bg-paper text-ink transition-colors duration-300">
            <div className="border-b border-line bg-surface">
                <Container className="py-3">
                    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-muted">
                        <Link
                            href="/"
                            className="font-display font-medium text-ink transition-colors hover:text-violet-deep dark:hover:text-violet-light"
                        >
                            Home
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span>Cybersecurity &amp; GRC</span>
                    </nav>
                </Container>
            </div>

            <PageHero
                tone="amber"
                title="Risk, evidence and response, written so others can act on it."
                lead="Risk posture, incident evidence, and practical compliance documentation."
                items={[]}
                itemsLabel=""
                visual={<HeroSecurityVisual />}
            />

            <div className="border-b border-violet-500/20 bg-gradient-to-r from-violet-950 via-purple-950 to-indigo-950 text-white">
                <Container className="py-3.5 sm:py-6">
                    <MobileHeroToggle
                        label="Certifications"
                        items={credentials.map((c) => c.name)}
                    />
                </Container>
            </div>

            {hasRow1 ? (
                <Section title="Experience & Certifications">
                    <div className="grid items-start gap-8 lg:grid-cols-[7fr_3fr]">
                        {cyberExperienceCards.length > 0 ? (
                            <div>
                                <h3 className="mb-3 font-display text-base font-bold text-ink">Experience</h3>
                                <ExpandableParentCards
                                    cards={cyberExperienceCards}
                                    worksTab="experience"
                                    accent="violet"
                                />
                            </div>
                        ) : null}

                        {cyberCredentialCards.length > 0 ? (
                            <div>
                                <h3 className="mb-3 font-display text-base font-bold text-ink">
                                    Certifications
                                </h3>
                                <ExpandableParentCards
                                    cards={cyberCredentialCards}
                                    worksTab="certificates"
                                    accent="violet"
                                    paginateSingle
                                />
                            </div>
                        ) : null}
                    </div>
                </Section>
            ) : null}

            {featuredProjects.length > 0 ? (
                <Section title="Projects">
                    <CompactProjectsList projects={featuredProjects} accent="violet" />
                </Section>
            ) : null}

            {hasRow3 ? (
                <Section id="research" title="Research & Recognition">
                    <div className="grid items-start gap-8 lg:grid-cols-[7fr_3fr]">
                        {cyberResearchCards.length > 0 ? (
                            <div>
                                <h3 className="mb-3 font-display text-base font-bold text-ink">Research</h3>
                                <ExpandableParentCards
                                    cards={cyberResearchCards}
                                    worksTab="research"
                                    accent="violet"
                                />
                            </div>
                        ) : null}

                        {cyberRecognitionCards.length > 0 ? (
                            <div>
                                <h3 className="mb-3 font-display text-base font-bold text-ink">Recognition</h3>
                                <ExpandableParentCards
                                    cards={cyberRecognitionCards}
                                    worksTab="recognition"
                                    accent="violet"
                                    paginateSingle
                                />
                            </div>
                        ) : null}
                    </div>
                </Section>
            ) : null}

            {cyberLabCards.length > 0 ? (
                <Section id="labs" title="Lab Projects">
                    <ExpandableParentCards
                        cards={cyberLabCards}
                        worksTab="lab_projects"
                        accent="violet"
                        groupedLabs
                    />
                </Section>
            ) : null}

            <Container className="pb-8">
                <p className="text-sm text-muted">
                    Want to see hands-on builds and case studies across tracks? Check out the{" "}
                    <Link href="/works" className="font-semibold text-violet-deep dark:text-violet-light">
                        Works gallery
                    </Link>
                    .
                </p>
            </Container>
        </div>
    );
}