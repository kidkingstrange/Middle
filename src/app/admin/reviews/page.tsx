import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { Empty, PageHead, Panel } from "@/components/admin/parts";
import { Stars } from "@/components/storefront/Stars";
import { refreshShop } from "../actions";
import type { Review } from "@/types";

export const metadata: Metadata = { title: "Reviews" };

async function setHidden(form: FormData) {
    "use server";
    const db = await requireAdmin();
    const { error } = await db.from("reviews").update({ hidden: form.get("hidden") === "1" }).eq("id", String(form.get("id")));
    if (error) throw new Error(error.message);
    await refreshShop();
}

export default async function AdminReviews() {
    const db = await requireAdmin();
    const [{ data, error }, products] = await Promise.all([
        db.from("reviews").select("id,product_id,name,rating,body,hidden,created_at").order("created_at", { ascending: false }).limit(200),
        db.from("products").select("id,name"),
    ]);
    if (error || products.error) throw new Error((error ?? products.error)!.message);
    const reviews = data as Review[];
    const names = new Map(products.data!.map((p) => [p.id, p.name]));

    return (
        <>
            <PageHead title="Reviews" note="From customers whose order was delivered. Hide only abuse or private details: honest bad reviews make the good ones believable." />
            <Panel>
                {reviews.length === 0 ? <Empty>No reviews yet. Customers are asked for one when you mark their order as delivered.</Empty> : (
                    <ul className="divide-y">{reviews.map((r) => (
                        <li key={r.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                            <div className="min-w-0 flex-1 basis-64">
                                <p className="flex flex-wrap items-center gap-x-3"><Stars value={r.rating} /><b className="font-semibold">{r.name}</b>{r.hidden && <span className="text-sm text-sub">Hidden from the shop</span>}</p>
                                {r.body && <p className="mt-1 whitespace-pre-line">{r.body}</p>}
                                <p className="mt-1 text-sm text-sub"><Link className="link" href={`/admin/products/${r.product_id}`}>{names.get(r.product_id)}</Link>, {formatDate(r.created_at)}</p>
                            </div>
                            <form action={setHidden}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="hidden" value={r.hidden ? "0" : "1"} /><button className="btn-outline">{r.hidden ? "Show" : "Hide"}</button></form>
                        </li>
                    ))}</ul>
                )}
            </Panel>
        </>
    );
}
