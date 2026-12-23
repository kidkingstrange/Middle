import { createClient } from "@supabase/supabase-js";
import { db as shop, hasDatabase } from "./config";
import { cachedFetch } from "./catalog";

/** What the owner edits under Admin > Settings. Empty text means "not shown in the shop". */
export interface Settings {
    deliveryFee: number;
    freeDeliveryOver: number | null;
    deliveryTime: string;
    returnsPolicy: string;
    email: string;
    whatsapp: string;
    instagram: string;
}

const DEFAULTS: Settings = {
    deliveryFee: 2500, freeDeliveryOver: null, deliveryTime: "", returnsPolicy: "",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM || "",
};

/** `fresh` skips the cache. Checkout uses it, so nobody is charged yesterday's delivery fee. */
export async function getSettings({ fresh = false } = {}): Promise<Settings> {
    if (!hasDatabase) return DEFAULTS;
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        db: shop,
        auth: { persistSession: false },
        global: { fetch: fresh ? (url, init) => fetch(url, { ...init, cache: "no-store" }) : cachedFetch },
    });
    const { data, error } = await db.from("store_settings")
        .select("delivery_fee,free_delivery_over,delivery_time,returns_policy,contact_email,whatsapp,instagram").eq("id", true).single();
    if (error) throw new Error(`Could not load shop settings: ${error.message}`);
    return {
        deliveryFee: Number(data.delivery_fee),
        freeDeliveryOver: data.free_delivery_over === null ? null : Number(data.free_delivery_over),
        deliveryTime: data.delivery_time ?? "",
        returnsPolicy: data.returns_policy ?? "",
        email: data.contact_email || DEFAULTS.email,
        whatsapp: data.whatsapp || DEFAULTS.whatsapp,
        instagram: data.instagram || DEFAULTS.instagram,
    };
}
