import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { Empty, PageHead, Panel } from "@/components/admin/parts";

export const metadata: Metadata = { title: "Customers" };
const GROUPS = [["", "Everyone"], ["new", "New"], ["returning", "Returning"], ["vip", "VIP"]];
const LABEL: Record<string, string> = { new: "new", returning: "returning", vip: "VIP", at_risk: "at risk", churned: "churned" };

export default async function AdminCustomers({ searchParams }: { searchParams: { q?: string; group?: string } }) {
    const db = await requireAdmin();
    const q = (searchParams.q ?? "").replace(/[^\p{L}\p{N}@.\-_+ ]/gu, "").trim();
    const group = ["new", "returning", "vip"].includes(searchParams.group ?? "") ? searchParams.group! : "";
    let query = db.from("customers").select("id,email,first_name,last_name,customer_segment,total_orders,total_spent", { count: "exact" }).order("total_spent", { ascending: false }).limit(200);
    if (group) query = query.eq("customer_segment", group);
    if (q) query = query.or(["email", "first_name", "last_name", "phone"].map((c) => `${c}.ilike.*${q}*`).join(","));
    const { data, count, error } = await query;
    if (error) throw new Error(error.message);

    return (
        <>
            <PageHead title="Customers" note="People with an account, biggest spenders first. Guest orders are under Orders." />
            <form className="mb-4 flex flex-wrap gap-2" role="search">
                <input name="q" type="search" defaultValue={q} placeholder="Name, email or phone" aria-label="Search customers" className="field sm:w-80" />
                <select name="group" defaultValue={group} aria-label="Group" className="field !w-auto">{GROUPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                <button className="btn-outline">Search</button>
            </form>
            <Panel>
                {data.length === 0 ? <Empty>{q || group ? "Nobody matches that." : "No accounts yet."}</Empty> : (
                    <ul className="divide-y">{data.map((c) => (
                        <li key={c.id}><Link href={`/admin/customers/${c.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-mist">
                            <span className="min-w-0 flex-1"><span className="block font-medium">{[c.first_name, c.last_name].filter(Boolean).join(" ") || c.email}</span><span className="block break-words text-sm text-sub">{c.email}, {LABEL[c.customer_segment ?? "new"]}</span></span>
                            <span className="text-right"><span className="block">{formatCurrency(c.total_spent)}</span><span className="text-sm text-sub">{c.total_orders ?? 0} {c.total_orders === 1 ? "order" : "orders"}</span></span>
                        </Link></li>
                    ))}</ul>
                )}
            </Panel>
            {(count ?? 0) > data.length && <p className="mt-3 text-sub">Showing the first {data.length} of {count}. Search to find anyone else.</p>}
        </>
    );
}
