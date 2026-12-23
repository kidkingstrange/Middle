import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasDatabase } from "@/lib/config";
import { getOrderByToken, settleOrder } from "@/lib/orders";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { itemTitle } from "@/lib/pricing";
import { createAdminClient } from "@/lib/supabase/admin";
import { ReviewForm } from "./ReviewForm";
import { ClearBag } from "./ClearBag";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

const STEPS = [["processing", "Packing"], ["shipped", "On the way"], ["delivered", "Delivered"]] as const;

export default async function OrderPage({ params, searchParams }: { params: { token: string }; searchParams: { missing?: string } }) {
    let order = hasDatabase ? await getOrderByToken(params.token) : null;
    if (!order) notFound();

    // An unpaid order asks Paystack each time it is opened, so a slow transfer or a missed webhook sorts itself out.
    let failed = false;
    if (order.payment_status === "pending" && order.status !== "cancelled" && order.payment_reference) {
        try {
            const result = await settleOrder(order.payment_reference);
            failed = result === "failed";
            if (result === "paid") order = (await getOrderByToken(params.token))!;
        } catch (e) {
            console.error("Could not check payment:", e);
        }
    }

    const paid = order.payment_status === "paid";
    const stopped = order.status === "cancelled" || order.status === "refunded";
    const digital = order.items.filter((i) => i.product_type === "digital");
    const ships = order.items.some((i) => i.product_type === "physical");
    const step = STEPS.findIndex(([s]) => s === order!.status);
    const canReview = paid && order.status === "delivered";
    const { data: written } = canReview ? await createAdminClient().from("reviews").select("product_id,rating,body").eq("order_id", order.id) : { data: null };
    const reviewable = order.items.filter((i, n, all) => all.findIndex((x) => x.product_id === i.product_id) === n);
    const firstName = order.customer_name?.split(" ")[0];
    const heading = stopped ? `This order was ${order.status}.`
        : failed ? "That payment didn't go through."
        : !paid ? "We're waiting for your payment."
        : order.status === "shipped" ? "It's on the way."
        : ships && order.status === "delivered" ? "Delivered. Enjoy it."
        : `Thank you${firstName ? `, ${firstName}` : ""}.`;

    return (
        <>
            {paid && <ClearBag reference={order.payment_reference ?? order.id} />}
            <section className="bg-lilac text-plum">
                <div className="container py-12 md:py-16">
                    <h1 className="text-4xl md:text-6xl">{heading}</h1>
                    <p className="mt-4 max-w-xl text-lg">
                        {stopped ? <>Order {order.order_number}. Anything you paid goes back to the card or account it came from.</>
                            : failed ? "Paystack has no payment for this order. If money did leave your account, wait a few minutes and check again. Otherwise your bag is still saved and you can try again."
                            : !paid
                            ? "If you have just made a transfer it can take a few minutes. Refresh this page to check again, and please don't pay twice."
                            : <>Order {order.order_number}, placed {formatDate(order.created_at)}. Save this page: it is your private link to this order.</>}
                    </p>
                    {!paid && !stopped && (
                        <p className="mt-6 flex flex-wrap gap-3">
                            {failed && <Link href="/checkout" className="btn-primary">Try paying again</Link>}
                            <a href={`/order/${order.access_token}`} className={failed ? "btn-outline" : "btn-primary"}>Check again</a>
                        </p>
                    )}
                    {paid && ships && !stopped && (
                        <ol className="mt-10 grid max-w-2xl grid-cols-3 gap-2">
                            {STEPS.map(([key, label], i) => (
                                <li key={key} aria-current={i === step ? "step" : undefined} className={cn("border-t-4 pt-3", i <= step ? "border-plum font-semibold" : "border-plum/25")}>
                                    {label}{i < step && <span className="sr-only"> (done)</span>}
                                </li>
                            ))}
                        </ol>
                    )}
                    {order.delivery_note && order.status === "shipped" && <p className="mt-8 max-w-xl whitespace-pre-line rounded-md bg-white p-4 text-lg text-ink">{order.delivery_note}</p>}
                </div>
            </section>

            <div className="container grid gap-12 py-12 lg:grid-cols-[1.5fr_1fr]">
                <div>
                    {searchParams.missing && <p role="alert" className="mb-6 rounded-md border border-destructive p-4 text-destructive">That file isn&apos;t ready yet. We&apos;ve been told, and it will appear here once it is.</p>}
                    <ul className="divide-y border-y">
                        {order.items.map((i) => (
                            <li key={`${i.product_id}${i.option ?? ""}`} className="flex flex-wrap items-center gap-4 py-5">
                                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-sm bg-mist">{i.image && <Image src={i.image} alt="" fill sizes="64px" className="object-cover" />}</div>
                                <div className="min-w-0 flex-1">
                                    <Link href={`/products/${i.slug}`} className="font-medium hover:underline">{itemTitle(i)}</Link>
                                    <p className="text-sub">{i.quantity > 1 && `${i.quantity} × `}{formatCurrency(i.price)}</p>
                                </div>
                                {paid && !stopped && digital.includes(i) && <a href={`/api/download?order=${order!.access_token}&product=${i.product_id}`} className="btn-primary max-sm:w-full">Download</a>}
                                {canReview && reviewable.includes(i) && <ReviewForm order={order!.access_token} productId={i.product_id} name={i.name} before={written?.find((r) => r.product_id === i.product_id)} />}
                            </li>
                        ))}
                    </ul>
                    <dl className="mt-4 space-y-1.5">
                        <div className="flex justify-between text-sub"><dt>Delivery</dt><dd >{!ships ? "Nothing to ship" : Number(order.shipping_cost) ? formatCurrency(order.shipping_cost) : "Free"}</dd></div>
                        <div className="flex justify-between text-lg font-semibold"><dt>{paid ? "Total paid" : "Total"}</dt><dd >{formatCurrency(order.total)}</dd></div>
                    </dl>
                </div>
                <div className="space-y-6 text-lg">
                    {order.shipping_address && (
                        <div><h2 className="mb-1 text-base">Delivering to</h2>
                            <p className="text-sub">{order.customer_name}<br />{order.shipping_address.street}<br />{order.shipping_address.city}, {order.shipping_address.state}<br />{order.phone}</p></div>
                    )}
                    <div><h2 className="mb-1 text-base">Receipt for</h2><p className="break-words text-sub">{order.email}</p></div>
                    <Link href="/help" className="link inline-flex min-h-11 items-center">Help with this order</Link>
                </div>
            </div>
        </>
    );
}
