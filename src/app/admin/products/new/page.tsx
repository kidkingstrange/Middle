import type { Metadata } from "next";
import { PageHead } from "@/components/admin/parts";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Add a product" };

export default function NewProductPage() {
    return <><PageHead title="Add a product" /><ProductForm /></>;
}
