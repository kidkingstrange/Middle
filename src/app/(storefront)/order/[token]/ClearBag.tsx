"use client";

import { useEffect } from "react";
import { useCart } from "@/store/cart";

/** Empties the bag once per paid order, so reopening an old order never clears a new bag. */
export function ClearBag({ reference }: { reference: string }) {
    const clear = useCart((s) => s.clear);
    useEffect(() => {
        const url = new URL(window.location.href);
        const key = `middle-cleared-${reference}`;
        if (url.searchParams.has("placed") && !localStorage.getItem(key)) {
            clear();
            localStorage.setItem(key, "1");
        }
    }, [clear, reference]);
    return null;
}
