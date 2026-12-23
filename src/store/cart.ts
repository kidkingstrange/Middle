import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product, ProductType } from "@/types";
import { stockOf } from "@/lib/pricing";

export interface CartItem {
    product_id: string;
    slug: string;
    name: string;
    price: number;
    quantity: number;
    image_url: string | null;
    product_type: ProductType;
    /** Of the chosen size, when there is one. */
    stock_quantity: number;
    option?: string | null;
}

/** The same product in two sizes is two lines. */
export const lineKey = (i: { product_id: string; option?: string | null }) => `${i.product_id}|${i.option ?? ""}`;

interface CartState {
    items: CartItem[];
    saved: string[];
    open: boolean;
    setOpen: (open: boolean) => void;
    add: (product: Product, quantity?: number, option?: string | null) => void;
    remove: (key: string) => void;
    setQuantity: (key: string, quantity: number) => void;
    applyStock: (problems: { product_id: string; option?: string | null; available: number }[]) => void;
    clear: () => void;
    toggleSaved: (productId: string) => void;
}

const limit = (i: Pick<CartItem, "product_type" | "stock_quantity">, n: number) =>
    i.product_type === "digital" ? 1 : Math.max(1, Math.min(n, i.stock_quantity, 99));

export const useCart = create<CartState>()(
    persist(
        (set) => ({
            items: [],
            saved: [],
            open: false,
            setOpen: (open) => set({ open }),
            add: (p, quantity = 1, option = null) => set((s) => {
                const before = s.items.find((i) => lineKey(i) === lineKey({ product_id: p.id, option }));
                const item: CartItem = {
                    product_id: p.id, slug: p.slug, name: p.name, price: p.price, image_url: p.images[0] ?? null,
                    product_type: p.product_type, stock_quantity: stockOf(p, option) ?? 0, option, quantity: 1,
                };
                item.quantity = limit(item, (before?.quantity ?? 0) + quantity);
                return { items: before ? s.items.map((i) => (i === before ? item : i)) : [...s.items, item] };
            }),
            remove: (key) => set((s) => ({ items: s.items.filter((i) => lineKey(i) !== key) })),
            setQuantity: (key, n) => set((s) => ({ items: s.items.map((i) => (lineKey(i) === key ? { ...i, quantity: limit(i, n) } : i)) })),
            applyStock: (problems) => set((s) => ({
                items: s.items.flatMap((i) => {
                    const p = problems.find((x) => lineKey(x) === lineKey(i));
                    if (!p) return [i];
                    return p.available > 0 ? [{ ...i, stock_quantity: p.available, quantity: Math.min(i.quantity, p.available) }] : [];
                }),
            })),
            clear: () => set({ items: [] }),
            toggleSaved: (id) => set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [...s.saved, id] })),
        }),
        { name: "middle-bag", version: 1, partialize: ({ items, saved }) => ({ items, saved }) },
    ),
);

export const cartCount = (s: CartState) => s.items.reduce((n, i) => n + i.quantity, 0);
export const cartTotal = (s: CartState) => s.items.reduce((n, i) => n + i.price * i.quantity, 0);
