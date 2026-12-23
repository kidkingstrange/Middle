import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { SavedList } from "./SavedList";

export const metadata: Metadata = { title: "Saved items", robots: { index: false } };
export const revalidate = 60;

export default async function SavedPage() {
    return (
        <div className="container min-h-[60vh] pb-20 pt-8 md:pt-12">
            <h1 className="mb-8 text-4xl md:text-6xl">Saved</h1>
            <SavedList products={await getProducts()} />
        </div>
    );
}
