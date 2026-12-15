import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePending } from "@/lib/auth/session";
import { ensureSecret } from "@/lib/auth/mfa";
import { qrDataUrl } from "@/lib/auth/totp";
import { CodeForm } from "@/components/admin/CodeForm";
import { CopySecretButton } from "@/components/admin/CopySecretButton";
import { confirmMfaSetup } from "../verify/actions";

export const metadata: Metadata = { title: "Set up authenticator" };

export default async function MfaSetupPage() {
    const session = await requirePending();
    if (session.user.totpEnabled) redirect("/admin/verify");

    const secret = await ensureSecret(session.user.id);
    const qr = await qrDataUrl(secret, session.user.email);

    return (
        <section className="flex min-h-[70vh] items-center justify-center px-2 py-6 sm:px-4 sm:py-10">
            <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-full border border-emerald/30 bg-emerald-soft px-3 py-1 font-display text-xs font-semibold tracking-wide text-emerald-light">
            Two-Factor Setup
          </span>
                    <div className="flex items-center gap-3 text-sm">
                        <Link
                            href="/admin"
                            className="text-muted transition-colors hover:text-ink"
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/admin/login"
                            className="text-muted transition-colors hover:text-ink"
                        >
                            Sign in
                        </Link>
                    </div>
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    Set up your authenticator
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                    Admin sign-in requires a second step. Scan this QR code with Microsoft Authenticator,
                    Google Authenticator, or a similar app, then enter the 6-digit code it displays.
                </p>

                <div className="my-6 flex justify-center rounded-xl border border-line bg-paper p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={qr}
                        alt="QR code for your authenticator app"
                        width={220}
                        height={220}
                        className="h-44 w-44 rounded-lg bg-white p-2 sm:h-52 sm:w-52"
                    />
                </div>

                <div className="mb-7 rounded-xl border border-line bg-paper p-3.5">
                    <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-xs font-semibold uppercase tracking-wider text-muted">
                            Manual entry key
                        </p>
                        <CopySecretButton secret={secret} />
                    </div>
                    <code className="mt-2 block break-all font-mono text-xs text-ink sm:text-sm">
                        {secret}
                    </code>
                </div>

                <CodeForm action={confirmMfaSetup} submitLabel="Turn on and sign in" />
            </div>
        </section>
    );
}