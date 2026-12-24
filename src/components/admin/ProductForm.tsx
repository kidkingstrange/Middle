"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { refreshShop } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import type { Product, ProductType } from "@/types";

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
type Option = { key: number; name: string; stock: string };
type Photo = { url: string; file?: File };

export function ProductForm({ product, hasFile = false }: { product?: Product; hasFile?: boolean }) {
    const router = useRouter();
    const [type, setType] = useState<ProductType>(product?.product_type ?? "physical");
    const [photos, setPhotos] = useState<Photo[]>((product?.images ?? []).map((url) => ({ url })));
    const [download, setDownload] = useState<File | null>(null);
    const [options, setOptions] = useState<Option[]>((product?.options ?? []).map((o, key) => ({ key, name: o.name, stock: String(o.stock) })));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    useEffect(() => { if (error) window.scrollTo({ top: 0 }); }, [error]);

    async function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const text = (k: string) => String(f.get(k) ?? "").trim();
        const price = Number(text("price"));
        const was = text("compare_at_price") ? Number(text("compare_at_price")) : null;
        const active = f.get("is_active") === "on";
        if (was !== null && was <= price) return setError("The old price must be higher than the price now, or left empty.");
        if (type === "digital" && active && !hasFile && !download) return setError("Add the download file first, or hide the product until you have it.");

        const sizes = type === "physical" ? options.map((o) => ({ name: o.name.trim(), stock: Number(o.stock) })) : [];
        if (new Set(sizes.map((o) => o.name.toLowerCase())).size !== sizes.length) return setError("Two of the options have the same name.");

        setSaving(true);
        setError("");
        try {
            const db = createClient();
            const slug = product?.slug ?? slugify(text("name"));
            if (!slug) throw new Error("Give the product a name with letters or numbers in it.");
            const upload = async (bucket: string, file: File) => {
                const path = `${slug}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]+/g, "-")}`;
                const { data, error } = await db.storage.from(bucket).upload(path, file);
                if (error) throw new Error(`${file.name} did not upload: ${error.message}`);
                return data.path;
            };
            const images = await Promise.all(photos.map(async (p) => (p.file ? db.storage.from("product-images").getPublicUrl(await upload("product-images", p.file)).data.publicUrl : p.url)));
            const filePath = type === "digital" && download ? await upload("digital-products", download) : null;

            const row = {
                name: text("name"), slug, description: text("description") || null, price, compare_at_price: was, product_type: type,
                category: text("category") || null, images,
                stock_quantity: type !== "physical" ? 0 : sizes.length ? sizes.reduce((n, o) => n + o.stock, 0) : Number(text("stock_quantity")),
                options: sizes, option_label: text("option_label") || "Size",
                // A download only goes on sale once its file is attached, just below.
                is_active: active && !(filePath && !hasFile),
                tags: [...(product?.tags ?? []).filter((t) => t !== "featured"), ...(f.get("featured") === "on" ? ["featured"] : [])],
            };
            const saved = product
                ? await db.from("products").update(row).eq("id", product.id).select("id").single()
                : await db.from("products").insert(row).select("id").single();
            if (saved.error) throw new Error(saved.error.code === "23505" ? "There is already a product with that name." : saved.error.message);
            if (filePath) {
                const { error } = await db.from("product_files").upsert({ product_id: saved.data.id, path: filePath }, { onConflict: "product_id" });
                if (error) throw new Error(`The product was saved but its file was not: ${error.message}`);
                if (active && !row.is_active) {
                    const { error } = await db.from("products").update({ is_active: true }).eq("id", saved.data.id);
                    if (error) throw new Error(`The product was saved but is still hidden: ${error.message}`);
                }
            }
            await refreshShop();
            toast.success(product ? "Saved" : "Product added");
            router.push("/admin/products");
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : "That didn't save. Please try again.");
            setSaving(false);
        }
    }

    const panel = "space-y-5 rounded-lg border bg-white p-5";
    return (
        <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
            {error && <p role="alert" className="rounded-md border border-destructive bg-white p-4 text-destructive lg:col-span-2">{error}</p>}
            <div className={panel}>
                <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" required minLength={2} maxLength={120} defaultValue={product?.name} className="field" /></div>
                <div><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={6} defaultValue={product?.description ?? ""} className="field" /></div>
                <fieldset>
                    <legend className="label">Photos</legend>
                    <div className="flex flex-wrap gap-3">
                        {photos.map((p, i) => (
                            <div key={p.url} className="relative h-32 w-24 overflow-hidden rounded-sm bg-mist">
                                <Image src={p.url} alt={`Photo ${i + 1}`} fill unoptimized sizes="96px" className="object-cover" />
                                <button type="button" onClick={() => setPhotos((all) => all.filter((x) => x !== p))} aria-label={`Remove photo ${i + 1}`} className="absolute right-1 top-1 flex size-8 items-center justify-center rounded-full bg-white"><X className="size-4" /></button>
                                {i === 0 ? <span className="absolute inset-x-0 bottom-0 bg-plum py-1 text-center text-xs text-white">Main photo</span>
                                    : <button type="button" onClick={() => setPhotos((all) => [p, ...all.filter((x) => x !== p)])} className="absolute inset-x-0 bottom-0 bg-white py-1 text-xs">Make main</button>}
                            </div>
                        ))}
                        <label className="flex h-32 w-24 cursor-pointer items-center justify-center rounded-sm border border-dashed border-input text-center text-sm focus-within:border-plum hover:border-plum hover:bg-mist">
                            Add photos
                            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { const files = Array.from(e.target.files ?? []); setPhotos((all) => [...all, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))]); e.target.value = ""; }} />
                        </label>
                    </div>
                    <p className="mt-2 text-sm text-sub">Plain backgrounds and daylight look best. Upright photos fit without cropping.</p>
                </fieldset>
            </div>
            <div className={panel}>
                <div>
                    <label className="label" htmlFor="type">Kind</label>
                    <select id="type" value={type} onChange={(e) => setType(e.target.value as ProductType)} className="field"><option value="physical">Delivered to the door</option><option value="digital">Download</option></select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="label" htmlFor="price">Price now (₦)</label><input id="price" name="price" type="number" inputMode="decimal" min={1} step="0.01" required defaultValue={product?.price} className="field" /></div>
                    <div><label className="label" htmlFor="compare_at_price">Old price (₦)</label><input id="compare_at_price" name="compare_at_price" type="number" inputMode="decimal" min={1} step="0.01" defaultValue={product?.compare_at_price ?? ""} aria-describedby="was-hint" className="field" /></div>
                    <p id="was-hint" className="col-span-2 -mt-2 text-sm text-sub">Fill in the old price only if you really sold it for that.</p>
                </div>
                {type === "physical"
                    ? <Stock product={product} options={options} setOptions={setOptions} />
                    : <div><label className="label" htmlFor="file">Download file</label><input id="file" type="file" onChange={(e) => setDownload(e.target.files?.[0] ?? null)} className="block w-full text-sm file:mr-3 file:h-11 file:rounded-md file:border file:border-solid file:border-input file:bg-white file:px-4" /><p className="mt-2 text-sm text-sub">{hasFile ? "A file is attached. Choose another to replace it." : "Only people who have paid can open it."}</p></div>}
                <div><label className="label" htmlFor="category">Category</label><input id="category" name="category" maxLength={40} defaultValue={product?.category ?? ""} placeholder="Charging, Audio, Keyboards and mice" className="field" /></div>
                <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} className="size-5 accent-plum" /> On sale in the shop</label>
                <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="featured" defaultChecked={product?.tags?.includes("featured")} className="size-5 accent-plum" /> Show at the top of the home page</label>
                <button className="btn-primary w-full" disabled={saving}>{saving ? "Saving…" : product ? "Save changes" : "Add product"}</button>
            </div>
        </form>
    );
}

/** One number, or a list of sizes that each have their own. */
function Stock({ product, options, setOptions }: { product?: Product; options: Option[]; setOptions: React.Dispatch<React.SetStateAction<Option[]>> }) {
    const add = () => setOptions((all) => [...all, { key: Math.max(-1, ...all.map((o) => o.key)) + 1, name: "", stock: "1" }]);
    const change = (key: number, part: Partial<Option>) => setOptions((all) => all.map((o) => (o.key === key ? { ...o, ...part } : o)));
    if (!options.length) return (
        <div>
            <label className="label" htmlFor="stock_quantity">How many in stock</label>
            <input id="stock_quantity" name="stock_quantity" type="number" inputMode="numeric" min={0} step={1} required defaultValue={product?.stock_quantity ?? 1} className="field" />
            <button type="button" onClick={add} className="link mt-1 min-h-11">It comes in sizes or colours</button>
        </div>
    );
    return (
        <fieldset>
            <legend className="label">Sizes or colours</legend>
            <label className="mb-3 flex items-center gap-3 text-sm text-sub">Customers choose a <input name="option_label" defaultValue={product?.option_label ?? "Size"} maxLength={20} aria-label="What customers choose, such as Size or Colour" className="field max-w-32" /></label>
            <div className="mb-1.5 grid grid-cols-[1fr_5.5rem_2.75rem] gap-2 text-sm text-sub" aria-hidden><span>Name</span><span>In stock</span></div>
            <ul className="space-y-2">{options.map((o, i) => (
                <li key={o.key} className="grid grid-cols-[1fr_5.5rem_2.75rem] gap-2">
                    <input value={o.name} onChange={(e) => change(o.key, { name: e.target.value })} required maxLength={40} placeholder="M" aria-label={`Name of option ${i + 1}`} className="field" />
                    <input value={o.stock} onChange={(e) => change(o.key, { stock: e.target.value })} type="number" inputMode="numeric" min={0} step={1} required aria-label={`Stock of ${o.name || `option ${i + 1}`}`} className="field" />
                    <button type="button" onClick={() => setOptions((all) => all.filter((x) => x.key !== o.key))} aria-label={`Remove ${o.name || `option ${i + 1}`}`} className="flex h-12 items-center justify-center rounded-md hover:bg-mist"><X className="size-4" /></button>
                </li>
            ))}</ul>
            <button type="button" onClick={add} className="link mt-1 min-h-11">Add another</button>
        </fieldset>
    );
}
