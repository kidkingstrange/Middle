import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { PageHead } from "@/components/admin/parts";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Product } from "@/types";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: { id: string } }) {
    const db = await requireAdmin();
    const [{ data }, { data: file }] = await Promise.all([
        db.from("products").select("*").eq("id", params.id).maybeSingle(),
        db.from("product_files").select("path").eq("product_id", params.id).maybeSingle(),
    ]);
    if (!data) notFound();
    const product = data as Product;
    return (
        <>
            <PageHead title={product.name}>{product.is_active && <Link href={`/products/${product.slug}`} className="btn-outline">See it in the shop</Link>}</PageHead>
            <ProductForm product={product} hasFile={Boolean(file?.path)} />
        </>
    );
}
