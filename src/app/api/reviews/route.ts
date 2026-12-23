import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { hasDatabase } from "@/lib/config";
import { getOrderByToken } from "@/lib/orders";
import { createAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
    order: z.string(),
    product_id: z.string().uuid(),
    rating: z.number().int().min(1).max(5),
    body: z.string().trim().max(1000),
});

/** One review per product per delivered order. Sending it again replaces the first. */
export async function POST(req: NextRequest) {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ message: "Pick a number of stars first." }, { status: 400 });
    const { order: token, product_id, rating, body } = parsed.data;
    const order = hasDatabase ? await getOrderByToken(token) : null;
    if (!order || order.payment_status !== "paid" || order.status !== "delivered" || !order.items.some((i) => i.product_id === product_id)) {
        return NextResponse.json({ message: "You can review this once your order has arrived." }, { status: 403 });
    }
    const { error } = await createAdminClient().from("reviews").upsert(
        { order_id: order.id, product_id, rating, body: body || null, name: order.customer_name?.trim().split(/\s+/)[0] || "A customer" },
        { onConflict: "order_id,product_id" },
    );
    if (error) {
        console.error("Review not saved:", error);
        return NextResponse.json({ message: "That didn't save. Please try again." }, { status: 500 });
    }
    revalidateTag("shop");
    return NextResponse.json({ ok: true });
}
