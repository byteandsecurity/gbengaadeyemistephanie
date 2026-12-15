import Image from "next/image";
import Link from "next/link";
import { Container, Section } from "@/components/layout";
import { getProfile } from "@/lib/content";
import { BrandIcon } from "@/components/BrandIcon";

export const dynamic = "force-dynamic";

const DEFAULT_PILLARS = [
    {
        title: "The Byte Breakdown",
        desc: "Translating complex security and architectural terms into accessible insights for everyone.",
    },
    {
        title: "Security in Real-Time",
        desc: "Analyzing global tech events, data privacy laws (GDPR, NDPR), and emerging threat vectors.",
    },
    {
        title: "The Full-Stack Secure",
        desc: "Examining how security lives across modern web, mobile, cloud, and IoT architectures.",
    },
    {
        title: "The Career Compass",
        desc: "Monthly roadmaps published on the 15th to empower the next generation of security professionals.",
    },
    {
        title: "Global Security Calendar",
        desc: "Event-driven campaigns anchored to international data privacy and cybersecurity milestones.",
    },
];

function parsePillars(raw: unknown): Array<{ title: string; desc: string }> {
    if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_PILLARS;
    const parsed = raw
        .map((entry) => {
            if (typeof entry !== "string") return null;
            const [rawTitle, ...rest] = entry.split("::");
            const title = (rawTitle ?? "").trim();
            const desc = rest.join("::").trim();
            if (!title) return null;
            return { title, desc: desc || title };
        })
        .filter((p): p is { title: string; desc: string } => Boolean(p));
    return parsed.length > 0 ? parsed : DEFAULT_PILLARS;
}

function formatLinkLabel(url: string): string {
    try {
        const parsed = new URL(url);
        const host = parsed.hostname.replace(/^www\./, "");
        const path = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/$/, "");
        return path ? `${host}${path}` : host;
    } catch {
        return url;
    }
}

export default async function AboutPage() {
    const profile = await getProfile();
    const brandHref =
        (profile.brandLinks && profile.brandLinks[0]) ||
        (profile.brandGithub && profile.brandGithub.trim() !== "" ? profile.brandGithub : "#");
    const isBrandLive = brandHref !== "#";
    const portraitSrc = profile.avatarUrl || "/induction.jpg";
    const extraSocials = (profile.socialLinks ?? []).filter(Boolean);
    const extraBrandLinks = (profile.brandLinks ?? []).filter(Boolean).slice(1);

    const aboutBadge = profile.aboutBadge || "About the Founder & Engineer";
    const aboutHeadline =
        profile.aboutHeadline || "Decoding the invisible. Securing the digital future.";
    const portraitRole =
        profile.portraitRole || "Lead Technical Officer @ Byte & Security";
    const brandTitle = profile.brandTitle || "Byte & Security Initiative";
    const brandBadge = profile.brandBadge || "Official Brand Framework";
    const brandHeading = profile.brandHeading || "Bridging GRC and Engineering";
    const brandMission =
        profile.brandMission ||
        "Decoding technical complexity and global GRC standards for a safer digital future.";
    const pillars = parsePillars(profile.brandPillars);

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
                        <span>About</span>
                    </nav>
                </Container>
            </div>

            <div className="py-10 sm:py-20">
                <Container>
                    {/* Main Bio Grid */}
                    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-12">
                        <div className="min-w-0">
                            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-emerald-deep dark:text-emerald-light">
                                <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald" />
                                <span className="truncate">{aboutBadge}</span>
                            </div>

                            <h1 className="mt-4 break-words font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                                {aboutHeadline}
                            </h1>

                            <div className="mt-5 space-y-3.5 text-base leading-relaxed text-ink/90 sm:mt-6 sm:space-y-4 sm:text-lg">
                                {profile.about.length > 0 ? (
                                    profile.about.map((para, idx) => (
                                        <p key={idx} className={idx === 0 ? "text-ink/90" : "text-muted"}>
                                            {para}
                                        </p>
                                    ))
                                ) : (
                                    <>
                                        <p>
                                            I am <strong className="text-ink">{profile.name}</strong>, a Software Architect and
                                            Cybersecurity Governance, Risk, and Compliance (GRC) specialist. I hold a
                                            First-Class B.Sc. in Computer Science from Afe Babalola University and carry
                                            certifications including ISC2 Certified in Cybersecurity (CC) and the Google
                                            Cybersecurity Professional certificate.
                                        </p>
                                        <p className="text-muted">
                                            My engineering philosophy bridges the gap between technical complexity and strict global
                                            standards—ensuring that every digital product I build is not only functional, but
                                            resilient and defensible by design.
                                        </p>
                                    </>
                                )}
                            </div>

                            {profile.focusAreas.length > 0 ? (
                                <div className="mt-5 flex flex-wrap gap-2 sm:mt-6">
                                    {profile.focusAreas.map((area) => (
                                        <span
                                            key={area}
                                            className="rounded-lg border border-line bg-surface px-3 py-1 text-xs font-medium text-ink/90"
                                        >
                                            {area}
                                        </span>
                                    ))}
                                </div>
                            ) : null}

                            {profile.cvDocUrl ? (
                                <div className="mt-6">
                                    <a
                                        href={profile.cvDocUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 font-display text-sm font-semibold text-paper transition-transform hover:scale-[1.02]"
                                    >
                                        <span>View / Download CV</span>
                                    </a>
                                </div>
                            ) : null}
                        </div>

                        {/* Portrait Showcase */}
                        <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
                            <div className="pointer-events-none absolute -inset-1 rounded-3xl bg-gradient-to-tr from-emerald/30 via-transparent to-violet/30 opacity-75 blur-2xl" />
                            <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-2.5 shadow-2xl">
                                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-paper">
                                    <Image
                                        src={portraitSrc}
                                        alt={profile.name}
                                        fill
                                        priority
                                        sizes="(max-width: 1024px) 90vw, 450px"
                                        className="scale-[1.12] object-cover object-[50%_28%] transition-transform duration-700 hover:scale-[1.16]"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-black/75 px-4 py-3 backdrop-blur-md">
                                        <div className="min-w-0">
                                            <p className="font-display text-sm font-bold text-white">{profile.name}</p>
                                            <p className="truncate text-xs text-emerald-light">{portraitRole}</p>
                                        </div>
                                        {profile.brandLogoUrl ? (
                                            <img
                                                src={profile.brandLogoUrl}
                                                alt={`${brandTitle} logo`}
                                                className="h-7 w-7 shrink-0 rounded-md object-contain"
                                            />
                                        ) : (
                                            <BrandIcon className="h-6 w-6 shrink-0" />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Byte & Security Brand Section */}
                    <div className="mt-12 sm:mt-20">
                        <Section title={brandTitle}>
                            <div className="rounded-2xl border border-emerald/30 bg-gradient-to-br from-emerald-soft via-surface to-paper p-5 sm:p-10">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                                    <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald/30 bg-white/95 p-2 shadow-sm dark:bg-neutral-900 sm:h-12 sm:w-12">
                                            {profile.brandLogoUrl ? (
                                                <img
                                                    src={profile.brandLogoUrl}
                                                    alt={`${brandTitle} logo`}
                                                    className="h-full w-full object-contain"
                                                />
                                            ) : (
                                                <BrandIcon className="h-7 w-7" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="inline-flex max-w-full items-center gap-2 rounded-lg bg-emerald-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-deep ring-1 ring-emerald/30 dark:text-emerald-light sm:px-3 sm:text-xs">
                                                <span className="truncate">{brandBadge}</span>
                                            </div>
                                            <h3 className="mt-2 break-words font-display text-xl font-bold text-ink sm:mt-2.5 sm:text-3xl">
                                                {brandHeading}
                                            </h3>
                                        </div>
                                    </div>
                                    <p className="max-w-md text-sm leading-relaxed text-muted">
                                        <strong className="text-ink">Mission:</strong> {brandMission}
                                    </p>
                                </div>

                                <div className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3">
                                    {pillars.map((pillar, idx) => (
                                        <div
                                            key={`${pillar.title}-${idx}`}
                                            className="min-w-0 rounded-xl border border-line bg-paper/80 p-4 backdrop-blur-sm sm:p-5"
                                        >
                                            <span className="text-xs font-semibold text-emerald-deep dark:text-emerald-light">
                                                Pillar {idx + 1}
                                            </span>
                                            <h4 className="mt-1 font-display text-base font-bold text-ink">
                                                {pillar.title}
                                            </h4>
                                            <p className="mt-2 text-sm text-muted">{pillar.desc}</p>
                                        </div>
                                    ))}
                                </div>

                                {extraBrandLinks.length > 0 ? (
                                    <div className="mt-6 flex flex-wrap gap-3">
                                        {extraBrandLinks.map((url) => (
                                            <a
                                                key={url}
                                                href={url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="max-w-full truncate rounded-xl border border-emerald/30 bg-paper px-4 py-2 text-xs font-semibold text-emerald-deep transition-colors hover:border-emerald dark:text-emerald-light"
                                            >
                                                {formatLinkLabel(url)}
                                            </a>
                                        ))}
                                    </div>
                                ) : null}
                            </div>
                        </Section>
                    </div>

                    {/* Socials & Digital Hub */}
                    <div className="mt-12 sm:mt-20">
                        <Section title="Connect & Social Channels">
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <a
                                    href={profile.github}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group min-w-0 rounded-2xl border border-line bg-surface p-5 transition-all hover:border-violet/60 hover:bg-violet-soft sm:p-6"
                                >
                                    <p className="text-xs font-semibold uppercase tracking-wider text-violet-deep dark:text-violet-light">
                                        Code Repository
                                    </p>
                                    <h4 className="mt-2 font-display text-lg font-bold text-ink group-hover:text-violet-deep dark:group-hover:text-violet-light">
                                        GitHub
                                    </h4>
                                    <p className="mt-1 text-sm text-muted">
                                        Explore open-source builds and production code.
                                    </p>
                                </a>

                                <a
                                    href={profile.linkedin}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group min-w-0 rounded-2xl border border-line bg-surface p-5 transition-all hover:border-emerald/60 hover:bg-emerald-soft sm:p-6"
                                >
                                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-deep dark:text-emerald-light">
                                        Professional Network
                                    </p>
                                    <h4 className="mt-2 font-display text-lg font-bold text-ink group-hover:text-emerald-deep dark:group-hover:text-emerald-light">
                                        LinkedIn
                                    </h4>
                                    <p className="mt-1 text-sm text-muted">
                                        View career history, endorsements, and GRC credentials.
                                    </p>
                                </a>

                                <a
                                    href={`mailto:${profile.email}`}
                                    className="group min-w-0 rounded-2xl border border-line bg-surface p-5 transition-all hover:border-ink/40 sm:p-6"
                                >
                                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                        Direct Contact
                                    </p>
                                    <h4 className="mt-2 font-display text-lg font-bold text-ink">Email</h4>
                                    <p className="mt-1 truncate text-sm text-muted">{profile.email}</p>
                                </a>

                                <a
                                    href={brandHref}
                                    target={isBrandLive ? "_blank" : undefined}
                                    rel={isBrandLive ? "noopener noreferrer" : undefined}
                                    className="group min-w-0 rounded-2xl border border-line bg-surface p-5 transition-all hover:border-emerald/60 hover:bg-emerald-soft sm:p-6"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-deep dark:text-emerald-light">
                                            Brand Asset
                                        </p>
                                        {!isBrandLive && (
                                            <span className="shrink-0 rounded-full border border-emerald/30 bg-emerald-soft px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-emerald-deep dark:text-emerald-light">
                                                Soon
                                            </span>
                                        )}
                                    </div>
                                    <h4 className="mt-2 font-display text-lg font-bold text-ink group-hover:text-emerald-deep dark:group-hover:text-emerald-light">
                                        Byte &amp; Security
                                    </h4>
                                    <p className="mt-1 text-sm text-muted">
                                        Secure governance &amp; technical telemetry.
                                    </p>
                                </a>
                            </div>

                            {extraSocials.length > 0 ? (
                                <div className="mt-6 flex flex-wrap gap-3">
                                    {extraSocials.map((url) => (
                                        <a
                                            key={url}
                                            href={url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="max-w-full truncate rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-violet/50"
                                        >
                                            {formatLinkLabel(url)}
                                        </a>
                                    ))}
                                </div>
                            ) : null}
                        </Section>
                    </div>
                </Container>
            </div>
        </div>
    );
}