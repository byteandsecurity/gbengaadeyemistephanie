"use client";

import { useActionState } from "react";
import { login, type AuthState } from "@/app/admin/login/actions";
import { useTheme } from "@/components/ThemeProvider";
import { buttonClass, inputClass, Notice } from "./ui";

export function LoginForm() {
    const [state, formAction, pending] = useActionState<AuthState, FormData>(login, {});
    const { theme, toggleTheme } = useTheme();

    return (
        <form action={formAction} className="space-y-5" noValidate>
            {state.error ? <Notice tone="error">{state.error}</Notice> : null}

            <div>
                <label
                    htmlFor="email"
                    className="block font-display text-sm font-semibold text-ink"
                >
                    Email
                </label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    placeholder="you@example.com"
                    required
                    className={`${inputClass} mt-1.5 w-full rounded-xl border-line bg-paper text-ink focus:border-violet-light`}
                />
            </div>

            <div>
                <label
                    htmlFor="password"
                    className="block font-display text-sm font-semibold text-ink"
                >
                    Password
                </label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                    required
                    className={`${inputClass} mt-1.5 w-full rounded-xl border-line bg-paper text-ink focus:border-violet-light`}
                />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
                <button
                    type="submit"
                    disabled={pending}
                    className={`${buttonClass} flex-1 rounded-xl bg-violet-deep font-display font-semibold text-white transition-colors hover:bg-violet disabled:opacity-60`}
                >
                    {pending ? "Signing in…" : "Continue"}
                </button>

                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label="Toggle color theme"
                    className="rounded-xl border border-line bg-paper px-3.5 py-2.5 font-display text-xs font-medium text-muted transition-colors hover:border-violet/40 hover:text-ink"
                >
                    {theme === "dark" ? "Light mode" : "Dark mode"}
                </button>
            </div>
        </form>
    );
}