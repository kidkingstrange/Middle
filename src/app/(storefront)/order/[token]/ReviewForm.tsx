"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props { order: string; productId: string; name: string; before?: { rating: number; body: string | null } }

export function ReviewForm({ order, productId, name, before }: Props) {
    const [rating, setRating] = useState(before?.rating ?? 0);
    const [open, setOpen] = useState(false);
    const [state, setState] = useState<"idle" | "sending" | "done">(before ? "done" : "idle");
    const [error, setError] = useState("");

    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const body = String(new FormData(e.currentTarget).get("body") ?? "");
        setState("sending");
        setError("");
        try {
            const res = await fetch("/api/reviews", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ order, product_id: productId, rating, body }),
            });
            if (!res.ok) throw new Error((await res.json()).message);
            setState("done");
            setOpen(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "That didn't save. Please try again.");
            setState("idle");
        }
    }

    if (state === "done" && !open) return (
        <p className="w-full text-sub" role="status">Thank you for your review. <button type="button" className="link text-ink" onClick={() => setOpen(true)}>Change it</button></p>
    );
    return (
        <form onSubmit={submit} className="w-full rounded-md bg-mist p-4">
            <fieldset>
                <legend className="font-medium">How is the {name}?</legend>
                <div className="-ml-2 mt-1 flex">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <label key={n} className="relative flex size-11 cursor-pointer items-center justify-center rounded-md focus-within:outline focus-within:outline-2 focus-within:outline-plum">
                            <input type="radio" name={`rating-${productId}`} checked={rating === n} onChange={() => { setRating(n); setOpen(true); }} className="absolute inset-0 cursor-pointer opacity-0" aria-label={`${n} ${n === 1 ? "star" : "stars"}`} />
                            <Star className={cn("size-7", n <= rating ? "fill-plum text-plum" : "fill-white text-sub")} strokeWidth={1.25} />
                        </label>
                    ))}
                </div>
            </fieldset>
            {open && (
                <div className="mt-3">
                    <label className="label" htmlFor={`body-${productId}`}>Anything to add? (optional)</label>
                    <textarea id={`body-${productId}`} name="body" rows={3} maxLength={1000} defaultValue={before?.body ?? ""} className="field" />
                    <p className="mt-1.5 text-sm text-sub">Shown on the product page with your first name.</p>
                    <button className="btn-primary mt-3" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send review"}</button>
                </div>
            )}
            {error && <p role="alert" className="mt-3 text-destructive">{error}</p>}
        </form>
    );
}
