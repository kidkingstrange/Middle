import { ProductForm } from "@/components/admin/ProductForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export default async function EditProductPage({ params }: { params: { id: string } }) {
    const supabase = createClient();

    const { data: product, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", params.id)
        .single();

    if (error || !product) {
        notFound();
    }

    return (
        <div className="flex flex-col gap-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/admin/products">
                    <Button variant="outline" size="icon" className="h-8 w-8 hover:bg-primary-faint hover:text-primary-dark">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Edit Product</h1>
                    <p className="text-neutral-400 mt-1">Make changes to {product.name}.</p>
                </div>
            </div>

            <div className="mt-4">
                <ProductForm initialData={product} />
            </div>
        </div>
    );
}
