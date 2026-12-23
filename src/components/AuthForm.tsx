"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { hasDatabase } from "@/lib/config";
import { safePath } from "@/lib/utils";

type Mode = "login" | "register" | "forgot" | "reset";
const COPY: Record<Mode, { title: string; button: string; busy: string }> = {
    login: { title: "Welcome back", button: "Log in", busy: "Logging in…" },
    register: { title: "Create an account", button: "Create account", busy: "Creating…" },
    forgot: { title: "Reset your password", button: "Send reset link", busy: "Sending…" },
    reset: { title: "Choose a new password", button: "Save password", busy: "Saving…" },
};

export function AuthForm({ mode }: { mode: Mode }) {
    const next = safePath(useSearchParams().get("next"));
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [sent, setSent] = useState("");
    const copy = COPY[mode];

    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        if (!hasDatabase) return setError("Accounts open when the shop goes live.");
        setBusy(true);
        setError("");
        const auth = createClient().auth;
        const go = (path: string) => window.location.assign(path); // full load, so the server sees the new login
        const email = f.email?.trim();
        try {
            if (mode === "login") {
                const { error } = await auth.signInWithPassword({ email, password: f.password });
                if (error) throw error.message === "Invalid login credentials" ? new Error("That email and password don't match.") : error;
                return go(next);
            }
            if (mode === "register") {
                const { data, error } = await auth.signUp({
                    email, password: f.password,
                    options: { data: { shop: "middle", first_name: f.first_name.trim(), last_name: f.last_name.trim() }, emailRedirectTo: `${window.location.origin}/login?next=${encodeURIComponent(next)}` },
                });
                if (error) throw error;
                if (data.session) return go(next);
                setSent(`We sent a link to ${email}. Open it to finish creating your account.`);
            }
            if (mode === "forgot") {
                const { error } = await auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
                if (error) throw error;
                setSent(`If ${email} has an account, a reset link is on its way.`);
            }
            if (mode === "reset") {
                const { error } = await auth.updateUser({ password: f.password });
                if (error) throw /session/i.test(error.message) ? new Error("This reset link has expired. Ask for a new one.") : error;
                return go("/orders");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
        }
        setBusy(false);
    }

    if (sent) return <div role="status"><h1 className="text-4xl">Check your email</h1><p className="mt-4 text-lg text-sub">{sent}</p><Link href="/login" className="btn-outline mt-7">Back to log in</Link></div>;

    const keep = next === "/" ? "" : `?next=${encodeURIComponent(next)}`;
    return (
        <>
            <h1 className="mb-7 text-4xl">{copy.title}</h1>
            <form onSubmit={submit} className="space-y-4">
                {mode === "register" && (
                    <div className="grid grid-cols-2 gap-4">
                        <Field id="first_name" label="First name" autoComplete="given-name" />
                        <Field id="last_name" label="Last name" autoComplete="family-name" />
                    </div>
                )}
                {mode !== "reset" && <Field id="email" label="Email" type="email" autoComplete="email" />}
                {mode !== "forgot" && (
                    <Field id="password" label={mode === "reset" ? "New password" : "Password"} type="password" minLength={mode === "login" ? undefined : 8}
                        autoComplete={mode === "login" ? "current-password" : "new-password"} hint={mode === "login" ? undefined : "At least 8 characters."} />
                )}
                {error && <p role="alert" className="rounded-md border border-destructive p-3 text-destructive">{error}</p>}
                <button className="btn-primary w-full" disabled={busy}>{busy ? copy.busy : copy.button}</button>
            </form>
            <p className="mt-6 flex flex-wrap justify-between gap-x-6 gap-y-2">
                {mode === "login" && <><Link href={`/register${keep}`} className="link">Create an account</Link><Link href="/forgot-password" className="link">Forgot password?</Link></>}
                {mode === "register" && <Link href={`/login${keep}`} className="link">I already have an account</Link>}
                {mode === "forgot" && <Link href="/login" className="link">Back to log in</Link>}
                {mode === "reset" && <Link href="/forgot-password" className="link">Ask for a new link</Link>}
            </p>
            {next === "/checkout" && mode !== "reset" && <p className="mt-6 border-t pt-6 text-sub">In a hurry? <Link href="/checkout" className="link text-ink">Check out as a guest</Link></p>}
        </>
    );
}

function Field({ id, label, hint, ...props }: { id: string; label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <div>
            <label htmlFor={id} className="label">{label}</label>
            <input id={id} name={id} required className="field" aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
            {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-sub">{hint}</p>}
        </div>
    );
}
