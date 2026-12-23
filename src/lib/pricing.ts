import type { Product } from "@/types";

export const isReduced = (p: Pick<Product, "price" | "compare_at_price">) => !!p.compare_at_price && p.compare_at_price > p.price;
export const saving = (p: Pick<Product, "price" | "compare_at_price">) => (isReduced(p) ? p.compare_at_price! - p.price : 0);
export const isSoldOut = (p: Pick<Product, "product_type" | "stock_quantity">) => p.product_type === "physical" && p.stock_quantity <= 0;

/** Stock of the chosen size, or of the product when it has none. Null when a size still has to be chosen. */
export function stockOf(p: Pick<Product, "options" | "stock_quantity">, option?: string | null): number | null {
    if (!p.options.length) return p.stock_quantity;
    if (!option) return null;
    return p.options.find((o) => o.name === option)?.stock ?? 0;
}

type DeliveryTerms = { deliveryFee: number; freeDeliveryOver: number | null };
export function deliveryCost(subtotal: number, ships: boolean, t: DeliveryTerms) {
    if (!ships || (t.freeDeliveryOver !== null && subtotal >= t.freeDeliveryOver)) return 0;
    return t.deliveryFee;
}

/** "Cloud Crew Sweatshirt, M" */
export const itemTitle = (i: { name: string; option?: string | null }) => (i.option ? `${i.name}, ${i.option}` : i.name);
