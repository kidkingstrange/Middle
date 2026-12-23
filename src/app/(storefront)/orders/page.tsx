import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasDatabase } from "@/lib/config";
import { itemTitle } from "@/lib/pricing";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order } from "@/types";
import { SignOut } from "./SignOut";

export const metadata: Metadata = { title: "Your orders", robots: { index: false } };
export const dynamic = "force-dynamic";

const LABEL: Record<Order["status"], string> = { pending: "Awaiting payment", processing: "Packing", shipped: "On the way", delivered: "Delivered", cancelled: "Cancelled", refunded: "Refunded" };

export default async function OrdersPage() {
    if (!hasDatabase) return <div className="container min-h-[60vh] pt-12"><h1 className="text-4xl md:text-6xl">Your orders</h1><p className="mt-4 text-lg text-sub">Accounts open when the shop goes live.</p></div>;
    const db = createClient();
    const { data: { user } } = await db.auth.getUser();
    if (!user) redirect("/login?next=/orders");
    const [{ data, error }, { data: me }] = await Promise.all([
        db.from("orders").select("*").eq("customer_id", user.id).order("created_at", { ascending: false }),
        db.from("customers").select("is_admin").eq("id", user.id).maybeSingle(),
    ]);
    if (error) throw new Error(`Could not load orders: ${error.message}`);
    const orders = data as Order[];

    return (
        <div className="container min-h-[60vh] pb-20 pt-8 md:pt-12">
            <h1 className="text-4xl md:text-6xl">Your orders</h1>
            <p className="mb-8 mt-3 flex flex-wrap items-center gap-x-5 text-sub"><span>{user.email}</span>{me?.is_admin && <Link href="/admin" className="link text-ink">Manage the shop</Link>}<SignOut /></p>
            {orders.length === 0 ? (
                <><p className="mb-6 text-lg">You haven&apos;t ordered anything with this account yet.</p><Link href="/products" className="btn-primary">Browse the shop</Link></>
            ) : (
                <ul className="divide-y border-y">
                    {orders.map((o) => (
                        <li key={o.id}>
                            <Link href={`/order/${o.access_token}`} className="grid gap-x-6 gap-y-1 py-5 hover:bg-mist sm:grid-cols-[1fr_9rem_8rem] sm:items-center sm:px-3">
                                <span className="min-w-0"><span className="block font-medium">{o.items.map(itemTitle).join(", ")}</span><span className="text-sm text-sub">{o.order_number}, {formatDate(o.created_at)}</span></span>
                                <span>{LABEL[o.status]}</span>
                                <span className="font-semibold sm:text-right">{formatCurrency(o.total)}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
