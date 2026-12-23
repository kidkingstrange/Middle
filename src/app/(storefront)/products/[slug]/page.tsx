import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProducts, getReviews } from "@/lib/catalog";
import { isSoldOut, saving } from "@/lib/pricing";
import { store } from "@/lib/config";
import { getSettings } from "@/lib/settings";
import { formatCurrency, formatDate } from "@/lib/utils";
import { AddToBag } from "@/components/storefront/AddToBag";
import { Gallery } from "@/components/storefront/Gallery";
import { Stars } from "@/components/storefront/Stars";
import { Price } from "@/components/storefront/Price";
import { ProductGrid, SaveButton } from "@/components/storefront/ProductCard";

export const revalidate = 60;

type Props = { params: { slug: string } };
const find = async (slug: string) => {
    const products = await getProducts();
    return { products, product: products.find((p) => p.slug === slug) };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { product } = await find(params.slug);
    if (!product) return { title: "Not found" };
    const description = product.description?.slice(0, 160) ?? undefined;
    return {
        title: product.name, description, alternates: { canonical: `/products/${product.slug}` },
        openGraph: { title: `${product.name}, ${formatCurrency(product.price)}`, description, images: product.images.slice(0, 1) },
    };
}

export default async function ProductPage({ params }: Props) {
    const { products, product } = await find(params.slug);
    if (!product) notFound();
    const [reviews, shop] = await Promise.all([getReviews(product.id), getSettings()]);
    const average = reviews.length ? Math.round((reviews.reduce((n, r) => n + r.rating, 0) / reviews.length) * 10) / 10 : 0;
    const others = products.filter((p) => p.id !== product.id && !isSoldOut(p));
    const related = [...others.filter((p) => p.category === product.category), ...others.filter((p) => p.category !== product.category && p.product_type === product.product_type)].slice(0, 4);
    const physical = product.product_type === "physical";
    const url = `${store.url}/products/${product.slug}`;
    const jsonLd = {
        "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.description, image: product.images,
        offers: { "@type": "Offer", url, price: product.price, priceCurrency: "NGN", availability: `https://schema.org/${isSoldOut(product) ? "OutOfStock" : "InStock"}` },
        ...(reviews.length && { aggregateRating: { "@type": "AggregateRating", ratingValue: average, reviewCount: reviews.length } }),
    };
    const facts: [string, React.ReactNode][] = (physical ? [
        ["Delivery", [`${formatCurrency(shop.deliveryFee)} per order to any state, however many items you buy.`, shop.freeDeliveryOver && `Free from ${formatCurrency(shop.freeDeliveryOver)}.`, shop.deliveryTime].filter(Boolean).join(" ")],
        ["Payment", "Card, bank transfer or USSD through Paystack. We never see your card details."],
        ["Tracking", "You get a private order page that shows when it is packed, sent and delivered."],
        ...(shop.returnsPolicy ? [["Returns", <Link key="r" href="/returns" className="link">See how returns work</Link>]] : []),
    ] : [
        ["Delivery", "Your download link appears as soon as the payment clears."],
        ["Payment", "Card, bank transfer or USSD through Paystack. We never see your card details."],
        ["Access", "Come back to your private order page whenever you need the file again."],
    ]) as [string, React.ReactNode][];

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
            <div className="mx-auto max-w-[1440px] sm:px-4 md:px-8 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12 lg:pt-8 xl:gap-20 xl:px-12">
                <Gallery images={product.images} name={product.name} />
                <div className="px-4 pb-16 pt-6 sm:px-0 lg:sticky lg:top-24 lg:self-start lg:pt-2">
                    {product.category && <Link href={`/products?category=${encodeURIComponent(product.category)}`} className="link inline-flex min-h-8 items-center text-sub">{product.category}</Link>}
                    <div className="mt-1 flex items-start justify-between gap-4">
                        <h1 className="text-4xl leading-[1.08] xl:text-5xl">{product.name}</h1>
                        <SaveButton product={product} className="-mr-2 shrink-0 hover:bg-mist" />
                    </div>
                    <p className="mt-4 flex flex-wrap items-baseline gap-x-4 text-2xl">
                        <Price price={product.price} compareAt={product.compare_at_price} />
                        {saving(product) > 0 && <span className="text-base text-sub">You save {formatCurrency(saving(product))}</span>}
                    </p>
                    {reviews.length > 0 && <a href="#reviews" className="mt-2 inline-flex min-h-11 items-center gap-2 text-lg"><Stars value={average} /><span className="link text-base">{average} from {reviews.length} {reviews.length === 1 ? "review" : "reviews"}</span></a>}
                    {product.description && <p className="mt-6 max-w-prose whitespace-pre-line text-lg leading-relaxed">{product.description}</p>}
                    <div className="mt-8"><AddToBag product={product} /></div>
                    <dl className="mt-8 divide-y border-y text-[15px]">
                        {facts.map(([term, detail]) => <div key={term} className="grid grid-cols-[6rem_1fr] gap-3 py-4"><dt className="font-medium">{term}</dt><dd className="text-sub">{detail}</dd></div>)}
                    </dl>
                    <p className="mt-4 flex flex-wrap gap-x-6">
                        <a href={`https://wa.me/?text=${encodeURIComponent(`${product.name}, ${formatCurrency(product.price)}\n${url}`)}`} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">Share on WhatsApp</a>
                        {shop.whatsapp && <a href={`https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(`Hello, I have a question about ${product.name}: ${url}`)}`} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">Ask a question</a>}
                    </p>
                </div>
            </div>
            {reviews.length > 0 && (
                <section id="reviews" className="container pb-16 lg:pt-16">
                    <div className="grid gap-x-16 gap-y-8 border-t pt-12 lg:grid-cols-[1fr_2.2fr]">
                        <div>
                            <h2 className="h-section">From people who bought it</h2>
                            <p className="mt-4 flex items-center gap-3 text-2xl"><Stars value={average} /> {average}</p>
                            <p className="mt-2 text-sub">Only delivered orders can leave a review.</p>
                        </div>
                        <ul className="divide-y">
                            {reviews.map((r) => (
                                <li key={r.id} className="py-6 first:pt-0">
                                    <p className="flex flex-wrap items-center gap-x-3"><Stars value={r.rating} /><b className="font-semibold">{r.name}</b><span className="text-sm text-sub">{formatDate(r.created_at)}</span></p>
                                    {r.body && <p className="mt-2 max-w-prose whitespace-pre-line text-lg leading-relaxed">{r.body}</p>}
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
            {related.length > 0 && (
                <section className="container pb-20 lg:pt-16">
                    <h2 className="h-section mb-7">You might also like</h2>
                    <ProductGrid products={related} row />
                </section>
            )}
        </>
    );
}
