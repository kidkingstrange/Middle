"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { store } from "@/lib/config";
import { cn } from "@/lib/utils";

const TYPES = [["", "Everything"], ["physical", "To your door"], ["digital", "Downloads"]];
const SORTS = [["", "Newest"], ["price-asc", "Price, low to high"], ["price-desc", "Price, high to low"], ["saving", "Biggest saving"]];

/** Every choice lives in the address, so a filtered view can be shared or returned to. */
export function ShopFilters({ categories }: { categories: string[] }) {
    const router = useRouter();
    const params = useSearchParams();
    const [pending, start] = useTransition();

    const set = (changes: Record<string, string>) => {
        const next = new URLSearchParams(params.toString());
        for (const [k, v] of Object.entries(changes)) if (v) next.set(k, v); else next.delete(k);
        const qs = next.toString();
        start(() => router.replace(qs ? `/products?${qs}` : "/products", { scroll: false }));
    };
    const get = (k: string) => params.get(k) ?? "";
    const select = "h-11 rounded-md border border-input bg-white px-3 text-[15px]";

    return (
        <div className={cn("flex flex-wrap items-center gap-2 border-y py-3 transition-opacity", pending && "opacity-60")} aria-busy={pending}>
            {store.showDownloads && <div className="flex w-full rounded-md bg-mist p-1 sm:w-auto" role="group" aria-label="Kind of product">
                {TYPES.map(([value, label]) => (
                    <button key={value} type="button" aria-pressed={get("type") === value} onClick={() => set({ type: value, category: "" })}
                        className={cn("h-9 flex-1 whitespace-nowrap rounded-sm px-3 text-[15px]", get("type") === value ? "bg-plum text-white" : "hover:bg-lilac")}>{label}</button>
                ))}
            </div>}
            <select aria-label="Category" value={get("category")} onChange={(e) => set({ category: e.target.value })} className={cn(select, "flex-1 sm:flex-none")}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <label className={cn(select, "flex cursor-pointer items-center gap-2")}>
                <input type="checkbox" checked={!!get("sale")} onChange={(e) => set({ sale: e.target.checked ? "1" : "" })} className="size-4 accent-plum" /> Reduced
            </label>
            <select aria-label="Sort by" value={get("sort")} onChange={(e) => set({ sort: e.target.value })} className={cn(select, "w-full sm:ml-auto sm:w-auto")}>
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
        </div>
    );
}
