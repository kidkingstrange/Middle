import { ProductForm } from "@/components/admin/ProductForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NewProductPage() {
    return (
        <div className="flex flex-col gap-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/admin/products">
                    <Button variant="outline" size="icon" className="h-8 w-8 hover:bg-primary-faint hover:text-primary-dark">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Add New Product</h1>
                    <p className="text-neutral-400 mt-1">Create a new physical or digital product for your store.</p>
                </div>
            </div>

            <div className="mt-4">
                <ProductForm />
            </div>
        </div>
    );
}
