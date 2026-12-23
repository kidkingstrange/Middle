"use client";

import { createContext, useContext } from "react";

export interface ShopTerms { deliveryFee: number; freeDeliveryOver: number | null; deliveryTime: string }

const Context = createContext<ShopTerms | null>(null);

export function ShopProvider({ terms, children }: { terms: ShopTerms; children: React.ReactNode }) {
    return <Context.Provider value={terms}>{children}</Context.Provider>;
}

export function useShop() {
    const terms = useContext(Context);
    if (!terms) throw new Error("useShop needs a ShopProvider above it");
    return terms;
}
