"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { refreshShop } from "../actions";

const words = (max: number) => z.string().trim().max(max).transform((v) => v || null);
const email = z.union([z.literal(""), z.string().trim().email("Check the email addresses.")]).transform((v) => v || null);
const schema = z.object({
    delivery_fee: z.coerce.number({ message: "The delivery fee must be a number." }).min(0, "The delivery fee can't be below zero."),
    free_delivery_over: z.union([z.literal("").transform(() => null), z.coerce.number().positive("Free delivery must start above zero, or be left empty.")]),
    delivery_time: words(300),
    returns_policy: words(6000),
    contact_email: email,
    order_alert_email: email,
    // 0801 234 5678 becomes 2348012345678, which is how WhatsApp links want it.
    whatsapp: z.string().transform((v) => v.replace(/\D/g, "").replace(/^0/, "234") || null)
        .refine((v) => v === null || /^\d{11,15}$/.test(v), "That WhatsApp number doesn't look complete."),
    instagram: z.string().trim().transform((v) => v.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, "").replace(/^@/, "").replace(/[/?].*$/, "") || null),
});

export type SaveState = { ok?: number; error?: string };

export async function saveSettings(_: SaveState, form: FormData): Promise<SaveState> {
    const db = await requireAdmin();
    const parsed = schema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return { error: parsed.error.issues[0].message };
    const { error } = await db.from("store_settings").update({ ...parsed.data, updated_at: new Date().toISOString() }).eq("id", true);
    if (error) return { error: `That didn't save: ${error.message}` };
    await refreshShop();
    return { ok: Date.now() };
}
