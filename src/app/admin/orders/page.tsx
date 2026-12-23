import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { itemTitle } from "@/lib/pricing";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { Empty, PageHead, Panel, StatePill } from "@/components/admin/parts";
import type { Order } from "@/types";

export const metadata: Metadata = { title: "Orders" };

const TABS = [["pack", "To pack"], ["shipped", "On the way"], ["delivered", "Delivered"], ["unpaid", "Not paid"], ["cancelled", "Cancelled"], ["all", "All"]];
const PER_PAGE = 50;

export default async function AdminOrders({ searchParams }: { searchParams: { show?: string; q?: string; page?: string } }) {
    const db = await requireAdmin();
    // Commas and brackets have meaning in the filter syntax, so they never reach it.
    const q = (searchParams.q ?? "").replace(/[^\p{L}\p{N}@.\-_+ ]/gu, "").trim();
    const show = q ? "all" : searchParams.show ?? "pack";
    const page = Math.max(1, Number(searchParams.page) || 1);

    let query = db.from("orders").select("*", { count: "exact" }).order("created_at", { ascending: false });
    if (show === "pack") query = query.eq("payment_status", "paid").eq("status", "processing");
    if (show === "shipped" || show === "delivered") query = query.eq("payment_status", "paid").eq("status", show);
    if (show === "unpaid") query = query.eq("payment_status", "pending").neq("status", "cancelled");
    if (show === "cancelled") query = query.eq("status", "cancelled");
    if (q) query = query.or(["order_number", "email", "customer_name", "phone"].map((c) => `${c}.ilike.*${q}*`).join(","));
    const { data, count, error } = await query.range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
    if (error) throw new Error(error.message);
    const orders = data as Order[];
    const link = (p: number) => `/admin/orders?${new URLSearchParams({ show, ...(q && { q }), page: String(p) })}`;

    return (
        <>
            <PageHead title="Orders">
                <form className="flex w-full gap-2 sm:w-auto" role="search"><input name="q" type="search" defaultValue={q} placeholder="Name, phone or order number" aria-label="Search orders" className="field sm:w-72" /><button className="btn-outline">Search</button></form>
            </PageHead>
            <nav className="mb-4 flex gap-1 scroll-strip" aria-label="Filter orders">
                {TABS.map(([key, label]) => <Link key={key} href={`/admin/orders?show=${key}`} aria-current={show === key ? "page" : undefined} className={cn("flex min-h-11 shrink-0 items-center rounded-md px-4", show === key ? "bg-plum text-white" : "hover:bg-lilac")}>{label}</Link>)}
            </nav>
            <Panel>
                {orders.length === 0 ? <Empty>{q ? `No order matches “${q}”.` : show === "pack" ? "All packed. New paid orders appear here." : "No orders here yet."}</Empty> : (
                    <ul className="divide-y">{orders.map((o) => (
                        <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="grid gap-x-5 gap-y-1 px-5 py-4 hover:bg-mist sm:grid-cols-[1fr_7rem_7rem] sm:items-center">
                            <span className="min-w-0">
                                <span className="block font-medium">{o.customer_name ?? o.email}{o.shipping_address && <span className="font-normal text-sub">, {o.shipping_address.state}</span>}</span>
                                <span className="block text-[15px]">{o.items.map((i) => `${i.quantity} × ${itemTitle(i)}`).join(", ")}</span>
                                <span className="text-sm text-sub">{o.order_number}, {formatDate(o.created_at)}</span>
                                {o.notes && <span className="block text-sm font-medium text-destructive">{o.notes}</span>}
                            </span>
                            <span className=" sm:text-right">{formatCurrency(o.total)}</span>
                            <span className="sm:text-right"><StatePill order={o} /></span>
                        </Link></li>
                    ))}</ul>
                )}
            </Panel>
            {(count ?? 0) > PER_PAGE && (
                <div className="mt-4 flex justify-between"><span>{page > 1 && <Link className="btn-outline" href={link(page - 1)}>Newer</Link>}</span>{page * PER_PAGE < count! && <Link className="btn-outline" href={link(page + 1)}>Older</Link>}</div>
            )}
        </>
    );
}
