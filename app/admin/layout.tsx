import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { AdminHeaderControls } from "@/components/admin/AdminHeaderControls";
import { signOut } from "./login/actions";

export const metadata: Metadata = {
    title: { default: "Admin", template: "%s | Admin" },
    robots: { index: false, follow: false },
};

interface AdminLayoutProps {
    children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
    const session = await getSession();
    const signedIn = Boolean(session?.mfaVerified);

    return (
        <div className="min-h-screen bg-paper text-ink">
            <header className="border-b border-line bg-surface">
                <div className="site-container flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/admin"
                            className="font-display text-lg font-bold tracking-tight text-ink transition-colors hover:text-violet-light"
                        >
                            Portfolio Admin
                        </Link>
                        <span className="rounded-full border border-violet/30 bg-violet-soft px-2.5 py-0.5 font-display text-xs font-semibold text-violet-light">
              Workspace
            </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 font-display text-sm font-medium sm:gap-4">
                        {signedIn ? (
                            <Link
                                href="/admin"
                                className="text-muted transition-colors hover:text-ink"
                            >
                                Dashboard
                            </Link>
                        ) : null}

                        <Link
                            href="/"
                            className="text-muted transition-colors hover:text-ink"
                        >
                            View Live Site
                        </Link>

                        <AdminHeaderControls />

                        {signedIn ? (
                            <form action={signOut}>
                                <button
                                    type="submit"
                                    className="rounded-xl border border-line bg-paper px-3.5 py-1.5 text-sm font-medium text-ink transition-colors hover:border-danger/50 hover:bg-danger-soft hover:text-danger"
                                >
                                    Sign Out
                                </button>
                            </form>
                        ) : null}
                    </div>
                </div>
            </header>

            <main className="site-container px-5 py-10 sm:px-8">{children}</main>
        </div>
    );
}