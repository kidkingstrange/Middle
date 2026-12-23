import "server-only";
import type { Order } from "@/types";
import { createAdminClient } from "./supabase/admin";
import { alertNewOrder, sendReceipt } from "./emails";
import { verifyPayment } from "./paystack";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function findOrder(column: "access_token" | "payment_reference", value: string): Promise<Order | null> {
    const { data, error } = await createAdminClient().from("orders").select("*").eq(column, value).maybeSingle();
    if (error) throw new Error(`Could not load order: ${error.message}`);
    return data as Order | null;
}

/** The token in the private link is what grants access, so guests can see their order too. */
export const getOrderByToken = async (token: string) => (UUID.test(token) ? findOrder("access_token", token) : null);
export const getOrderByReference = (reference: string) => findOrder("payment_reference", reference);

export type Settled = "paid" | "waiting" | "failed";

/** Asks Paystack what really happened and records it. Safe to call any number of times. */
export async function settleOrder(reference: string): Promise<Settled> {
    const payment = await verifyPayment(reference);
    // "abandoned" is also what Paystack says about a payment page nobody finished.
    if (["failed", "abandoned", "reversed"].includes(payment.status)) return "failed";
    if (payment.status !== "success" || payment.currency !== "NGN") return "waiting";

    const { data, error } = await createAdminClient().rpc("mark_order_paid", { p_reference: reference, p_amount_kobo: payment.amount });
    if (error) throw new Error(`Could not record payment ${reference}: ${error.message}`);
    if (data === "already_paid") return "paid";
    if (data !== "paid") {
        console.error(`Payment ${reference} needs a manual check: ${data}`);
        return "waiting";
    }
    const order = await getOrderByReference(reference);
    if (order) await Promise.all([sendReceipt(order), alertNewOrder(order)]);
    return "paid";
}
