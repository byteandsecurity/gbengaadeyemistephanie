"use client";

import { useActionState, type ReactNode } from "react";
import {
    saveProfileSection,
    type FormState,
    type ProfileSectionKey,
} from "@/app/admin/actions";
import type { FormValues } from "@/lib/admin/fields";
import { UploadThingButton } from "@/components/admin/UploadThingButton";
import { StatusBanner } from "@/components/admin/StatusBanner";

interface ProfileSectionsFormProps {
    initial: FormValues;
}

function asText(val: unknown): string {
    if (Array.isArray(val)) return val.join("\n");
    return val == null ? "" : String(val);
}

interface SectionCardProps {
    section: ProfileSectionKey;
    badge: string;
    badgeTone?: "violet" | "emerald" | "sky" | "amber";
    title: string;
    description: string;
    initial: FormValues;
    submitLabel?: string;
    children: (props: {
        values: FormValues;
        errors: Record<string, string>;
    }) => ReactNode;
}

function SectionCard({
                         section,
                         badge,
                         badgeTone = "violet",
                         title,
                         description,
                         initial,
                         submitLabel = "Save section",
                         children,
                     }: SectionCardProps) {
    const boundAction = saveProfileSection.bind(null, section);
    const [state, formAction, isPending] = useActionState<FormState, FormData>(
        boundAction,
        {},
    );

    const values = state.values ?? initial;
    const errors = state.errors ?? {};
    const hasErrors = Object.keys(errors).length > 0;

    const badgeClasses = {
        violet: "border-violet/30 bg-violet-soft text-violet-light",
        emerald: "border-emerald/30 bg-emerald-soft text-emerald-light",
        sky: "border-sky-400/30 bg-sky-500/15 text-sky-300",
        amber: "border-amber-400/30 bg-amber-500/15 text-amber-300",
    }[badgeTone];

    return (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-line/70 pb-4">
                <div>
          <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 font-display text-xs font-semibold ${badgeClasses}`}
          >
            {badge}
          </span>
                    <h2 className="mt-2.5 text-xl font-bold text-ink sm:text-2xl">
                        {title}
                    </h2>
                    <p className="mt-1 text-sm text-muted">{description}</p>
                </div>
            </div>

            <form action={formAction} className="space-y-5">
                <StatusBanner
                    message={state.message}
                    nonce={state.nonce}
                    variant={hasErrors ? "error" : "success"}
                />

                <div className="space-y-4">{children({ values, errors })}</div>

                <div className="flex items-center justify-end border-t border-line/70 pt-4">
                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full rounded-xl bg-violet px-5 py-2.5 font-display text-sm font-semibold text-white transition-colors hover:bg-violet-deep disabled:opacity-60 sm:w-auto"
                    >
                        {isPending ? "Saving..." : submitLabel}
                    </button>
                </div>
            </form>
        </section>
    );
}

const inputClass =
    "mt-1.5 w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-violet-light focus:outline-none";

function FieldError({ error }: { error?: string }) {
    if (!error) return null;
    return <p className="mt-1 text-xs font-medium text-danger">{error}</p>;
}

export function ProfileSectionsForm({ initial }: ProfileSectionsFormProps) {
    return (
        <div className="space-y-6">
            {/* 1. Basic Info */}
            <SectionCard
                section="basic"
                badge="Identity"
                badgeTone="violet"
                title="Basic Info"
                description="Your name, headline, short intro, and main about story."
                initial={initial}
                submitLabel="Save Basic Info"
            >
                {({ values, errors }) => (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Full name *
                                </label>
                                <input
                                    name="name"
                                    type="text"
                                    required
                                    defaultValue={asText(values.name)}
                                    className={inputClass}
                                />
                                <FieldError error={errors.name} />
                            </div>

                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Short name *
                                </label>
                                <input
                                    name="shortName"
                                    type="text"
                                    required
                                    defaultValue={asText(values.shortName)}
                                    className={inputClass}
                                />
                                <p className="mt-1 text-xs text-muted">
                                    Shown in the site header and browser tab.
                                </p>
                                <FieldError error={errors.shortName} />
                            </div>
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Headline *
                            </label>
                            <input
                                name="headline"
                                type="text"
                                maxLength={160}
                                required
                                defaultValue={asText(values.headline)}
                                className={inputClass}
                            />
                            <FieldError error={errors.headline} />
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Intro sentence *
                            </label>
                            <textarea
                                name="intro"
                                rows={3}
                                required
                                defaultValue={asText(values.intro)}
                                className={inputClass}
                            />
                            <FieldError error={errors.intro} />
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                About paragraphs *
                            </label>
                            <textarea
                                name="about"
                                rows={10}
                                required
                                defaultValue={asText(values.about)}
                                className={inputClass}
                            />
                            <p className="mt-1 text-xs text-muted">
                                Separate paragraphs with a blank line.
                            </p>
                            <FieldError error={errors.about} />
                        </div>
                    </>
                )}
            </SectionCard>

            {/* 2. About Page & Brand Initiative */}
            <SectionCard
                section="about"
                badge="About Page"
                badgeTone="emerald"
                title="About Page & Brand Initiative"
                description="Hero copy, portrait role caption, and brand initiative pillars shown on /about."
                initial={initial}
                submitLabel="Save About & Brand"
            >
                {({ values, errors }) => (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Hero badge
                                </label>
                                <input
                                    name="aboutBadge"
                                    type="text"
                                    defaultValue={asText(values.aboutBadge)}
                                    placeholder="About the Founder & Engineer"
                                    className={inputClass}
                                />
                                <FieldError error={errors.aboutBadge} />
                            </div>

                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Portrait role subtitle
                                </label>
                                <input
                                    name="portraitRole"
                                    type="text"
                                    defaultValue={asText(values.portraitRole)}
                                    placeholder="Lead Technical Officer @ Byte & Security"
                                    className={inputClass}
                                />
                                <FieldError error={errors.portraitRole} />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="about-brand-logo-url"
                                className="block font-display text-xs font-semibold uppercase tracking-wider text-muted"
                            >
                                Brand logo URL
                            </label>
                            <input
                                id="about-brand-logo-url"
                                name="brandLogoUrl"
                                type="url"
                                defaultValue={asText(values.brandLogoUrl)}
                                placeholder="https://utfs.io/..."
                                className={inputClass}
                            />
                            <UploadThingButton
                                endpoint="imageUploader"
                                targetInputId="about-brand-logo-url"
                                label="Upload brand logo"
                            />
                            <FieldError error={errors.brandLogoUrl} />
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Hero headline
                            </label>
                            <input
                                name="aboutHeadline"
                                type="text"
                                maxLength={180}
                                defaultValue={asText(values.aboutHeadline)}
                                placeholder="Decoding the invisible. Securing the digital future."
                                className={inputClass}
                            />
                            <FieldError error={errors.aboutHeadline} />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Initiative section title
                                </label>
                                <input
                                    name="brandTitle"
                                    type="text"
                                    defaultValue={asText(values.brandTitle)}
                                    placeholder="Byte & Security Initiative"
                                    className={inputClass}
                                />
                                <FieldError error={errors.brandTitle} />
                            </div>

                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Framework badge
                                </label>
                                <input
                                    name="brandBadge"
                                    type="text"
                                    defaultValue={asText(values.brandBadge)}
                                    placeholder="Official Brand Framework"
                                    className={inputClass}
                                />
                                <FieldError error={errors.brandBadge} />
                            </div>

                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Initiative heading
                                </label>
                                <input
                                    name="brandHeading"
                                    type="text"
                                    defaultValue={asText(values.brandHeading)}
                                    placeholder="Bridging GRC and Engineering"
                                    className={inputClass}
                                />
                                <FieldError error={errors.brandHeading} />
                            </div>
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Mission statement
                            </label>
                            <textarea
                                name="brandMission"
                                rows={2}
                                defaultValue={asText(values.brandMission)}
                                placeholder="Decoding technical complexity and global GRC standards for a safer digital future."
                                className={inputClass}
                            />
                            <FieldError error={errors.brandMission} />
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Pillars (one per line: Title :: Description)
                            </label>
                            <textarea
                                name="brandPillars"
                                rows={6}
                                defaultValue={asText(values.brandPillars)}
                                placeholder={
                                    "The Byte Breakdown :: Translating complex security and architectural terms into accessible insights for everyone.\nSecurity in Real-Time :: Analyzing global tech events, data privacy laws (GDPR, NDPR), and emerging threat vectors."
                                }
                                className={inputClass}
                            />
                            <FieldError error={errors.brandPillars} />
                        </div>
                    </>
                )}
            </SectionCard>

            {/* 3. Image & CV */}
            <SectionCard
                section="media"
                badge="Files & Media"
                badgeTone="emerald"
                title="Profile Image & CV"
                description="Upload directly via UploadThing or paste a hosted URL, then save this section to persist to the database."
                initial={initial}
                submitLabel="Save Media & CV"
            >
                {({ values, errors }) => (
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="profile-avatar-url"
                                className="block font-display text-xs font-semibold uppercase tracking-wider text-muted"
                            >
                                Profile image URL
                            </label>
                            <input
                                id="profile-avatar-url"
                                name="avatarUrl"
                                type="url"
                                defaultValue={asText(values.avatarUrl)}
                                placeholder="https://utfs.io/..."
                                className={inputClass}
                            />
                            <UploadThingButton
                                endpoint="imageUploader"
                                targetInputId="profile-avatar-url"
                                label="Upload image"
                            />
                            <FieldError error={errors.avatarUrl} />
                        </div>

                        <div>
                            <label
                                htmlFor="profile-cv-doc-url"
                                className="block font-display text-xs font-semibold uppercase tracking-wider text-muted"
                            >
                                CV / Resume document URL
                            </label>
                            <input
                                id="profile-cv-doc-url"
                                name="cvDocUrl"
                                type="url"
                                defaultValue={asText(values.cvDocUrl)}
                                placeholder="https://utfs.io/..."
                                className={inputClass}
                            />
                            <UploadThingButton
                                endpoint="documentUploader"
                                targetInputId="profile-cv-doc-url"
                                label="Upload CV"
                            />
                            <FieldError error={errors.cvDocUrl} />
                        </div>
                    </div>
                )}
            </SectionCard>

            {/* 4. Contact & Socials */}
            <SectionCard
                section="contact"
                badge="Reach Out"
                badgeTone="sky"
                title="Contact & Socials"
                description="Primary contact email, LinkedIn, GitHub, and extra profile links."
                initial={initial}
                submitLabel="Save Contact & Socials"
            >
                {({ values, errors }) => (
                    <>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Contact email *
                                </label>
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    defaultValue={asText(values.email)}
                                    className={inputClass}
                                />
                                <FieldError error={errors.email} />
                            </div>

                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    LinkedIn URL *
                                </label>
                                <input
                                    name="linkedin"
                                    type="url"
                                    required
                                    defaultValue={asText(values.linkedin)}
                                    className={inputClass}
                                />
                                <FieldError error={errors.linkedin} />
                            </div>

                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    GitHub URL *
                                </label>
                                <input
                                    name="github"
                                    type="url"
                                    required
                                    defaultValue={asText(values.github)}
                                    className={inputClass}
                                />
                                <FieldError error={errors.github} />
                            </div>
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Additional social links
                            </label>
                            <textarea
                                name="socialLinks"
                                rows={4}
                                defaultValue={asText(values.socialLinks)}
                                className={inputClass}
                            />
                            <p className="mt-1 text-xs text-muted">One URL per line.</p>
                            <FieldError error={errors.socialLinks} />
                        </div>
                    </>
                )}
            </SectionCard>

            {/* 5. Focus Areas */}
            <SectionCard
                section="focus"
                badge="Domains"
                badgeTone="amber"
                title="Focus Areas (Where I Work)"
                description="Core domains and specialties listed on your profile."
                initial={initial}
                submitLabel="Save Focus Areas"
            >
                {({ values, errors }) => (
                    <div>
                        <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                            Focus areas *
                        </label>
                        <textarea
                            name="focusAreas"
                            rows={6}
                            required
                            defaultValue={asText(values.focusAreas)}
                            className={inputClass}
                        />
                        <p className="mt-1 text-xs text-muted">One focus area per line.</p>
                        <FieldError error={errors.focusAreas} />
                    </div>
                )}
            </SectionCard>

            {/* 6. Software Section */}
            <SectionCard
                section="software"
                badge="Landing Panel"
                badgeTone="violet"
                title="Software Section"
                description="Headline, lead copy, proof points, and CTA button for the Software track."
                initial={initial}
                submitLabel="Save Software Section"
            >
                {({ values, errors }) => (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Panel title *
                                </label>
                                <input
                                    name="softwareTitle"
                                    type="text"
                                    required
                                    defaultValue={asText(values.softwareTitle)}
                                    className={inputClass}
                                />
                                <FieldError error={errors.softwareTitle} />
                            </div>

                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Button text (CTA) *
                                </label>
                                <input
                                    name="softwareCta"
                                    type="text"
                                    required
                                    defaultValue={asText(values.softwareCta)}
                                    className={inputClass}
                                />
                                <FieldError error={errors.softwareCta} />
                            </div>
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Lead description *
                            </label>
                            <textarea
                                name="softwareLead"
                                rows={3}
                                required
                                defaultValue={asText(values.softwareLead)}
                                className={inputClass}
                            />
                            <FieldError error={errors.softwareLead} />
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Proof points *
                            </label>
                            <textarea
                                name="softwareProof"
                                rows={4}
                                required
                                defaultValue={asText(values.softwareProof)}
                                className={inputClass}
                            />
                            <p className="mt-1 text-xs text-muted">One point per line.</p>
                            <FieldError error={errors.softwareProof} />
                        </div>
                    </>
                )}
            </SectionCard>

            {/* 7. Security Section */}
            <SectionCard
                section="security"
                badge="Landing Panel"
                badgeTone="emerald"
                title="Cybersecurity Section"
                description="Headline, lead copy, proof points, and CTA button for the Security track."
                initial={initial}
                submitLabel="Save Security Section"
            >
                {({ values, errors }) => (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Panel title *
                                </label>
                                <input
                                    name="securityTitle"
                                    type="text"
                                    required
                                    defaultValue={asText(values.securityTitle)}
                                    className={inputClass}
                                />
                                <FieldError error={errors.securityTitle} />
                            </div>

                            <div>
                                <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                    Button text (CTA) *
                                </label>
                                <input
                                    name="securityCta"
                                    type="text"
                                    required
                                    defaultValue={asText(values.securityCta)}
                                    className={inputClass}
                                />
                                <FieldError error={errors.securityCta} />
                            </div>
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Lead description *
                            </label>
                            <textarea
                                name="securityLead"
                                rows={3}
                                required
                                defaultValue={asText(values.securityLead)}
                                className={inputClass}
                            />
                            <FieldError error={errors.securityLead} />
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Proof points *
                            </label>
                            <textarea
                                name="securityProof"
                                rows={4}
                                required
                                defaultValue={asText(values.securityProof)}
                                className={inputClass}
                            />
                            <p className="mt-1 text-xs text-muted">One point per line.</p>
                            <FieldError error={errors.securityProof} />
                        </div>
                    </>
                )}
            </SectionCard>

            {/* 8. Brand Section */}
            <SectionCard
                section="brand"
                badge="Brand"
                badgeTone="sky"
                title="Brand Links"
                description="Dedicated brand GitHub organization and external brand links."
                initial={initial}
                submitLabel="Save Brand Section"
            >
                {({ values, errors }) => (
                    <>
                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Brand GitHub URL
                            </label>
                            <input
                                name="brandGithub"
                                type="url"
                                defaultValue={asText(values.brandGithub)}
                                className={inputClass}
                            />
                            <FieldError error={errors.brandGithub} />
                        </div>

                        <div>
                            <label className="block font-display text-xs font-semibold uppercase tracking-wider text-muted">
                                Brand links
                            </label>
                            <textarea
                                name="brandLinks"
                                rows={4}
                                defaultValue={asText(values.brandLinks)}
                                className={inputClass}
                            />
                            <p className="mt-1 text-xs text-muted">One URL per line.</p>
                            <FieldError error={errors.brandLinks} />
                        </div>
                    </>
                )}
            </SectionCard>
        </div>
    );
}