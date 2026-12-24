import Image from "next/image";
import Link from "next/link";
import { getCategories, getProducts } from "@/lib/catalog";
import { isReduced, isSoldOut, saving } from "@/lib/pricing";
import { store } from "@/lib/config";
import { getSettings } from "@/lib/settings";
import { formatCurrency } from "@/lib/utils";
import { ProductGrid } from "@/components/storefront/ProductCard";
import { AddToBag } from "@/components/storefront/AddToBag";

export const revalidate = 60;

export default async function HomePage() {
    const [products, settings] = await Promise.all([getProducts(), getSettings()]);
    const showable = products.filter((p) => p.images[0] && !isSoldOut(p));
    const hero = showable.find((p) => p.tags.includes("featured")) ?? showable[0];
    const goods = products.filter((p) => p.product_type === "physical" && p !== hero);
    const downloads = products.filter((p) => p.product_type === "digital").slice(0, 4);
    const reduced = goods.filter((p) => isReduced(p) && !isSoldOut(p)).sort((a, b) => saving(b) - saving(a)).slice(0, 4);
    const fresh = goods.filter((p) => !reduced.includes(p));
    const newIn = fresh.slice(0, fresh.length < 8 ? 4 : 8); // full rows only
    const categories = getCategories(products.filter((p) => p.product_type === "physical")).filter((c) => c.image).slice(0, 3);

    return (
        <>
            {/* Two fields of colour with the product in the exact middle */}
            <section className="on-dark bg-plum text-white lg:bg-[linear-gradient(90deg,theme(colors.plum.DEFAULT)_50%,theme(colors.lilac)_50%)]">
                <div className="lg:grid lg:min-h-[min(640px,calc(100vh-4rem))] lg:grid-cols-[1fr_minmax(0,36%)_1fr]">
                    <div className="flex flex-col justify-center px-4 pb-8 pt-10 md:px-8 lg:py-12 xl:pl-12 xl:pr-10">
                        <h1 className="text-[2.75rem] leading-[1.02] sm:text-6xl lg:text-[clamp(2.75rem,4.6vw,4.5rem)]">{store.tagline}</h1>
                        <p className="mt-5 max-w-sm text-lg text-lilac">Chargers, power banks, keyboards and mice, delivered anywhere in Nigeria.</p>
                        <Link href="/products" className="btn-light mt-7 self-start">Shop everything</Link>
                    </div>
                    {hero && (
                        <>
                            <div className="bg-[linear-gradient(theme(colors.plum.DEFAULT)_50%,theme(colors.lilac)_50%)] px-4 md:px-8 lg:bg-none lg:px-0">
                                <Link href={`/products/${hero.slug}`} className="relative block aspect-[5/4] overflow-hidden lg:aspect-auto lg:h-full">
                                    <Image src={hero.images[0]} alt={hero.name} fill priority sizes="(min-width: 1024px) 36vw, 100vw" className="object-cover" />
                                </Link>
                            </div>
                            <div className="flex flex-col justify-end bg-lilac px-4 pb-10 pt-6 text-plum md:px-8 lg:bg-transparent lg:py-12 xl:pl-10 xl:pr-12">
                                <h2 className="text-2xl lg:text-3xl"><Link href={`/products/${hero.slug}`} className="hover:underline">{hero.name}</Link></h2>
                                <p className="mt-2 text-lg">
                                    <b className="font-semibold">{formatCurrency(hero.price)}</b>
                                    {isReduced(hero) && <> <s className="opacity-75">{formatCurrency(hero.compare_at_price!)}</s></>}
                                </p>
                                <AddToBag product={hero} simple />
                            </div>
                        </>
                    )}
                </div>
            </section>

            <ul className="container grid gap-x-8 gap-y-2 py-6 text-[15px] sm:grid-cols-3 sm:py-7">
                <li><b className="font-semibold">Pay your way.</b> Card, transfer or USSD, through Paystack.</li>
                <li><b className="font-semibold">{formatCurrency(settings.deliveryFee)} delivery.</b> {settings.freeDeliveryOver ? `Free from ${formatCurrency(settings.freeDeliveryOver)}, every state.` : "One price, every state."}</li>
                <li><b className="font-semibold">No account needed.</b> Check out as a guest.</li>
            </ul>

            {categories.length > 1 && (
                <section className="container pb-16" aria-label="Categories">
                    <div className={`grid gap-3 md:gap-6 ${categories.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                        {categories.map((c) => (
                            <Link key={c.name} href={`/products?category=${encodeURIComponent(c.name)}`} className="group grid grid-cols-2 overflow-hidden rounded-md bg-mist sm:block">
                                <span className="relative block aspect-[3/2] overflow-hidden sm:aspect-[4/3]">
                                    <Image src={c.image!} alt="" fill sizes="(min-width: 640px) 33vw, 50vw" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
                                </span>
                                <span className="flex flex-col justify-center px-5 sm:flex-row sm:items-baseline sm:justify-between sm:py-4">
                                    <span className="text-xl font-semibold tracking-tight">{c.name}</span>
                                    <span className="text-sub">{c.count} {c.count === 1 ? "item" : "items"}</span>
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {newIn.length > 0 && <Shelf title="New in" href="/products" link="See everything"><ProductGrid products={newIn} row /></Shelf>}
            {reduced.length > 0 && <Shelf title="Now for less" href="/products?sale=1" link="See all reduced" className="bg-lilac/50 py-16 md:py-20"><ProductGrid products={reduced} row /></Shelf>}
            {store.showDownloads && downloads.length > 0 && (
                <Shelf title="Yours the minute you pay" href="/products?type=digital" link="See all downloads" className="py-16 md:py-20" intro="Presets, kits and audio. No delivery, no waiting.">
                    <ProductGrid products={downloads} row />
                </Shelf>
            )}
            {products.length === 0 && <p className="container pb-20 text-lg">We are stocking the shelves. Please check back soon.</p>}
        </>
    );
}

function Shelf({ title, intro, href, link, className = "pb-16 md:pb-20", children }: { title: string; intro?: string; href: string; link: string; className?: string; children: React.ReactNode }) {
    return (
        <section className={className}>
            <div className="container">
                <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                    <div><h2 className="h-section">{title}</h2>{intro && <p className="mt-2 text-lg text-sub">{intro}</p>}</div>
                    <Link href={href} className="link flex min-h-11 items-center">{link}</Link>
                </div>
                {children}
            </div>
        </section>
    );
}
