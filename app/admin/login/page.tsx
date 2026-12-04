import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
    const session = await getSession();
    if (session?.mfaVerified) redirect("/admin");

    return (
        <section className="site-container flex min-h-[75vh] items-center justify-center px-4 py-12">
            <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-7 shadow-sm sm:p-8">
                <div className="mb-6 flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet/30 bg-violet-soft px-3 py-1 font-display text-xs font-semibold tracking-wide text-violet-light">
            Admin Portal
          </span>
                    <Link
                        href="/"
                        className="text-sm text-muted transition-colors hover:text-ink"
                    >
                        &larr; Public site
                    </Link>
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-ink">Sign in</h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                    Owner access only. Enter your credentials to continue to verification.
                </p>

                <div className="mt-7">
                    <LoginForm />
                </div>
            </div>
        </section>
    );
}