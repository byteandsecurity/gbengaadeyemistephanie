import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePending } from "@/lib/auth/session";
import { CodeForm } from "@/components/admin/CodeForm";
import { verifyCode } from "./actions";

export const metadata: Metadata = { title: "Authenticator code" };

export default async function VerifyPage() {
    const session = await requirePending();
    if (!session.user.totpEnabled) redirect("/admin/mfa-setup");

    return (
        <section className="site-container flex min-h-[75vh] items-center justify-center px-4 py-12">
            <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-7 shadow-sm sm:p-8">
                <div className="mb-6 flex items-center justify-between gap-4">
          <span className="inline-flex items-center rounded-full border border-emerald/30 bg-emerald-soft px-3 py-1 font-display text-xs font-semibold tracking-wide text-emerald-light">
            Two-Factor Verification
          </span>
                    <Link
                        href="/admin/login"
                        className="text-sm text-muted transition-colors hover:text-ink"
                    >
                        &larr; Back to sign in
                    </Link>
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-ink">Enter your code</h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                    Open your authenticator app and enter the current 6-digit code for this account.
                </p>

                <div className="mt-7">
                    <CodeForm action={verifyCode} submitLabel="Sign in" />
                </div>
            </div>
        </section>
    );
}