import Link from "next/link";
import { Plus, Package } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

// Add specific revalidation to ensure products update immediately on redirect
export const revalidate = 0;

export default async function AdminProductsPage() {
    const supabase = createClient();

    const { data: products } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Products</h1>
                    <p className="text-neutral-400 mt-2">Manage your store&apos;s physical and digital inventory.</p>
                </div>
                <Link href="/admin/products/new">
                    <Button className="btn-primary gap-2">
                        <Plus className="h-4 w-4" />
                        Add Product
                    </Button>
                </Link>
            </div>

            <div className="rounded-md border border-primary/10 overflow-hidden bg-white">
                <Table>
                    <TableHeader className="bg-primary-faint text-neutral-700">
                        <TableRow>
                            <TableHead className="w-[80px]">Image</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Inventory</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {!products || products.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-32 text-center text-neutral-400">
                                    No products found. Click &quot;Add Product&quot; to get started.
                                </TableCell>
                            </TableRow>
                        ) : (
                            products.map((product) => (
                                <TableRow key={product.id} className="hover:bg-primary-faint/50 transition-colors">
                                    <TableCell>
                                        {product.images && product.images.length > 0 ? (
                                            <div className="h-12 w-12 rounded-md overflow-hidden bg-primary-faint">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={product.images[0]}
                                                    alt={product.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                        ) : (
                                            <div className="h-12 w-12 bg-primary-faint rounded-md flex items-center justify-center border border-primary/10">
                                                <Package className="h-5 w-5 text-primary/40" />
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell className="font-medium text-neutral-900">{product.name}</TableCell>
                                    <TableCell>
                                        {product.is_active ? (
                                            <span className="inline-flex items-center rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
                                                Active
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-400">
                                                Draft
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {new Intl.NumberFormat("en-NG", {
                                            style: "currency",
                                            currency: product.currency || "NGN",
                                            maximumFractionDigits: 0,
                                        }).format(product.price)}
                                    </TableCell>
                                    <TableCell className="capitalize text-neutral-700">{product.product_type}</TableCell>
                                    <TableCell>
                                        {product.stock_quantity > 0 ? (
                                            <span>{product.stock_quantity} in stock</span>
                                        ) : (
                                            <span className="text-error font-medium">Out of stock</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Link href={`/admin/products/${product.id}`}>
                                            <Button variant="outline" size="sm" className="hover:bg-primary-light/10 hover:text-primary-dark">
                                                Edit
                                            </Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
