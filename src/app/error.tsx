"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => console.error(error), [error]);
    return (
        <main className="flex min-h-screen flex-col justify-center px-4 md:p-12">
            <h1 className="text-5xl md:text-7xl">That didn&apos;t load.</h1>
            <p className="mb-7 mt-4 max-w-prose text-lg text-sub">The problem is on our side. If you were paying, check your email for a receipt before trying again.</p>
            <button type="button" onClick={reset} className="btn-primary self-start">Try again</button>
        </main>
    );
}
