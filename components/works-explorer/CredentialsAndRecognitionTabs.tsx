"use client";

import type { Credential, Recognition } from "@/content/types";
import { LinkPills } from "./LinkPills";
import { getCardItemImage, type LinkPill } from "./types";

interface CredentialsTabProps {
    credentials: Credential[];
    getReferencedIn: (domain: string, id: string) => LinkPill[];
}

export function CredentialsTab({
                                   credentials,
                                   getReferencedIn,
                               }: CredentialsTabProps) {
    if (credentials.length === 0) {
        return (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">
                No certificates match your filter.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {credentials.map((cert) => {
                const referencedIn = getReferencedIn("credentials", cert.id);
                const imageUrl = getCardItemImage(cert);
                const certLinks = [
                    cert.verifyUrl ? { label: "Verify", href: cert.verifyUrl } : null,
                    cert.docUrl ? { label: "View document", href: cert.docUrl } : null,
                    imageUrl ? { label: "View image", href: imageUrl } : null,
                    cert.url ? { label: "Link", href: cert.url } : null,
                ].filter((x): x is { label: string; href: string } => Boolean(x));

                return (
                    <article
                        key={cert.id}
                        className="grid gap-4 rounded-2xl border border-line bg-surface p-6 md:grid-cols-[210px_1fr_210px] md:items-start"
                    >
                        <div>
                            <h2 className="font-display text-base font-bold text-ink">
                                {cert.name}
                            </h2>
                            <p className="mt-1 text-xs font-semibold text-emerald-deep dark:text-emerald-light">
                                {cert.issuer}
                            </p>
                        </div>

                        <div className="space-y-2 text-sm text-ink/90">
                            {cert.detail ? <p>{cert.detail}</p> : null}
                            {cert.issueDate || cert.expiryDate || cert.credentialId ? (
                                <p className="text-xs text-muted">
                                    {[
                                        cert.issueDate ? `Issued: ${cert.issueDate}` : null,
                                        cert.expiryDate ? `Expires: ${cert.expiryDate}` : null,
                                        cert.credentialId ? `ID: ${cert.credentialId}` : null,
                                    ]
                                        .filter(Boolean)
                                        .join(" • ")}
                                </p>
                            ) : null}
                            {imageUrl ? (
                                <div className="pt-1">
                                    <img
                                        src={imageUrl}
                                        alt={cert.name}
                                        className="max-h-48 rounded-lg border border-line bg-paper object-contain"
                                    />
                                </div>
                            ) : null}
                            <LinkPills heading="Referenced In" entries={referencedIn} />
                        </div>

                        <div className="flex flex-col gap-2 text-xs font-semibold md:items-end">
                            {certLinks.length > 0 ? (
                                certLinks.map((lnk) => (
                                    <a
                                        key={`${cert.id}-${lnk.label}`}
                                        href={lnk.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-emerald-deep underline underline-offset-4 dark:text-emerald-light"
                                    >
                                        {lnk.label}
                                    </a>
                                ))
                            ) : (
                                <span className="text-muted">—</span>
                            )}
                        </div>
                    </article>
                );
            })}
        </div>
    );
}

interface RecognitionTabProps {
    recognition: Recognition[];
    getReferencedIn: (domain: string, id: string) => LinkPill[];
}

export function RecognitionTab({
                                   recognition,
                                   getReferencedIn,
                               }: RecognitionTabProps) {
    if (recognition.length === 0) {
        return (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">
                No recognition items match your filter.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {recognition.map((rec) => {
                const referencedIn = getReferencedIn("recognition", rec.id);
                const imageUrl = getCardItemImage(rec);
                const recLinks = [
                    rec.docUrl ? { label: "View document", href: rec.docUrl } : null,
                    imageUrl ? { label: "View image", href: imageUrl } : null,
                    rec.url ? { label: "View details", href: rec.url } : null,
                    rec.externalUrl
                        ? { label: "External link", href: rec.externalUrl }
                        : null,
                ].filter((x): x is { label: string; href: string } => Boolean(x));

                return (
                    <article
                        key={rec.id}
                        className="grid gap-4 rounded-2xl border border-line bg-surface p-6 md:grid-cols-[210px_1fr_210px] md:items-start"
                    >
                        <div>
                            <h2 className="font-display text-base font-bold text-ink">
                                {rec.title}
                            </h2>
                            <p className="mt-1 text-xs font-semibold text-violet-deep dark:text-violet-light">
                                {[rec.issuer, rec.year].filter(Boolean).join(" • ") || "Honour"}
                            </p>
                        </div>

                        <div className="space-y-2 text-sm text-ink/90">
                            {rec.detail ? <p>{rec.detail}</p> : null}
                            {imageUrl ? (
                                <div className="pt-1">
                                    <img
                                        src={imageUrl}
                                        alt={rec.title}
                                        className="max-h-48 rounded-lg border border-line bg-paper object-contain"
                                    />
                                </div>
                            ) : null}
                            <LinkPills heading="Referenced In" entries={referencedIn} />
                        </div>

                        <div className="flex flex-col gap-2 text-xs font-semibold md:items-end">
                            {recLinks.length > 0 ? (
                                recLinks.map((lnk) => (
                                    <a
                                        key={`${rec.id}-${lnk.label}`}
                                        href={lnk.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-violet-deep underline underline-offset-4 dark:text-violet-light"
                                    >
                                        {lnk.label}
                                    </a>
                                ))
                            ) : (
                                <span className="text-muted">—</span>
                            )}
                        </div>
                    </article>
                );
            })}
        </div>
    );
}