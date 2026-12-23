import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { itemTitle } from "@/lib/pricing";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Empty, PageHead, Panel, StatePill } from "@/components/admin/parts";
import type { Address, Order } from "@/types";

export const metadata: Metadata = { title: "Customer" };

export default async function AdminCustomer({ params }: { params: { id: string } }) {
    const db = await requireAdmin();
    const [{ data: c }, { data, error }] = await Promise.all([
        db.from("customers").select("*").eq("id", params.id).maybeSingle(),
        db.from("orders").select("*").eq("customer_id", params.id).order("created_at", { ascending: false }),
    ]);
    if (!c) notFound();
    if (error) throw new Error(error.message);
    const orders = data as Order[];
    const address = (c.address ?? orders.find((o) => o.shipping_address)?.shipping_address) as Address | null | undefined;
    const phone = c.phone ?? orders.find((o) => o.phone)?.phone;

    return (
        <>
            <Link href="/admin/customers" className="link mb-3 inline-flex min-h-11 items-center text-sub">All customers</Link>
            <PageHead title={[c.first_name, c.last_name].filter(Boolean).join(" ") || c.email} note={`Joined ${formatDate(c.created_at)}`} />
            <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
                <Panel>{orders.length === 0 ? <Empty>No orders yet.</Empty> : (
                    <ul className="divide-y">{orders.map((o) => (
                        <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-mist"><span className="min-w-0 flex-1"><span className="block">{o.items.map(itemTitle).join(", ")}</span><span className="text-sm text-sub">{o.order_number}, {formatDate(o.created_at)}</span></span><span >{formatCurrency(o.total)}</span><StatePill order={o} /></Link></li>
                    ))}</ul>
                )}</Panel>
                <Panel className="space-y-5 p-5">
                    <div><p className="text-3xl font-semibold tracking-tight">{formatCurrency(c.total_spent)}</p><p className="text-sub">spent over {c.total_orders ?? 0} {c.total_orders === 1 ? "order" : "orders"}</p></div>
                    <div><h2 className="text-base">Contact</h2><p className="break-words text-sub">{c.email}{phone && <><br />{phone}</>}</p></div>
                    {address?.street && <div><h2 className="text-base">Address</h2><p className="text-sub">{address.street}<br />{address.city}, {address.state}</p></div>}
                    <p className="text-sub">{c.email_opt_in ? "Gets your emails" : "Has unsubscribed from emails"}</p>
                </Panel>
            </div>
        </>
    );
}
