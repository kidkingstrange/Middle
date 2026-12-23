import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { store } from "@/lib/config";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Empty, PageHead, Panel, StatePill } from "@/components/admin/parts";
import type { Order } from "@/types";

export default async function AdminHome() {
    const db = await requireAdmin();
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const [paid, toPack, recent, low, customers] = await Promise.all([
        db.from("orders").select("total,paid_at").eq("payment_status", "paid").gte("paid_at", since),
        db.from("orders").select("id", { count: "exact", head: true }).eq("payment_status", "paid").eq("status", "processing"),
        db.from("orders").select("*").eq("payment_status", "paid").order("paid_at", { ascending: false }).limit(6),
        db.from("products").select("id,name,stock_quantity").eq("is_active", true).eq("product_type", "physical").lte("stock_quantity", store.lowStock).order("stock_quantity"),
        db.from("customers").select("id", { count: "exact", head: true }),
    ]);
    for (const r of [paid, toPack, recent, low, customers]) if (r.error) throw new Error(r.error.message);

    const sales = paid.data!.reduce((n, o) => n + Number(o.total), 0);
    const waiting = toPack.count ?? 0;
    const figures = [
        ["Sales, last 30 days", formatCurrency(sales)],
        ["Orders, last 30 days", paid.data!.length],
        ["Customers with accounts", customers.count ?? 0],
    ];

    return (
        <>
            <PageHead title={waiting ? `${waiting} ${waiting === 1 ? "order" : "orders"} to pack` : "Nothing waiting to be packed"}>
                {waiting > 0 && <Link href="/admin/orders?show=pack" className="btn-primary">Start packing</Link>}
            </PageHead>
            <Panel className="mb-8">
                <dl className="grid divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    {figures.map(([k, v]) => <div key={k} className="flex flex-col-reverse justify-end px-5 py-5"><dt className="text-[15px] text-sub">{k}</dt><dd className="text-3xl font-semibold tracking-tight">{v}</dd></div>)}
                </dl>
            </Panel>
            <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
                <section>
                    <h2 className="mb-3 text-xl">Latest paid orders</h2>
                    <Panel>
                        {recent.data!.length === 0 ? <Empty>Paid orders will show up here.</Empty> : (
                            <ul className="divide-y">{(recent.data as Order[]).map((o) => (
                                <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-mist">
                                    <span className="min-w-0 flex-1"><span className="block font-medium">{o.customer_name ?? o.email}</span><span className="text-sm text-sub">{o.order_number}, {formatDate(o.paid_at ?? o.created_at)}</span></span>
                                    <span >{formatCurrency(o.total)}</span><StatePill order={o} />
                                </Link></li>
                            ))}</ul>
                        )}
                    </Panel>
                </section>
                <section>
                    <h2 className="mb-3 text-xl">Running low</h2>
                    <Panel>
                        {low.data!.length === 0 ? <Empty>Everything is well stocked.</Empty> : (
                            <ul className="divide-y">{low.data!.map((p) => (
                                <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex justify-between gap-4 px-5 py-3.5 hover:bg-mist"><span>{p.name}</span><span className={p.stock_quantity > 0 ? "text-sub" : "font-medium text-destructive"}>{p.stock_quantity > 0 ? `${p.stock_quantity} left` : "Sold out"}</span></Link></li>
                            ))}</ul>
                        )}
                    </Panel>
                </section>
            </div>
        </>
    );
}
