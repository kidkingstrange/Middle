import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { store } from "@/lib/config";
import { Empty, PageHead, Panel } from "@/components/admin/parts";
import { Price } from "@/components/storefront/Price";
import type { Product } from "@/types";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProducts() {
    const db = await requireAdmin();
    const [{ data, error }, files] = await Promise.all([
        db.from("products").select("*").order("created_at", { ascending: false }),
        db.from("product_files").select("product_id"),
    ]);
    if (error || files.error) throw new Error((error ?? files.error)!.message);
    const products = data as Product[];
    const hasFile = new Set(files.data!.map((f) => f.product_id));

    return (
        <>
            <PageHead title="Products" note={`${products.filter((p) => p.is_active).length} on sale, ${products.filter((p) => !p.is_active).length} hidden`}><Link href="/admin/products/new" className="btn-primary">Add a product</Link></PageHead>
            <Panel>
                {products.length === 0 ? <Empty>Add your first product and it goes straight on sale.</Empty> : (
                    <ul className="divide-y">{products.map((p) => {
                        const digital = p.product_type === "digital";
                        const alert = digital ? !hasFile.has(p.id) : p.stock_quantity <= store.lowStock;
                        const stock = digital ? (hasFile.has(p.id) ? "Download ready" : "No file yet") : p.stock_quantity > 0 ? `${p.stock_quantity} in stock` : "Sold out";
                        return (
                            <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-mist">
                                <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-sm bg-mist">{p.images?.[0] && <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" />}</span>
                                <span className="min-w-0 flex-1"><span className="block font-medium">{p.name}{!p.is_active && <span className="font-normal text-sub"> (hidden)</span>}</span><span className={alert ? "text-sm font-medium text-destructive" : "text-sm text-sub"}>{stock}</span></span>
                                <Price price={Number(p.price)} compareAt={p.compare_at_price === null ? null : Number(p.compare_at_price)} className="justify-end" />
                            </Link></li>
                        );
                    })}</ul>
                )}
            </Panel>
        </>
    );
}
