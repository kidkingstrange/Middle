import { createClient } from "@/lib/supabase/server";
import { ProductCard } from "@/components/storefront/ProductCard";
import { PackageX } from "lucide-react";

export const revalidate = 3600;

export default async function ProductsCatalogPage({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined }
}) {
    const supabase = createClient();

    // Parse URL types, e.g. /products?type=digital
    const typeFilter = typeof searchParams.type === 'string' ? searchParams.type : null;

    let query = supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

    if (typeFilter && (typeFilter === 'physical' || typeFilter === 'digital')) {
        query = query.eq('product_type', typeFilter);
    }

    const { data: products } = await query;

    return (
        <div className="w-full pb-24 pt-12">
            <div className="container">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 border-b border-primary/10 pb-8">
                    <div>
                        <h1 className="text-4xl font-serif font-bold text-neutral-900 mb-2">
                            {typeFilter === 'digital' ? 'Digital Downloads' :
                                typeFilter === 'physical' ? 'Physical Goods' :
                                    'All Products'}
                        </h1>
                        <p className="text-lg text-neutral-500">
                            {products?.length || 0} items available
                        </p>
                    </div>
                </div>

                {/* Grid */}
                {(!products || products.length === 0) ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center bg-neutral-50 rounded-2xl border border-neutral-100">
                        <PackageX className="w-16 h-16 text-neutral-300 mb-4" />
                        <h2 className="text-2xl font-serif font-semibold text-neutral-900 mb-2">No products found</h2>
                        <p className="text-neutral-500 max-w-sm">
                            We couldn&apos;t find any items matching your criteria. Try adjusting your filters or check back later.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                        {products.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
