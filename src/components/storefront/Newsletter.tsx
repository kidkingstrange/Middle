"use client";

import { useState } from "react";

export function Newsletter() {
    const [state, setState] = useState<"idle" | "sending" | "done">("idle");
    const [error, setError] = useState("");

    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const email = new FormData(e.currentTarget).get("email");
        setState("sending");
        setError("");
        try {
            const res = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
            if (!res.ok) throw new Error((await res.json()).message);
            setState("done");
        } catch (err) {
            setError(err instanceof Error && err.message ? err.message : "We couldn't save that. Please try again.");
            setState("idle");
        }
    }

    if (state === "done") return <p className="text-lg" role="status">You&apos;re on the list. We&apos;ll write when something new comes in.</p>;
    return (
        <form onSubmit={submit}>
            <label htmlFor="newsletter-email" className="mb-3 block text-lg">New arrivals and price drops, by email.</label>
            <div className="flex max-w-md flex-col gap-2 sm:flex-row">
                <input id="newsletter-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="field" />
                <button className="btn-light shrink-0" disabled={state === "sending"}>{state === "sending" ? "Saving…" : "Sign up"}</button>
            </div>
            {error && <p role="alert" className="mt-2 text-sm text-lilac">{error}</p>}
        </form>
    );
}
