import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { hasDatabase, NIGERIAN_STATES, store } from "@/lib/config";
import { getSettings } from "@/lib/settings";
import { deliveryCost, stockOf } from "@/lib/pricing";
import { paymentsEnabled, startPayment } from "@/lib/paystack";
import type { OrderItem, Product } from "@/types";

const text = (max: number) => z.string().trim().min(1).max(max);
const bodySchema = z.object({
    items: z.array(z.object({ product_id: z.string().uuid(), quantity: z.number().int().min(1).max(99), option: z.string().max(40).nullish() })).min(1).max(50),
    email: z.string().trim().toLowerCase().email().max(200),
    phone: z.string().trim().regex(/^\+?[\d\s-]{10,17}$/),
    name: text(120),
    address: z.object({ street: text(300), city: text(100), state: z.enum(NIGERIAN_STATES) }).nullish(),
});

const fail = (message: string, status = 400, extra = {}) => NextResponse.json({ message, ...extra }, { status });

export async function POST(req: NextRequest) {
    if (!hasDatabase) return fail("This is a preview of the shop, so orders are not open yet.", 503);
    if (!paymentsEnabled()) return fail("Card payments are not switched on yet. Please try again later.", 503);

    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail("Please check your details and try again.");
    const { email, phone, name, address } = parsed.data;

    // One line per product and size, whatever the browser sent.
    const wanted = new Map<string, { product_id: string; option: string | null; quantity: number }>();
    for (const { product_id, quantity, option } of parsed.data.items) {
        const key = `${product_id}|${option ?? ""}`;
        wanted.set(key, { product_id, option: option || null, quantity: (wanted.get(key)?.quantity ?? 0) + quantity });
    }

    const db = createAdminClient();
    const { data, error } = await db.from("products")
        .select("id,name,slug,price,product_type,stock_quantity,images,options")
        .in("id", Array.from(new Set(parsed.data.items.map((i) => i.product_id)))).eq("is_active", true);
    if (error) {
        console.error("Checkout could not read products:", error);
        return fail("Something went wrong on our side. You have not been charged.", 500);
    }

    const products = new Map((data as Product[]).map((p) => [p.id, p]));
    const items: OrderItem[] = [];
    const problems: { product_id: string; option: string | null; available: number }[] = [];
    for (const { product_id, option, quantity: qty } of Array.from(wanted.values())) {
        const p = products.get(product_id);
        // No size chosen for something that now comes in sizes counts as none available.
        const available = !p ? 0 : p.product_type === "digital" ? 1 : stockOf(p, option) ?? 0;
        if (!p || (p.product_type === "physical" && qty > available)) {
            problems.push({ product_id, option, available });
            continue;
        }
        items.push({
            product_id: p.id, slug: p.slug, name: p.name, price: Number(p.price), // price always comes from the database
            quantity: p.product_type === "digital" ? 1 : qty, image: p.images?.[0] ?? null, product_type: p.product_type,
            option: p.options.length ? option : null,
        });
    }
    if (problems.length) return fail("Some items are no longer available in that quantity. We have updated your bag.", 409, { problems });

    const ships = items.some((i) => i.product_type === "physical");
    if (ships && !address) return fail("Please add a delivery address.");

    const subtotal = items.reduce((n, i) => n + i.price * i.quantity, 0);
    let shipping_cost: number;
    try {
        shipping_cost = deliveryCost(subtotal, ships, await getSettings({ fresh: true }));
    } catch (e) {
        console.error("Checkout could not read the delivery fee:", e);
        return fail("Something went wrong on our side. You have not been charged.", 500);
    }
    const total = subtotal + shipping_cost;
    const reference = `mid_${randomUUID()}`;
    const { data: { user } } = await createClient().auth.getUser();
    // Logins are shared with any other app in this Supabase project, so this may be their first visit here.
    if (user) {
        const { error } = await db.from("customers").upsert({ id: user.id, email: user.email }, { onConflict: "id", ignoreDuplicates: true });
        if (error) {
            console.error("Checkout could not save the customer:", error);
            return fail("Something went wrong on our side. You have not been charged.", 500);
        }
    }

    const { data: order, error: orderError } = await db.from("orders").insert({
        customer_id: user?.id ?? null, email, phone, customer_name: name,
        items, subtotal, shipping_cost, total,
        shipping_address: ships ? address : null,
        payment_reference: reference,
    }).select("order_number,access_token").single();
    if (orderError) {
        console.error("Checkout could not save the order:", orderError);
        return fail("Something went wrong on our side. You have not been charged.", 500);
    }

    try {
        const payment = await startPayment({
            email, reference, amountKobo: Math.round(total * 100), orderNumber: order.order_number,
            callbackUrl: `${store.url}/checkout/complete`,
        });
        return NextResponse.json({ url: payment.authorization_url });
    } catch (e) {
        console.error("Checkout could not start the payment:", e);
        return fail("We could not reach the payment service. You have not been charged; please try again.", 502);
    }
}
