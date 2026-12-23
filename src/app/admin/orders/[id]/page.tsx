import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { itemTitle } from "@/lib/pricing";
import { sendDelivered, sendShipped } from "@/lib/emails";
import { emailEnabled } from "@/lib/resend";
import { refreshShop } from "../../actions";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PageHead, Panel, StatePill } from "@/components/admin/parts";
import type { Order } from "@/types";

export const metadata: Metadata = { title: "Order" };

const NEXT: Partial<Record<Order["status"], { to: Order["status"]; label: string }>> = {
    processing: { to: "shipped", label: "Mark as sent" },
    shipped: { to: "delivered", label: "Mark as delivered" },
};
const BACK: Partial<Record<Order["status"], { to: Order["status"]; label: string }>> = {
    shipped: { to: "processing", label: "Move back to packing" },
    delivered: { to: "shipped", label: "Not delivered yet" },
};

async function setStatus(form: FormData) {
    "use server";
    const db = await requireAdmin();
    const id = String(form.get("id"));
    const status = String(form.get("status"));
    if (!["processing", "shipped", "delivered"].includes(status)) return;
    const { data: before } = await db.from("orders").select("*").eq("id", id).eq("payment_status", "paid").single();
    if (!before || before.status === "cancelled") return;

    const change: Partial<Order> = { status: status as Order["status"] };
    if (form.has("delivery_note")) change.delivery_note = String(form.get("delivery_note")).trim().slice(0, 500) || null;
    // The first time only, so moving an order back and forth never emails anyone twice.
    const firstShipped = status === "shipped" && !before.shipped_at;
    const firstDelivered = status === "delivered" && !before.delivered_at;
    if (firstShipped) change.shipped_at = new Date().toISOString();
    if (firstDelivered) change.delivered_at = new Date().toISOString();
    const { error } = await db.from("orders").update(change).eq("id", id);
    if (error) throw new Error(error.message);
    const order = { ...before, ...change } as Order;
    if (firstShipped) await sendShipped(order);
    if (firstDelivered) await sendDelivered(order);
    revalidatePath(`/admin/orders/${id}`);
}

async function cancel(form: FormData) {
    "use server";
    const db = await requireAdmin();
    const id = String(form.get("id"));
    const { error } = await db.rpc("cancel_order", { p_order: id });
    if (error) throw new Error(error.message);
    await refreshShop(); // its items are back in stock
    revalidatePath(`/admin/orders/${id}`);
}

/** Digits only with the country code, which is how WhatsApp links want it. */
const whatsapp = (phone: string) => phone.replace(/\D/g, "").replace(/^0/, "234");

export default async function AdminOrder({ params }: { params: { id: string } }) {
    const db = await requireAdmin();
    const { data } = await db.from("orders").select("*").eq("id", params.id).maybeSingle();
    if (!data) notFound();
    const o = data as Order;
    const ships = o.items.some((i) => i.product_type === "physical");
    const paid = o.payment_status === "paid";
    const next = paid && ships ? NEXT[o.status] : undefined;
    const back = paid && ships ? BACK[o.status] : undefined;
    const button = (a: { to: string; label: string }, className: string) => (
        <form action={setStatus}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value={a.to} /><button className={className}>{a.label}</button></form>
    );

    return (
        <>
            <Link href="/admin/orders" className="link mb-3 inline-flex min-h-11 items-center text-sub">All orders</Link>
            <PageHead title={o.order_number} note={`Placed ${formatDate(o.created_at)}`}><div className="flex flex-wrap items-center gap-3"><StatePill order={o} />{back && button(back, "btn-outline")}{next && next.to !== "shipped" && button(next, "btn-primary")}</div></PageHead>
            {next?.to === "shipped" && (
                <Panel className="mb-6 p-5">
                    <form action={setStatus} className="flex flex-wrap items-end gap-4">
                        <input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value="shipped" />
                        <div className="min-w-0 flex-1 basis-72"><label className="label" htmlFor="delivery_note">Message for the customer (optional)</label>
                            <input id="delivery_note" name="delivery_note" maxLength={500} defaultValue={o.delivery_note ?? ""} placeholder="Rider: Musa, 0801 234 5678. Arriving tomorrow." className="field" /></div>
                        <button className="btn-primary max-sm:w-full">{next.label}</button>
                    </form>
                    <p className="mt-2 text-sm text-sub">{emailEnabled() ? "They get an email, and the message shows on their order page." : "The message shows on their order page. Email is not connected, so none is sent."}</p>
                </Panel>
            )}
            {o.notes && <p className="mb-6 rounded-md border border-destructive bg-white p-4 font-medium text-destructive">{o.notes}</p>}
            <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
                <Panel>
                    <ul className="divide-y">{o.items.map((i) => <li key={`${i.product_id}${i.option ?? ""}`} className="flex justify-between gap-4 px-5 py-4"><span><b className="font-semibold">{i.quantity} ×</b> {itemTitle(i)}{i.product_type === "digital" && <span className="text-sub"> (download)</span>}</span><span >{formatCurrency(i.price * i.quantity)}</span></li>)}</ul>
                    <dl className="space-y-1.5 border-t bg-mist/60 px-5 py-4">
                        <div className="flex justify-between text-sub"><dt>Delivery</dt><dd >{formatCurrency(o.shipping_cost)}</dd></div>
                        <div className="flex justify-between text-lg font-semibold"><dt>{paid ? "Paid" : o.payment_status === "refunded" ? "Refunded" : "Not paid"}</dt><dd >{formatCurrency(o.total)}</dd></div>
                    </dl>
                </Panel>
                <Panel className="space-y-5 p-5">
                    <div><h2 className="text-base">{o.customer_name}</h2><p className="break-words text-sub">{o.email}<br />{o.phone}</p>
                        {o.phone && <p className="flex gap-5"><a className="link inline-flex min-h-11 items-center" href={`tel:${o.phone.replace(/[^\d+]/g, "")}`}>Call</a><a className="link inline-flex min-h-11 items-center" href={`https://wa.me/${whatsapp(o.phone)}`} target="_blank" rel="noreferrer">WhatsApp</a></p>}</div>
                    {o.shipping_address && <div><h2 className="text-base">Deliver to</h2><p className="text-sub">{o.shipping_address.street}<br />{o.shipping_address.city}, {o.shipping_address.state}</p></div>}
                    <div><h2 className="text-base">Paystack reference</h2><p className="break-all text-sm text-sub">{o.payment_reference}</p></div>
                    {o.delivery_note && <div><h2 className="text-base">Message to the customer</h2><p className="whitespace-pre-line text-sub">{o.delivery_note}</p></div>}
                    <Link href={`/order/${o.access_token}`} className="link inline-flex min-h-11 items-center">See what the customer sees</Link>
                </Panel>
            </div>
            {o.status !== "cancelled" && (
                <details className="group mt-6 max-w-2xl rounded-lg border bg-white px-5">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">Cancel this order<ChevronDown className="size-5 transition-transform group-open:rotate-180" /></summary>
                    <form action={cancel} className="space-y-4 border-t py-5">
                        <input type="hidden" name="id" value={o.id} />
                        <p>{paid ? `This puts the items back in stock and takes ${formatCurrency(o.total)} off your sales. It does not send the money back: refund the customer in Paystack first, using the reference above.` : "Nobody has paid for this order, so there is nothing to refund."} It can&apos;t be undone.</p>
                        {paid && <label className="flex min-h-11 items-center gap-3"><input type="checkbox" required className="size-5 accent-plum" /> I have refunded the customer in Paystack</label>}
                        <button className="btn-outline border-destructive text-destructive">Cancel order</button>
                    </form>
                </details>
            )}
        </>
    );
}
